import { CatmullRomCurve3, Vector3 } from 'three'
import { people } from '@/data/people'

export type Vec3 = [number, number, number]

// Set by hand: y falls with time. Ismail's line runs left, Ishaq's runs right.
const placed: Record<string, Vec3> = {
  adam: [0, 0, 0],
  hawwa: [3, 0.4, -1.5],
  idris: [-3.4, -7, -3],
  nuh: [0.6, -14, 1],
  hud: [-4.4, -20, 2.5],
  salih: [4.2, -24, -3],
  sarah: [3.4, -31, -1.5],
  hajar: [-3.4, -31, 1],
  ibrahim: [0, -32.5, 0],
  lut: [4.8, -36.5, 3],

  ismail: [-4.6, -41, 2],
  ishaq: [4.6, -42, -2],
  yaqub: [5.4, -48, 0.5],
  yusuf: [2.4, -53.5, 3],
  ayyub: [6.2, -57.5, -3.5],
  shuayb: [1.6, -61.5, -1],
  harun: [6.6, -66, -1.5],
  musa: [3, -68, 2],
  'dhul-kifl': [6.4, -73, -4],
  dawud: [3.4, -78, 1.5],
  sulayman: [5.6, -84, 3.5],
  ilyas: [2, -89.5, -2],
  'al-yasa': [6, -94.5, 1],
  yunus: [2.4, -99.5, 4],
  imran: [6.6, -103, -2.5],
  zakariyya: [2.2, -107, -1],
  maryam: [5.8, -109, 0.5],
  yahya: [2.4, -113, 2],
  isa: [5.4, -116.5, 1.5],

  aminah: [2.8, -129, 1],
  muhammad: [0, -138, 2],
}

const line = people.filter(p => p.kind === 'forefather') // Adnan first, Abdullah last
line.forEach((p, i) => {
  const k = i / (line.length - 1)
  placed[p.id] = [-5.6 + 3.4 * k ** 3 + Math.sin(i * 0.9) * 0.9, -49 - 4 * i, Math.cos(i * 0.7) * 2.6 - 0.5]
})

const wives = people.filter(p => (p.spouses.includes('muhammad') && p.id !== 'khadijah') || p.id === 'mariyah')
// Khadijah stands in the middle, above her children.
wives.splice(6, 0, people.find(p => p.id === 'khadijah')!)
wives.forEach((p, i) => {
  const a = (i / (wives.length - 1) - 0.5) * Math.PI * 0.95
  placed[p.id] = [Math.sin(a) * 9, -133.4 + (i % 3) * 1.5, 2 - Math.cos(a) * 7]
})

const children = people.filter(p => p.parents.some(l => l.id === 'muhammad'))
children.forEach((p, i) => {
  const a = (i / (children.length - 1) - 0.5) * Math.PI * 0.9
  placed[p.id] = [Math.sin(a) * 6, -137 + Math.cos(a) * 1.6, 3 - Math.cos(a) * 3.4]
})

export const positions: Record<string, Vec3> = placed

const TOP = placed.adam[1]
const BOTTOM = placed.muhammad[1]
const STEPS = 12
const curve = new CatmullRomCurve3(
  Array.from({ length: STEPS + 1 }, (_, i) => {
    const k = i / STEPS
    const sway = Math.sin(k * Math.PI) // no sway at either end
    return new Vector3(Math.sin(k * 9) * 0.9 * sway, TOP + (BOTTOM - TOP) * k, Math.cos(k * 7) * 1.2 * sway)
  }),
)

const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

export function travelPoint(t: number): Vec3 {
  return curve.getPoint(clamp01(t)).toArray() as Vec3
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
