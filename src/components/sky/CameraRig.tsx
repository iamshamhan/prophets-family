'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { type PerspectiveCamera, Vector3 } from 'three'
import { positions, travelPoint } from '@/lib/layout'
import { unfold, wholeView } from '@/lib/whole'
import { useSky } from '@/state/sky'
import { placeLabels } from './Labels'

const TOP = positions.adam[1]
const DEPTH = TOP - positions.muhammad[1]
const PANEL = 480 // keep in step with .panel in globals.css

/** `held`: a finger is on the sky. `home`: after a sideways swipe, turn back to face the path. */
export const fling = { speed: 0, held: false, home: false }

const HALF_TAN = Math.tan((50 * Math.PI) / 360) // the camera's field of view, set in Sky.tsx
// Narrow screens stand further back, so both branches fit.
const standOff = (aspect: number) => Math.min(42, Math.max(17, 8.4 / (HALF_TAN * aspect)))
/** How far along the path one pixel of swipe goes, so that stars stay under the finger. */
export const travelPerPixel = (width: number, height: number) => (2 * HALF_TAN * standOff(width / height)) / height / DEPTH

const aim = new Vector3()
const star = new Vector3()
const wanted = new Vector3()
const eye = new Vector3()
const wholeEye = new Vector3()
const right = new Vector3()
/** The camera's place along the path. Seeing the whole sky is mixed in afterwards. */
const standing = new Vector3()
/** What is on the screen now. `open` is 0 for the whole sky and 1 along the path. */
export const shown = { zoom: 1, open: 1, stretch: 1, depth: 17 }
const lookingAt = new Vector3(...travelPoint(0))

export function CameraRig() {
  const start = useRef(true)

  // Coming back after the sky was unmounted, begin in place instead of flying in.
  useEffect(() => { start.current = true }, [])

  useFrame(({ camera: c, size }, delta) => {
    const camera = c as PerspectiveCamera
    const dt = Math.min(delta, 0.25)
    const s = useSky.getState()
    if (s.frame.w !== size.width || s.frame.h !== size.height) useSky.setState({ frame: { w: size.width, h: size.height } })
    const aspect = size.width / size.height
    const halfTan = Math.tan((camera.fov * Math.PI) / 360)

    if (fling.home && !fling.held) {
      const { yaw, pitch } = s.look
      const keep = Math.exp(-5 * dt)
      const done = s.focused || Math.abs(yaw) + Math.abs(pitch) < 0.004
      if (done) fling.home = false
      if (!s.focused) useSky.setState({ look: done ? { yaw: 0, pitch: 0 } : { yaw: yaw * keep, pitch: pitch * keep } })
    }
    if (fling.speed && !fling.held) {
      if (!s.focused) s.travel(fling.speed * dt)
      fling.speed *= Math.exp(-2.6 * dt)
      if (Math.abs(fling.speed) < 0.002 || s.focused) fling.speed = 0
    }

    let distance: number
    let shift = 0
    if (s.focused) {
      aim.set(...positions[s.focused])
      distance = 9
      shift = size.width < 900 ? 0 : distance * halfTan * aspect * (PANEL / size.width)
    } else {
      aim.set(...travelPoint(s.t))
      const closer = Math.min(1, Math.max(0, (s.zoom - 1) / 2)) ** 2 // gently at first, so the family stays in view
      if (s.target && closer) aim.lerp(star.set(...positions[s.target]), Math.min(1, closer * 1.6))
      const base = standOff(aspect)
      distance = base * (6 / base) ** closer
    }

    // A wide swing would push names off a narrow screen.
    const yaw = Math.sin(s.t * Math.PI * 5) * (aspect < 0.8 ? 0.1 : 0.34) + s.look.yaw
    const pitch = 0.07 + s.look.pitch
    wanted.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(distance)
    if (shift) aim.addScaledVector(right.set(Math.cos(yaw), 0, -Math.sin(yaw)), shift)
    wanted.add(aim)

    const k = start.current || s.reducedMotion ? 1 : 1 - Math.exp(-(s.flying ? 2.8 : fling.held || fling.speed ? 30 : 5) * dt)
    start.current = false
    standing.lerp(wanted, k)
    lookingAt.lerp(aim, k)
    const goal = s.focused ? Math.max(1, s.zoom) : s.zoom
    shown.zoom += (goal - shown.zoom) * (k === 1 ? 1 : 1 - Math.exp(-4 * dt))
    if (Math.abs(goal - shown.zoom) < 0.002) shown.zoom = goal
    const view = wholeView({ w: size.width, h: size.height })
    shown.open = unfold(shown.zoom)
    shown.stretch = view.stretch
    wholeEye.set(0, view.y, size.height / (2 * halfTan * view.scale))
    camera.position.copy(wholeEye).lerp(standing, shown.open)
    eye.set(0, view.y, 0).lerp(lookingAt, shown.open)
    shown.depth = camera.position.distanceTo(eye)
    camera.lookAt(eye)
    camera.updateMatrixWorld()

    if (s.flying) {
      s.reportCamera(Math.min(1, Math.max(0, (TOP - lookingAt.y) / DEPTH)))
      if (standing.distanceTo(wanted) < 0.2 && shown.open > 0.99) s.land()
    }
    placeLabels(camera, size.width, size.height)
  })

  return null
}
