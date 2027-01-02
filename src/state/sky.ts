import { create } from 'zustand'
import { personById } from '@/data/people'
import { pathToAdam } from '@/lib/graph'
import { positions, tFor, travelPoint } from '@/lib/layout'
import { levelOf, tiers } from '@/lib/tiers'
import { type Frame, prophetAt } from '@/lib/whole'

const MAX_YAW = Math.PI / 3
const MAX_PITCH = (35 * Math.PI) / 180
const REACH = 6

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** Zoom 0 sees the whole sky, 1 stands on the path, 2 and 3 come closer. Past 3, the star in view opens its story. */
const MAX_ZOOM = 3.4

/** The star nearest to this point on the path, if one is within reach and shown at this step of zoom. */
export function starNear(t: number, level = 2): string | null {
  const [x, y, z] = travelPoint(t)
  let best: string | null = null
  let bestDistance = REACH
  for (const [id, p] of Object.entries(positions)) {
    if (tiers[id] > level) continue
    const d = Math.hypot(p[0] - x, p[1] - y, p[2] - z)
    if (d < bestDistance) [best, bestDistance] = [id, d]
  }
  return best
}

type View = {
  t: number
  look: { yaw: number; pitch: number }
  zoom: number
  /** The star that coming closer leads to. */
  target: string | null
  frame: Frame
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
  zoomBy(d: number, at?: { x: number; y: number }): void
  /** One whole step of detail in or out. */
  stepZoom(way: 1 | -1): void
  wholeSky(): void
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
  t: 0, look: { yaw: 0, pitch: 0 }, zoom: 1, target: null, frame: { w: 1280, h: 800 }, focused: null, returnTo: null,
  litPath: [], lineNote: null, flying: false, cameraT: 0, reducedMotion: false, listMode: false,
}

export const useSky = create<View & Actions>((set, get) => {
  /** Stop a flight where the camera is now, so the view never jumps. */
  const interrupt = () => {
    if (get().flying) set({ flying: false, focused: null, returnTo: null, zoom: 1, target: null, t: get().cameraT })
  }
  const open = (id: string, zoom: number) => {
    // Come back to a little further out, or closing would open it again.
    set({ zoom: Math.min(zoom, 2.4) })
    get().focus(id)
  }

  return {
    ...initialSky,
    travel(dt) {
      interrupt()
      const { focused, zoom, t } = get()
      if (focused) return
      // From the whole sky, the journey starts by coming down to the path.
      if (zoom < 1) return set({ zoom: 1 })
      const next = clamp(t + dt, 0, 1)
      set({ t: next, target: zoom > 1 ? starNear(next, levelOf(zoom)) : null })
    },
    moveTo(id) {
      interrupt()
      if (get().focused) return
      set({ t: tFor(id), look: { yaw: 0, pitch: 0 }, zoom: 1, target: id, lineNote: null })
    },
    lookBy(yaw, pitch) {
      interrupt()
      const { look, zoom } = get()
      if (zoom < 1) return
      set({ look: { yaw: clamp(look.yaw + yaw, -MAX_YAW, MAX_YAW), pitch: clamp(look.pitch + pitch, -MAX_PITCH, MAX_PITCH) } })
    },
    zoomBy(d, at) {
      // The rest of the pinch that opened a star must not close it again.
      if (get().flying && d > 0) return
      interrupt()
      const { focused, zoom, target, frame } = get()
      if (focused) return d < 0 ? get().release() : undefined
      const next = clamp(zoom + d, 0, MAX_ZOOM)
      // Coming in from the whole sky leads to whoever is under the finger or mouse.
      const towards = zoom < 0.5 && d > 0 && at ? prophetAt(frame, at) : target
      const t = towards && towards !== target ? tFor(towards) : get().t
      const star = towards ?? (next > 1 ? starNear(t, 1) : null)
      set({ zoom: next, t, target: star, ...(next < 1 && { look: { yaw: 0, pitch: 0 } }) })
      if (next === MAX_ZOOM && star) open(star, zoom)
    },
    stepZoom(way) {
      if (get().flying && way > 0) return
      interrupt()
      const { focused, zoom, target } = get()
      if (!focused && way > 0 && levelOf(zoom) === 3) return target ? open(target, zoom) : undefined
      get().zoomBy(focused ? way : clamp(levelOf(zoom) + way, 0, 3) - zoom)
    },
    wholeSky() {
      interrupt()
      if (!get().focused) set({ zoom: 0, target: null, look: { yaw: 0, pitch: 0 } })
    },
    focus(id, how) {
      if (!positions[id] || get().focused === id) return
      const { t, zoom, returnTo, focused, reducedMotion } = get()
      set({
        focused: id,
        returnTo: how?.direct ? null : focused ? returnTo : { t, zoom },
        t: tFor(id),
        zoom: 1,
        target: id,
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
    backToPath: () => set({ look: { yaw: 0, pitch: 0 }, zoom: 1, target: null }),
    lightPath(id) {
      const path = pathToAdam(id)
      // Closing the story then shows the whole sky, so the lit path is seen from end to end.
      const { focused, t } = get()
      set(path ? { litPath: path, lineNote: null, ...(focused && { returnTo: { t, zoom: 0 } }) } : { litPath: [], lineNote: personById.get(id)?.placeNote ?? 'This line is not established.' })
    },
    clearPath: () => set({ litPath: [] }),
    showNote: lineNote => set({ lineNote }),
  }
})
