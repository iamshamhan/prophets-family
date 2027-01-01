'use client'
import { PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { qualityFor } from '@/lib/quality'
import { useSky } from '@/state/sky'
import { Backdrop } from './Backdrop'
import { CameraRig, fling } from './CameraRig'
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

function useInput(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current!
    const pointers = new Map<string, { x: number; y: number }>()
    let moved = 0
    let pinch = 0
    let lastMove = 0

    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      fling.speed = 0
      const px = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 600 : 1)
      if (e.ctrlKey) useSky.getState().zoomBy(-px * 0.01)
      else useSky.getState().travel(Math.max(-240, Math.min(240, px)) * 0.00014)
    }
    const spread = () => {
      const [a, b] = [...pointers.values()]
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      pointers.set(String(e.pointerId), { x: e.clientX, y: e.clientY })
      fling.speed = 0
      if (pointers.size === 1) moved = 0
      if (pointers.size === 2) pinch = spread()
    }
    const move = (e: PointerEvent) => {
      const last = pointers.get(String(e.pointerId))
      if (!last) return
      const dx = e.clientX - last.x
      const dy = e.clientY - last.y
      pointers.set(String(e.pointerId), { x: e.clientX, y: e.clientY })
      moved += Math.abs(dx) + Math.abs(dy)
      if (moved < 6) return
      const s = useSky.getState()
      if (pointers.size === 2) {
        const now = spread()
        s.zoomBy((now - pinch) * 0.004)
        pinch = now
      } else if (e.pointerType === 'mouse') {
        s.lookBy(-dx * 0.004, dy * 0.003)
      } else {
        if (Math.abs(dx) > Math.abs(dy)) s.lookBy(-dx * 0.005, 0)
        else {
          const now = performance.now()
          s.travel(-dy * 0.00032)
          fling.speed = (-dy * 0.00032 * 1000) / Math.max(8, now - lastMove)
          lastMove = now
        }
      }
    }
    const up = (e: PointerEvent) => {
      pointers.delete(String(e.pointerId))
      if (performance.now() - lastMove > 80) fling.speed = 0
      fling.speed = Math.max(-0.35, Math.min(0.35, fling.speed))
    }
    // A drag that ends on a name is not a click on it.
    const click = (e: MouseEvent) => {
      // detail is 0 for a keyboard or screen-reader press, which is never a drag.
      if (moved >= 6 && e.detail > 0) { e.preventDefault(); e.stopPropagation() }
      moved = 0
    }
    const keys = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, .panel, dialog') || e.altKey || e.ctrlKey || e.metaKey) return
      const s = useSky.getState()
      const act: Record<string, () => void> = {
        ArrowDown: () => s.travel(0.012), ArrowUp: () => s.travel(-0.012),
        PageDown: () => s.travel(0.05), PageUp: () => s.travel(-0.05),
        Home: () => s.travel(-1), End: () => s.travel(1),
        '+': () => s.zoomBy(0.2), '=': () => s.zoomBy(0.2), '-': () => s.zoomBy(-0.2),
      }
      if (act[e.key]) { e.preventDefault(); act[e.key]() }
    }

    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    el.addEventListener('click', click, true)
    window.addEventListener('keydown', keys)
    return () => {
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.removeEventListener('click', click, true)
      window.removeEventListener('keydown', keys)
    }
  }, [root])
}

export default function Sky({ onLost }: { onLost: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const [quality, setQuality] = useState(() => qualityFor({
    width: window.innerWidth, cores: navigator.hardwareConcurrency || 4,
    memory: (navigator as { deviceMemory?: number }).deviceMemory,
  }))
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
          dpr={[1, quality.maxPixelRatio]} camera={{ fov: 50, near: 0.1, far: 220, position: [0, 1, 17] }}
          gl={{ antialias: quality.glow, powerPreference: 'high-performance' }}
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
            ms={500} iterations={6} bounds={() => [30, 1000]}
            onDecline={() => setQuality({ stars: 900, maxPixelRatio: 1, glow: false })}
          />
          <Backdrop stars={quality.stars} glow={quality.glow} />
          <Lines />
          <Stars />
          <CameraRig />
        </Canvas>
      </div>
      <Labels />
    </div>
  )
}
