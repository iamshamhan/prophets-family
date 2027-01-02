'use client'
import { PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { Group } from 'three'
import { stops } from '@/lib/layout'
import { lighter, qualityFor } from '@/lib/quality'
import { levelOf } from '@/lib/tiers'
import { FOV, zoomFor } from '@/lib/view'
import { useSky } from '@/state/sky'
import { Backdrop } from './Backdrop'
import { CameraRig, dragBy, fling, stopFling } from './CameraRig'
import { Labels } from './Labels'
import { Lines } from './Lines'
import { Stars } from './Stars'
import { NIGHT } from './theme'
import { Tree } from './Tree'

const idFrom = (path: string) => path.match(/^\/p\/([a-z-]+)\/?$/)?.[1] ?? null

/** The address decides which star is open, so links, Back and Close always agree. */
function useAddress() {
  const path = usePathname()
  const router = useRouter()
  const here = useRef<string | null>(null)
  const first = useRef(true)

  useEffect(() => {
    here.current = idFrom(path)
    const s = useSky.getState()
    if (here.current) s.focus(here.current, { direct: first.current })
    else if (s.focused) s.release()
    first.current = false
  }, [path])

  useEffect(() => useSky.subscribe((s, before) => {
    if (s.focused === before.focused || s.focused === here.current) return
    router.push(s.focused ? `/p/${s.focused}/` : '/', { scroll: false })
  }), [router])
}

/** How far a finger may wander and still be a tap. */
const SLOP = { mouse: 6, touch: 12 }

function useInput(root: React.RefObject<HTMLDivElement | null>) {
  const router = useRouter()
  useEffect(() => {
    const el = root.current!
    const pointers = new Map<number, { x: number; y: number }>()
    let start = { x: 0, y: 0 }
    let dragged = false
    let trail: { at: number; x: number; y: number }[] = []

    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      stopFling()
      const s = useSky.getState()
      // A stray scroll must not close a story that has settled.
      if (s.focused && !s.flying) return
      const px = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 600 : 1)
      // A pinch on a touchpad arrives as a wheel with ctrl held, in much smaller numbers.
      s.zoomBy(Math.max(-0.3, Math.min(0.3, -px * (e.ctrlKey ? 0.015 : 0.0025))), { x: e.clientX, y: e.clientY })
    }
    const pair = () => {
      const [a, b] = [...pointers.values()]
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, spread: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) }
    }
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      stopFling()
      fling.held = true
      trail = []
      if (pointers.size === 1) { dragged = false; start = { x: e.clientX, y: e.clientY } }
      if (pointers.size === 2) dragged = true
      // Start fetching the story under the finger before it lifts.
      const href = (e.target as Element).closest?.('a[href]')?.getAttribute('href')
      if (href) router.prefetch(href)
    }
    const move = (e: PointerEvent) => {
      const last = pointers.get(e.pointerId)
      if (!last) return
      const now = { x: e.clientX, y: e.clientY }
      if (!dragged) {
        if (Math.hypot(now.x - start.x, now.y - start.y) < SLOP[e.pointerType === 'mouse' ? 'mouse' : 'touch']) return
        // Begin from here, so passing the limit doesn't make the sky jump.
        dragged = true
        pointers.set(e.pointerId, now)
        return
      }
      if (pointers.size === 2) {
        const before = pair()
        pointers.set(e.pointerId, now)
        const after = pair()
        const s = useSky.getState()
        s.zoomBy(zoomFor(s.frame, s.zoom, after.spread / before.spread), after)
        if (!useSky.getState().focused) dragBy(after.x - before.x, after.y - before.y)
        return
      }
      pointers.set(e.pointerId, now)
      if (pointers.size > 1) return
      dragBy(now.x - last.x, now.y - last.y)
      const at = performance.now()
      trail = [...trail.filter(p => at - p.at < 100), { at, ...now }]
    }
    const up = (e: PointerEvent) => {
      if (!pointers.delete(e.pointerId)) return
      if (pointers.size) { trail = []; return }
      fling.held = false
      // Glide on at the finger's speed over its last moments, unless it stopped first.
      const now = performance.now()
      const recent = trail.filter(p => now - p.at < 100)
      const first = recent[0]
      const last = recent[recent.length - 1]
      if (e.type === 'pointerup' && first && now - last.at < 60 && last.at - first.at > 8) {
        const speed = (from: number, to: number) => Math.max(-2500, Math.min(2500, ((to - from) * 1000) / (last.at - first.at)))
        fling.x = speed(first.x, last.x)
        fling.y = speed(first.y, last.y)
      }
    }
    // A drag that ends on a name is not a click on it.
    const click = (e: MouseEvent) => {
      // detail is 0 for a keyboard or screen-reader press, which is never a drag.
      if (dragged && e.detail > 0) { e.preventDefault(); e.stopPropagation() }
      dragged = false
    }
    // Safari would zoom the whole page instead of the sky.
    const gesture = (e: Event) => e.preventDefault()
    const keys = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, .panel, dialog') || e.altKey || e.ctrlKey || e.metaKey) return
      const s = useSky.getState()
      const beside = (by: number) => () => { const id = stops[stops.indexOf(s.here) + by]; if (id) s.moveTo(id) }
      const act: Record<string, () => void> = {
        ArrowDown: () => dragBy(0, -60), ArrowUp: () => dragBy(0, 60), ArrowLeft: () => dragBy(60, 0), ArrowRight: () => dragBy(-60, 0),
        PageUp: beside(1), PageDown: beside(-1), Home: () => s.moveTo(stops[0]), End: () => s.moveTo(stops[stops.length - 1]),
        '+': () => s.stepZoom(1), '=': () => s.stepZoom(1), '-': () => s.stepZoom(-1), '0': s.wholeTree,
      }
      if (act[e.key]) { e.preventDefault(); stopFling(); act[e.key]() }
    }

    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('pointerdown', down)
    el.addEventListener('gesturestart', gesture)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    el.addEventListener('click', click, true)
    window.addEventListener('keydown', keys)
    return () => {
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('gesturestart', gesture)
      fling.held = false
      stopFling()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.removeEventListener('click', click, true)
      window.removeEventListener('keydown', keys)
    }
  }, [root, router])
}

