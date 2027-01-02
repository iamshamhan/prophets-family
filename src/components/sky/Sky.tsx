'use client'
import { PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { lighter, qualityFor } from '@/lib/quality'
import { levelOf } from '@/lib/tiers'
import { useSky } from '@/state/sky'
import { Backdrop } from './Backdrop'
import { CameraRig, fling, travelPerPixel } from './CameraRig'
import { Labels } from './Labels'
import { Lines } from './Lines'
import { Stars } from './Stars'
import { NIGHT } from './theme'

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
    const pointers = new Map<string, { x: number; y: number }>()
    let start = { x: 0, y: 0 }
    let dragged = false
    let axis: 'x' | 'y' | null = null
    let pinch = 0
    let pinched = false // the finger left over from a pinch must not also travel
    let pinchedAt = 0
    let trail: { at: number; y: number }[] = []

    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      fling.speed = 0
      const px = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 600 : 1)
      if (e.ctrlKey) {
        pinchedAt = performance.now()
        useSky.getState().zoomBy(-px * 0.015, { x: e.clientX, y: e.clientY })
      } else if (performance.now() - pinchedAt > 400) useSky.getState().travel(Math.max(-240, Math.min(240, px)) * 0.00014)
    }
    const spread = () => {
      const [a, b] = [...pointers.values()]
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      pointers.set(String(e.pointerId), { x: e.clientX, y: e.clientY })
      fling.speed = 0
      fling.held = e.pointerType !== 'mouse'
      if (fling.held) fling.home = false
      axis = null
      trail = []
      if (pointers.size === 1) { dragged = pinched = false; start = { x: e.clientX, y: e.clientY } }
      if (pointers.size === 2) { dragged = pinched = true; pinch = spread() }
      // Start fetching the story under the finger before it lifts.
      const href = (e.target as Element).closest?.('a[href]')?.getAttribute('href')
      if (href) router.prefetch(href)
    }
    const move = (e: PointerEvent) => {
      const last = pointers.get(String(e.pointerId))
      if (!last) return
      const touch = e.pointerType !== 'mouse'
      if (!dragged) {
        if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < SLOP[touch ? 'touch' : 'mouse']) return
        // Begin from here, so passing the limit doesn't make the sky jump.
        dragged = true
        axis = Math.abs(e.clientX - start.x) > Math.abs(e.clientY - start.y) * 1.3 ? 'x' : 'y'
        pointers.set(String(e.pointerId), { x: e.clientX, y: e.clientY })
        return
      }
      const dx = e.clientX - last.x
      const dy = e.clientY - last.y
      pointers.set(String(e.pointerId), { x: e.clientX, y: e.clientY })
      const s = useSky.getState()
      if (pointers.size === 2) {
        const now = spread()
        const [a, b] = [...pointers.values()]
        s.zoomBy((now - pinch) * 0.008, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
        pinch = now
      } else if (pinched) {
        return
      } else if (!touch) {
        s.lookBy(-dx * 0.004, dy * 0.003)
      } else if (axis === 'x') {
        // One swipe does one thing: a slightly slanted swipe must not also turn the view.
        s.lookBy(-dx * 0.0025, 0)
      } else {
        s.travel(-dy * travelPerPixel(el.clientWidth, el.clientHeight))
        const at = performance.now()
        trail = [...trail.filter(p => at - p.at < 100), { at, y: e.clientY }]
      }
    }
    const up = (e: PointerEvent) => {
      if (!pointers.delete(String(e.pointerId))) return
      axis = null
      if (pointers.size) { trail = []; return }
      fling.held = false
      if (e.pointerType === 'mouse') return
      fling.home = true
      // Glide on at the finger's speed over its last moments, unless it stopped first.
      const now = performance.now()
      const recent = trail.filter(p => now - p.at < 100)
      const first = recent[0]
      const last = recent[recent.length - 1]
      if (e.type === 'pointerup' && first && now - last.at < 60 && last.at - first.at > 8) {
        const speed = (-(last.y - first.y) * travelPerPixel(el.clientWidth, el.clientHeight) * 1000) / (last.at - first.at)
        fling.speed = Math.max(-0.5, Math.min(0.5, speed))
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
      const act: Record<string, () => void> = {
        ArrowDown: () => s.travel(0.012), ArrowUp: () => s.travel(-0.012),
        PageDown: () => s.travel(0.05), PageUp: () => s.travel(-0.05),
        Home: () => s.travel(-1), End: () => s.travel(1),
        '+': () => s.stepZoom(1), '=': () => s.stepZoom(1), '-': () => s.stepZoom(-1), '0': s.wholeSky,
      }
      if (act[e.key]) { e.preventDefault(); act[e.key]() }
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
      fling.held = fling.home = false
      fling.speed = 0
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
          dpr={[1, quality.maxPixelRatio]} camera={{ fov: 50, near: 0.1, far: 320, position: [0, 1, 17] }}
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
          <Lines bold={quality.glow === 'baked'} />
          <Stars />
          <CameraRig />
        </Canvas>
      </div>
      <Labels />
    </div>
  )
}
