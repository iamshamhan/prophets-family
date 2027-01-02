import { people } from '@/data/people'

export type Vec3 = [number, number, number]

// Set by hand, as a tree: Adam (AS) is at the root and y rises with time.
// The trunk parts at Ibrahim (AS). Ismail's line climbs the middle to Muhammad ﷺ, and Ishaq's spreads to the right.
const placed: Record<string, Vec3> = {
  adam: [0, 0, 0],
  hawwa: [4.4, 0.5, -0.8],
  idris: [-7, 3.8, -1],
  nuh: [0, 7, 0.4],
  hud: [-8.5, 10, 1],
  salih: [8.5, 10, -1],
  hajar: [-4.2, 12.6, 0.6],
  sarah: [4.2, 12.6, -0.6],
  ibrahim: [0, 13.6, 0],
  lut: [9.5, 14.8, 1],

  ayyub: [-12.5, 17.4, -1.2],
  'al-yasa': [-13.5, 21.4, 0.8],
  yunus: [-13, 25.4, 1.6],
  shuayb: [-6.4, 23.4, -1],
  'dhul-kifl': [-6.4, 28, -1.6],

  ismail: [-3.4, 18.6, 0.8],
  ishaq: [3.8, 17.2, -0.8],
  yaqub: [7, 20, 0],
  yusuf: [14, 22, 1.2],
  harun: [14.5, 25.8, -1],
  musa: [1.9, 23.6, 1],
  dawud: [3.2, 29.4, 0.6],
  sulayman: [3.5, 35.6, 1.4],
  imran: [11.4, 28, -1],
  ilyas: [14.5, 29.7, -1.2],
  zakariyya: [8.2, 32.4, -0.6],
  maryam: [12, 32, 0.4],
  yahya: [8.8, 38.6, 0.8],
  isa: [14, 35.6, 0.6],

  aminah: [-2.7, 42.4, 0.4],
  muhammad: [0, 45.5, 0.6],

  // The household stands around Muhammad ﷺ. Khadijah and Mariyah are beside their own children.
  khadijah: [3.4, 39.6, 0.5],
  mariyah: [14.1, 39.2, -0.4],
}

const line = people.filter(p => p.kind === 'forefather') // Adnan first, Abdullah last
line.forEach((p, i) => {
  const k = i / (line.length - 1)
  placed[p.id] = [-3.1 + 2.7 * k + Math.sin(i * 0.5) * 0.55, 21.2 + 22.2 * k, Math.cos(i * 0.7) * 0.7]
})

const wives = people.filter(p => p.spouses.includes('muhammad') && !placed[p.id]).map(p => p.id)
const children = people.filter(p => p.parents.some(l => l.id === 'muhammad')).map(p => p.id)
const rows: [ids: string[], y: number, xs: number[]][] = [
  [wives.slice(0, 3), 44.2, [-13.8, -9.8, -5.8]],
  [wives.slice(3, 6), 41.4, [-13.8, -9.8, -5.8]],
  [wives.slice(6, 9), 38.6, [-13.8, -9.8, -5.8]],
  [wives.slice(9), 35.8, [-9.8]],
  [children.slice(0, 4), 45.2, [3.6, 7.1, 10.6, 14.1]],
  [children.slice(4), 42.3, [5.6, 9.9, 14.1]],
]
rows.forEach(([ids, y, xs]) => ids.forEach((id, i) => { placed[id] = [xs[i], y, Math.sin(xs[i] * 1.3) * 0.8] }))

export const positions: Record<string, Vec3> = placed

/** From Adam (AS) at the root to Muhammad ﷺ at the top. */
export const HEIGHT = placed.muhammad[1]

/** How far up the tree a star is, from 0 to 1. */
export const tFor = (id: string) => positions[id][1] / HEIGHT

/** The 25 prophets in order. */
export const stops = people.filter(p => p.kind === 'prophet').map(p => p.id)

/** The one of these people nearest to a place on the tree. */
export const nearest = (ids: string[], x: number, y: number) => {
  const far = (id: string) => Math.hypot(positions[id][0] - x, positions[id][1] - y)
  return ids.reduce((best, id) => (far(id) < far(best) ? id : best))
}