export default function Sky({ onLost, covered }: { onLost: () => void; covered: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const tree = useRef<Group>(null)
  const [quality, setQuality] = useState(() => qualityFor({
    width: window.innerWidth, height: window.innerHeight, cores: navigator.hardwareConcurrency || 4,
    memory: (navigator as { deviceMemory?: number }).deviceMemory,
  }))
  // Rest while a phone's story covers the sky, so the story scrolls smoothly and the battery lasts.
  const [resting, setResting] = useState(covered)
  useEffect(() => {
    if (!covered) return setResting(false)
    const wait = setTimeout(() => { setResting(true); useSky.getState().land() }, 400)
    return () => clearTimeout(wait)
  }, [covered])
  useAddress()
  useInput(root)

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => useSky.setState({ reducedMotion: motion.matches, ...(motion.matches && { flying: false }) })
    sync()
    motion.addEventListener('change', sync)
    return () => motion.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const show = (s = useSky.getState()) => {
      const d = root.current?.dataset
      if (!d) return
      d.t = s.t.toFixed(4)
      d.x = s.x.toFixed(3)
      d.level = String(levelOf(s.zoom))
      d.focused = s.focused ?? ''
      d.flying = String(s.flying)
    }
    show()
    return useSky.subscribe(show)
  }, [])

  return (
    <div className="sky" ref={root} data-testid="sky">
      <div className="sky-canvas" aria-hidden="true">
        <Canvas
          frameloop={resting ? 'never' : 'always'}
          dpr={[1, quality.maxPixelRatio]} camera={{ fov: FOV, near: 0.1, far: 320, position: [0, 20, 50] }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl, scene }) => {
            gl.setClearColor(NIGHT)
            scene.matrixAutoUpdate = false
            // Leaving the page also ends the WebGL context; only a loss while in view counts.
            gl.domElement.addEventListener('webglcontextlost', e => {
              e.preventDefault()
              if (gl.domElement.isConnected) onLost()
            })
          }}
        >
          <PerformanceMonitor
            ms={500} iterations={6} bounds={() => [24, 1000]} // a phone saving power runs at 30
            onDecline={() => setQuality(lighter)}
          />
          <Backdrop stars={quality.stars} glow={quality.glow} />
          <CameraRig tree={tree} />
          <group ref={tree}>
            <Tree />
            <Lines bold={quality.glow === 'baked'} />
            <Stars />
          </group>
        </Canvas>
      </div>
      <Labels />
    </div>
  )
}
