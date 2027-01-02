'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { type Group, type PerspectiveCamera } from 'three'
import { HEIGHT } from '@/lib/layout'
import { distanceAt, fit, type Place, scaleAt } from '@/lib/view'
import { useSky } from '@/state/sky'
import { placeLabels } from './Labels'

const PANEL = 480 // keep in step with .panel in globals.css

/** `held`: a finger or the mouse has hold of the tree. x and y are its speed after letting go, in pixels a second. */
export const fling = { x: 0, y: 0, held: false }
export const stopFling = () => { fling.x = fling.y = 0 }

/** Moves the tree with the finger: dx and dy are in pixels. */
export function dragBy(dx: number, dy: number) {
  const s = useSky.getState()
  const scale = scaleAt(s.frame, s.zoom)
  s.pan(-dx / scale / fit(s.frame).stretch, dy / scale)
}

/** What the camera shows now, easing towards what the visitor asked for. */
export const shown: Place & { scale: number } = { x: 0, t: 0.5, zoom: 0, scale: 1 }

export function CameraRig({ tree }: { tree: React.RefObject<Group | null> }) {
  const start = useRef(true)

  // Coming back after the sky was unmounted, begin in place instead of flying in.
  useEffect(() => { start.current = true }, [])

  useFrame(({ camera: c, size }, delta) => {
    const camera = c as PerspectiveCamera
    const dt = Math.min(delta, 0.25)
    const frame = { w: size.width, h: size.height }
    const before = useSky.getState()
    if (before.frame.w !== frame.w || before.frame.h !== frame.h) before.setFrame(frame)

    if ((fling.x || fling.y) && !fling.held) {
      if (useSky.getState().focused) stopFling()
      else dragBy(fling.x * dt, fling.y * dt)
      const keep = Math.exp(-3.5 * dt)
      fling.x *= keep
      fling.y *= keep
      if (Math.hypot(fling.x, fling.y) < 12) stopFling()
    }

    const s = useSky.getState()
    const k = start.current || s.reducedMotion ? 1 : 1 - Math.exp(-(s.flying ? 3 : fling.held || fling.x || fling.y ? 30 : 6) * dt)
    start.current = false
    shown.x += (s.x - shown.x) * k
    shown.t += (s.t - shown.t) * k
    shown.zoom += (s.zoom - shown.zoom) * k

    const { stretch, drop } = fit(frame)
    shown.scale = scaleAt(frame, shown.zoom)
    const distance = distanceAt(frame, shown.scale)
    // Beside an open story, the star moves to the middle of what is left.
    const side = s.focused && size.width >= 900 ? PANEL / 2 / shown.scale : 0
    const x = shown.x * stretch + side
    const y = shown.t * HEIGHT + drop / shown.scale
    // Turning a little while moving across gives the tree its depth.
    const yaw = (shown.x / 16) * 0.22 * Math.min(1, shown.zoom)
    camera.position.set(x + Math.sin(yaw) * distance, y, Math.cos(yaw) * distance)
    camera.lookAt(x, y, 0)
    camera.updateMatrixWorld()
    if (tree.current && tree.current.scale.x !== stretch) {
      tree.current.scale.x = stretch
      tree.current.updateMatrix()
      tree.current.updateMatrixWorld(true)
    }

    if (s.flying) {
      s.reportCamera({ x: shown.x, t: shown.t, zoom: shown.zoom })
      if (Math.hypot(shown.x - s.x, (shown.t - s.t) * HEIGHT) < 0.05 && Math.abs(shown.zoom - s.zoom) < 0.02) s.land()
    }
    placeLabels(camera, size.width, size.height, shown.zoom, stretch)
  })

  return null
}
