import { people } from '@/data/people'

export type Vec3 = [number, number, number]

// Set by hand: y falls with time. Ismail's line runs left, Ishaq's runs right.
// A prophet's wives stand right under his name, and children under them. Parents stay above.
const placed: Record<string, Vec3> = {
  adam: [0, 0, 0],
  hawwa: [0, -5.2, 0.5],
  idris: [-3.8, -9, -3],
  nuh: [0.6, -14, 1],
  hud: [-4.4, -20, 2.5],
  salih: [4.2, -24.5, -3],
  sarah: [2.6, -37.8, 0],
  hajar: [-2.6, -37.8, 0],
  ibrahim: [0, -32.5, 0],
  lut: [5.8, -34.6, 1],

  ismail: [-4.6, -45, 2],
  ishaq: [3.6, -47, -2],
  yaqub: [5, -53, 0.5],
  yusuf: [2, -58.5, 3],
  ayyub: [5.4, -63.5, -3.5],
  shuayb: [1.8, -68.5, -1],
  harun: [5.2, -73.5, -1.5],
  musa: [2.2, -78.5, 2],
  'dhul-kifl': [5.4, -83.5, -4],
  dawud: [2.6, -88.5, 1.5],
  sulayman: [5, -94, 3],
  ilyas: [1.8, -99, -2],
  'al-yasa': [5.2, -104, 1],
  yunus: [2, -109, 4],
  imran: [5.4, -111.5, -2.5],
  zakariyya: [1.8, -115, -1],
  maryam: [5.2, -118, 0.5],
  yahya: [1.8, -121.5, 2],
  isa: [5, -127, 1],

  aminah: [3.2, -133, 1],
  muhammad: [0, -141.5, 2],
}

const line = people.filter(p => p.kind === 'forefather') // Adnan first, Abdullah last
line.forEach((p, i) => {
  const k = i / (line.length - 1)
  placed[p.id] = [-5.6 + 3.4 * k ** 3 + Math.sin(i * 0.9) * 0.9, -53 - 4 * i, Math.cos(i * 0.7) * 2.6 - 0.5]
})

// The household stands in rows under the name of Muhammad ﷺ: three of his wives, then two of his children.
// Khadijah and Mariyah are in the lowest row of the three, nearest to their own children.
const wives = people.filter(p => p.spouses.includes('muhammad') && p.id !== 'khadijah').map(p => p.id)
wives.splice(9, 0, 'khadijah')
wives.push('mariyah')
const children = people.filter(p => p.parents.some(l => l.id === 'muhammad')).map(p => p.id)
const under = placed.muhammad[1] - 5.6
const rows: [ids: string[], y: number, xs: number[]][] = [
  [wives.slice(0, 4), under, [-6.5, -1.95, 2.35, 6.5]],
  [wives.slice(4, 8), under - 5.4, [-6.5, -1.95, 2.35, 6.5]],
  [wives.slice(8), under - 10.8, [-6.5, -1.95, 2.35, 6.5]],
  [children.slice(0, 4), under - 16.2, [-6.5, -1.95, 2.35, 6.5]],
  [children.slice(4), under - 21.6, [-4.4, 0, 4.4]],
]
rows.forEach(([ids, y, xs]) => ids.forEach((id, i) => { placed[id] = [xs[i], y, 1.4 - Math.abs(xs[i]) * 0.35] }))

export const positions: Record<string, Vec3> = placed

const TOP = placed.adam[1]
/** The path runs on past Muhammad ﷺ, down to the last row of his household. */
const BOTTOM = Math.min(...Object.values(placed).map(p => p[1]))
export const DEPTH = TOP - BOTTOM
const STEPS = 12
const stop = (i: number): Vec3 => {
  const k = i / STEPS
  const sway = Math.sin(Math.min(1, Math.max(0, k)) * Math.PI) // no sway at either end
  return [Math.sin(k * 9) * 0.9 * sway, TOP - DEPTH * k, Math.cos(k * 7) * 1.2 * sway]
}
const bends = Array.from({ length: STEPS + 3 }, (_, i) => stop(i - 1))

const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

export function travelPoint(t: number): Vec3 {
  // A Catmull-Rom curve by hand: three.js is large, and the page should be usable before it arrives.
  const at = clamp01(t) * STEPS
  const i = Math.min(STEPS - 1, Math.floor(at))
  const u = at - i
  const [a, b, c, d] = bends.slice(i, i + 4)
  return [0, 1, 2].map(n =>
    b[n] + 0.5 * u * (c[n] - a[n] + u * (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n] + u * (3 * (b[n] - c[n]) + d[n] - a[n])))) as Vec3
}

const SAMPLES = Array.from({ length: 801 }, (_, i) => travelPoint(i / 800))

/** The point on the path level with this star. */
export function tFor(id: string): number {
  const y = positions[id][1]
  let best = 0
  SAMPLES.forEach((s, i) => {
    if (Math.abs(s[1] - y) < Math.abs(SAMPLES[best][1] - y)) best = i
  })
  return best / 800
}

/** The 25 prophets in order, with their place on the path. */
export const stops = people.filter(p => p.kind === 'prophet').map(p => ({ id: p.id, t: tFor(p.id) }))

/** Index of the prophet nearest to this point on the path. */
export const nearestStop = (t: number) =>
  stops.reduce((best, stop, i) => (Math.abs(stop.t - t) < Math.abs(stops[best].t - t) ? i : best), 0)
