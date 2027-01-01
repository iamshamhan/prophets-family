import { create } from 'zustand'
import { personById } from '@/data/people'
import { pathToAdam } from '@/lib/graph'
import { positions, tFor, travelPoint } from '@/lib/layout'

const MAX_YAW = Math.PI / 3
const MAX_PITCH = (35 * Math.PI) / 180
const REACH = 6

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** The star nearest to this point on the path, if one is within reach. */
export function starNear(t: number): string | null {
  const [x, y, z] = travelPoint(t)
  let best: string | null = null
  let bestDistance = REACH
  for (const [id, p] of Object.entries(positions)) {
    const d = Math.hypot(p[0] - x, p[1] - y, p[2] - z)
    if (d < bestDistance) [best, bestDistance] = [id, d]
  }
  return best
}

type View = {
  t: number
  look: { yaw: number; pitch: number }
  zoom: number
  focused: string | null
  returnTo: { t: number; zoom: number } | null
  litPath: string[]
  lineNote: string | null
  flying: boolean
  cameraT: number
  reducedMotion: boolean
  /** The visitor chose the list, so stories open without the 3D sky. */
  listMode: boolean
}

type Actions = {
  travel(dt: number): void
  moveTo(id: string): void
  lookBy(yaw: number, pitch: number): void
  zoomBy(d: number): void
  focus(id: string, how?: { direct?: boolean }): void
  release(): void
  land(): void
  reportCamera(t: number): void
  backToPath(): void
  lightPath(id: string): void
  clearPath(): void
  showNote(note: string | null): void
}

export const initialSky: View = {
  t: 0, look: { yaw: 0, pitch: 0 }, zoom: 0, focused: null, returnTo: null,
  litPath: [], lineNote: null, flying: false, cameraT: 0, reducedMotion: false, listMode: false,
}

export const useSky = create<View & Actions>((set, get) => {
  /** Stop a flight where the camera is now, so the view never jumps. */
  const interrupt = () => {
    if (get().flying) set({ flying: false, focused: null, returnTo: null, zoom: 0, t: get().cameraT })
  }

  return {
    ...initialSky,
    travel(dt) {
      interrupt()
      if (get().focused) return
      set({ t: clamp(get().t + dt, 0, 1) })
    },
    moveTo(id) {
      interrupt()
      if (get().focused) return
      set({ t: tFor(id), look: { yaw: 0, pitch: 0 }, zoom: 0, lineNote: null })
    },
    lookBy(yaw, pitch) {
      interrupt()
      const { look } = get()
      set({ look: { yaw: clamp(look.yaw + yaw, -MAX_YAW, MAX_YAW), pitch: clamp(look.pitch + pitch, -MAX_PITCH, MAX_PITCH) } })
    },
    zoomBy(d) {
      // The rest of the pinch that opened a star must not close it again.
      if (get().flying && d > 0) return
      interrupt()
      const { focused, zoom, t } = get()
      if (focused) return d < 0 ? get().release() : undefined
      const next = clamp(zoom + d, 0, 1)
      set({ zoom: next })
      const star = next === 1 ? starNear(t) : null
      if (star) {
        // Come back to a little further out, or closing would open it again.
        set({ zoom: Math.min(zoom, 0.6) })
        get().focus(star)
      }
    },
    focus(id, how) {
      if (!positions[id] || get().focused === id) return
      const { t, zoom, returnTo, focused, reducedMotion } = get()
      set({
        focused: id,
        returnTo: how?.direct ? null : focused ? returnTo : { t, zoom },
        t: tFor(id),
        zoom: 0,
        look: { yaw: 0, pitch: 0 },
        lineNote: null,
        flying: !reducedMotion,
      })
    },
    release() {
      const { returnTo } = get()
      set({ focused: null, flying: false, returnTo: null, look: { yaw: 0, pitch: 0 }, ...returnTo })
    },
    land: () => set({ flying: false }),
    reportCamera: cameraT => set({ cameraT }),
    backToPath: () => set({ look: { yaw: 0, pitch: 0 }, zoom: 0 }),
    lightPath(id) {
      const path = pathToAdam(id)
      set(path ? { litPath: path, lineNote: null } : { litPath: [], lineNote: personById.get(id)?.placeNote ?? 'This line is not established.' })
    },
    clearPath: () => set({ litPath: [] }),
    showNote: lineNote => set({ lineNote }),
  }
})
