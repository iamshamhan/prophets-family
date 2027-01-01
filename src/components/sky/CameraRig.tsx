'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { type PerspectiveCamera, Vector3 } from 'three'
import { positions, travelPoint } from '@/lib/layout'
import { starNear, useSky } from '@/state/sky'
import { placeLabels } from './Labels'

const TOP = positions.adam[1]
const DEPTH = TOP - positions.muhammad[1]
const PANEL = 480 // keep in step with .panel in globals.css

export const fling = { speed: 0 }

const aim = new Vector3()
const star = new Vector3()
const wanted = new Vector3()
const right = new Vector3()
const lookingAt = new Vector3(...travelPoint(0))

export function CameraRig() {
  const start = useRef(true)

  // Coming back after the sky was unmounted, begin in place instead of flying in.
  useEffect(() => { start.current = true }, [])

  useFrame(({ camera: c, size }, delta) => {
    const camera = c as PerspectiveCamera
    const dt = Math.min(delta, 0.25)
    const s = useSky.getState()
    const aspect = size.width / size.height
    const halfTan = Math.tan((camera.fov * Math.PI) / 360)

    if (fling.speed) {
      if (!s.focused) s.travel(fling.speed * dt)
      fling.speed *= Math.exp(-3.2 * dt)
      if (Math.abs(fling.speed) < 0.002 || s.focused) fling.speed = 0
    }

    let distance: number
    // On narrow screens, lean away from the rail on the left edge.
    let shift = size.width < 600 ? -1.1 : 0
    if (s.focused) {
      aim.set(...positions[s.focused])
      distance = 9
      shift = size.width < 900 ? 0 : distance * halfTan * aspect * (PANEL / size.width)
    } else {
      aim.set(...travelPoint(s.t))
      const near = s.zoom > 0 && starNear(s.t)
      if (near) aim.lerp(star.set(...positions[near]), s.zoom)
      // Narrow screens stand further back, so both branches fit.
      const base = Math.min(38, Math.max(17, 8.6 / (halfTan * aspect)))
      distance = base + (4.5 - base) * s.zoom
    }

    const yaw = Math.sin(s.t * Math.PI * 5) * 0.34 + s.look.yaw
    const pitch = 0.07 + s.look.pitch
    wanted.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(distance)
    if (shift) aim.addScaledVector(right.set(Math.cos(yaw), 0, -Math.sin(yaw)), shift)
    wanted.add(aim)

    const k = start.current || s.reducedMotion ? 1 : 1 - Math.exp(-(s.flying ? 2.8 : 5) * dt)
    start.current = false
    camera.position.lerp(wanted, k)
    lookingAt.lerp(aim, k)
    camera.lookAt(lookingAt)
    camera.updateMatrixWorld()

    if (s.flying) {
      s.reportCamera(Math.min(1, Math.max(0, (TOP - lookingAt.y) / DEPTH)))
      if (camera.position.distanceTo(wanted) < 0.2) s.land()
    }
    placeLabels(camera, size.width, size.height)
  })

  return null
}
