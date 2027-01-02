import { people } from '@/data/people'
import { positions, stops, type Vec3 } from './layout'

/** The screen, in CSS pixels. */
export type Frame = { w: number; h: number }

// The same sky drawn small enough to see at once: everyone still comes down from Adam (AS), but closer together.
// Set by hand. x runs from side to side and the second number counts rows downwards.
const spots: Record<string, [x: number, row: number]> = {
  adam: [0, 0], idris: [-5, 1], nuh: [0.5, 2], hud: [-6, 3], salih: [6, 3.2], ibrahim: [0, 4.3], lut: [7.5, 5.1],
  ismail: [-6, 5.9], ishaq: [3, 5.6], yaqub: [4, 7], yusuf: [9.3, 7.5], ayyub: [-1, 7.3], 'al-yasa': [-3.2, 8.4], yunus: [-5, 9.9],
  harun: [9.5, 9.2], musa: [4.6, 9.8], dawud: [0.6, 9.6], sulayman: [-1.3, 11.2], ilyas: [9.5, 11], zakariyya: [3.6, 11.3],
  yahya: [2.6, 12.9], isa: [5.9, 12.5], shuayb: [-5.6, 11.3], 'dhul-kifl': [-3.8, 12.7], muhammad: [0, 14.8],
  // Not shown this far out. They start from here as the visitor comes closer.
  hawwa: [0, 0.6], sarah: [1, 4.9], hajar: [-1, 4.9], imran: [5.9, 8.5], maryam: [6.5, 10.3], aminah: [1.5, 14],
}
const line = people.filter(p => p.kind === 'forefather')
line.forEach((p, i) => {
  // Ismail's line swings out to the left and back in to Muhammad ﷺ.
  const k = (i + 1) / (line.length + 1)
  const on = (a: number, b: number, c: number) => (1 - k) ** 2 * a + 2 * k * (1 - k) * b + k * k * c
  spots[p.id] = [on(-6, -12.5, 0), on(5.9, 12.2, 14.8)]
})
people.filter(p => !spots[p.id]).forEach((p, i) => { spots[p.id] = [((i % 7) - 3) * 0.9, p.order < 52 ? 15 : 15.6] })

const ROW = 3
const HALF = 10.9
const TOP = 1.1
const BOTTOM = 16
const TALL = (TOP + BOTTOM) * ROW

/** Strips of the screen kept for the header and the dock. */
const insets = ({ w, h }: Frame) =>
  h <= 520 ? { top: 58, bottom: 4, side: 60 } : w <= 700 ? { top: 60, bottom: 78, side: 4 } : { top: 74, bottom: 16, side: 50 }

/** Where the camera stands to see everything, and how far the sky is widened to fill this screen. */
export function wholeView(frame: Frame) {
  const edge = insets(frame)
  const w = Math.max(1, frame.w - 2 * edge.side)
  const h = Math.max(1, frame.h - edge.top - edge.bottom)
  const scale = h / TALL // pixels for one unit
  const width = Math.min(w, h * (frame.h <= 520 ? 2.3 : 1.3))
  const stretch = width / scale / (2 * HALF)
  const y = ((TOP - BOTTOM) * ROW) / 2 + (edge.top - edge.bottom) / 2 / scale
  return { scale, stretch, y }
}

/** Everyone's place when the sky is seen whole, before it is widened. */
export const wholePositions: Record<string, Vec3> = Object.fromEntries(Object.entries(spots).map(([id, [x, row]]) => [id, [x, -row * ROW, 0]]))

/** The prophet nearest to a point on the screen while the sky is seen whole. */
export function prophetAt(frame: Frame, at: { x: number; y: number }): string {
  const { scale, stretch, y } = wholeView(frame)
  const far = (id: string) => {
    const p = wholePositions[id]
    return Math.hypot(p[0] * stretch * scale + frame.w / 2 - at.x, (y - p[1]) * scale + frame.h / 2 - at.y)
  }
  return stops.map(s => s.id).reduce((best, id) => (far(id) < far(best) ? id : best))
}

/** 0 when the sky is seen whole, 1 from the path onwards. */
export const unfold = (zoom: number) => {
  const k = Math.min(1, Math.max(0, zoom))
  return k * k * (3 - 2 * k)
}

/** Where a star is at this moment, between its place in the whole sky and its place along the path. */
export const between = (whole: Vec3, near: Vec3, k: number, stretch: number): Vec3 => [
  whole[0] * stretch + (near[0] - whole[0] * stretch) * k, whole[1] + (near[1] - whole[1]) * k, whole[2] + (near[2] - whole[2]) * k,
]

export const placeOf = (id: string, k: number, stretch: number) => between(wholePositions[id], positions[id], k, stretch)
