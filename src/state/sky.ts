import { create } from 'zustand'
import { people, personById } from '@/data/people'
import { pathToAdam } from '@/lib/graph'
import { HEIGHT, nearest, positions, stops, tFor } from '@/lib/layout'
import { levelOf, tiers } from '@/lib/tiers'
import { type Frame, keepInView, MAX_ZOOM, type Place, zoomAround } from '@/lib/view'

/** How close the view stands to a star whose story is open. */
const STORY_ZOOM = 2.5
/** A star this near to the middle opens when the visitor keeps zooming in. */
const REACH = 2.6

const shownAt = (level: number) => people.map(p => p.id).filter(id => tiers[id] <= level)

/** This prophet, or the one nearest to this person. */
const prophetBy = (id: string) => nearest(stops, positions[id][0], positions[id][1])

type View = Place & {
  /** x and t are the place on the tree in the middle of the view; t is 0 at Adam (AS) and 1 at Muhammad ﷺ. */
  frame: Frame
  /** The prophet the visitor is at, named in the dock and the rail. */
  here: string
  /** Who the visitor chose to come closer to, until they move away. */
  target: string | null
  focused: string | null
  returnTo: Place | null
  litPath: string[]
  lineNote: string | null
  flying: boolean
  camera: Place
  reducedMotion: boolean
  /** The visitor chose the list, so stories open without the 3D sky. */
  listMode: boolean
}

type Actions = {
  setFrame(frame: Frame): void
  pan(dx: number, dy: number): void
  moveTo(id: string): void
  zoomBy(d: number, at?: { x: number; y: number }): void
  /** One whole step of detail in or out. */
  stepZoom(way: 1 | -1): void
  focus(id: string, how?: { direct?: boolean }): void
  release(): void
  land(): void
  reportCamera(camera: Place): void
  wholeTree(): void
  lightPath(id: string): void
  clearPath(): void
  showNote(note: string | null): void
}

const WHOLE: Place = { x: 0, t: 0.5, zoom: 0 }

export const initialSky: View = {
  ...WHOLE, frame: { w: 1280, h: 800 }, here: 'adam', target: null, focused: null, returnTo: null,
  litPath: [], lineNote: null, flying: false, camera: WHOLE, reducedMotion: false, listMode: false,
}

export const useSky = create<View & Actions>((set, get) => {
  /** Stop a flight where the camera is now, so the view never jumps. */
  const interrupt = () => {
    if (get().flying) set({ flying: false, focused: null, returnTo: null, ...keepInView(get().frame, get().camera) })
  }
  const go = (place: Place) =>
    set({ ...place, target: null, ...(levelOf(place.zoom) > 0 && { here: nearest(stops, place.x, place.t * HEIGHT) }) })
  const openNearest = () => {
    const { x, t, zoom } = get()
    const id = get().target ?? nearest(shownAt(levelOf(zoom)), x, t * HEIGHT)
    if (!get().target && Math.hypot(positions[id][0] - x, positions[id][1] - t * HEIGHT) > REACH) return
    // Come back to a little further out, or closing would open it again.
    set({ zoom: Math.min(zoom, 3) })
    get().focus(id)
  }

  return {
    ...initialSky,
    setFrame(frame) {
      const { focused, x, t, zoom } = get()
      set({ frame, ...(!focused && keepInView(frame, { x, t, zoom })) })
    },
    pan(dx, dy) {
      interrupt()
      const { focused, x, t, zoom, frame } = get()
      if (!focused) go(keepInView(frame, { x: x + dx, t: t + dy / HEIGHT, zoom }))
    },
    moveTo(id) {
      interrupt()
      const { focused, zoom, frame } = get()
      if (focused) return
      set({ ...keepInView(frame, { x: positions[id][0], t: tFor(id), zoom: Math.max(1, Math.min(3, zoom)) }), here: id, target: id, lineNote: null })
    },
    zoomBy(d, at) {
      // The rest of the pinch that opened a star must not close it again.
      if (get().flying && d > 0) return
      interrupt()
      const { focused, x, t, zoom, frame } = get()
      if (focused) return d < 0 ? get().release() : undefined
      const next = Math.min(MAX_ZOOM, Math.max(0, zoom + d))
      go(zoomAround(frame, { x, t, zoom }, next, at))
      if (next === MAX_ZOOM) openNearest()
    },
    stepZoom(way) {
      if (get().flying && way > 0) return
      interrupt()
      const { focused, x, t, zoom, frame } = get()
      if (focused) return way < 0 ? get().release() : undefined
      const level = levelOf(zoom)
      if (way > 0 && level === 3) return openNearest()
      const next = Math.max(0, level + way)
      // Come closer to someone, never to an empty part of the sky.
      const id = way > 0 && next > 1 && (get().target ?? nearest(shownAt(level), x, t * HEIGHT))
      go(keepInView(frame, { ...(id ? { x: positions[id][0], t: tFor(id) } : { x, t }), zoom: next }))
      if (id) set({ target: id, here: prophetBy(id) })
    },
    focus(id, how) {
      if (!positions[id] || get().focused === id) return
      const { x, t, zoom, returnTo, focused, reducedMotion } = get()
      set({
        focused: id,
        returnTo: how?.direct ? null : focused ? returnTo : { x, t, zoom },
        x: positions[id][0],
        t: tFor(id),
        zoom: STORY_ZOOM,
        here: prophetBy(id),
        target: null,
        lineNote: null,
        flying: !reducedMotion,
      })
    },
    release() {
      const { returnTo, frame, x, t, zoom } = get()
      set({ focused: null, flying: false, returnTo: null, target: null, ...keepInView(frame, returnTo ?? { x, t, zoom }) })
    },
    land: () => set({ flying: false }),
    reportCamera: camera => set({ camera }),
    wholeTree() {
      interrupt()
      if (!get().focused) set({ ...WHOLE, target: null })
    },
    lightPath(id) {
      const path = pathToAdam(id)
      // Closing the story then shows the whole tree, so the lit path is seen from end to end.
      set(path
        ? { litPath: path, lineNote: null, ...(get().focused && { returnTo: WHOLE }) }
        : { litPath: [], lineNote: personById.get(id)?.placeNote ?? 'This line is not established.' })
    },
    clearPath: () => set({ litPath: [] }),
    showNote: lineNote => set({ lineNote }),
  }
})
