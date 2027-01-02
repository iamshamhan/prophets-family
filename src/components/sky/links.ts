import { CatmullRomCurve3, QuadraticBezierCurve3, Vector3 } from 'three'
import { people } from '@/data/people'
import { pathToAdam } from '@/lib/graph'
import { positions, type Vec3 } from '@/lib/layout'
import { tiers } from '@/lib/tiers'

export type SkyLink = {
  from: string
  to: string
  dotted: boolean
  note?: string
  points: Vec3[]
  /** Where the "why is this dotted?" button sits. */
  mark: Vec3
  /** The step of zoom at which this line appears. */
  tier: number
  /** How many prophets' lines run through this branch. 0 when it is not a branch of the tree. */
  carries: number
}

// Everything on the way from a prophet back to Adam (AS) is a branch, and shows even before the people along it do.
const carried = new Map<string, number>()
people.filter(p => p.kind === 'prophet').forEach(p => {
  const path = pathToAdam(p.id) ?? []
  path.slice(1).forEach((from, i) => {
    const key = `${from}>${path[i]}`
    carried.set(key, (carried.get(key) ?? 0) + 1)
  })
})

const v = (id: string) => new Vector3(...positions[id])

/** From one prophet to the next, through the people between them, as one smooth limb. */
export const limbs: { ids: string[]; carries: number; points: Vec3[] }[] = []
const along = new Map<string, Vec3[]>()
const STEPS = 20
carried.forEach((carries, key) => {
  const [from, to] = key.split('>')
  if (tiers[from] !== 0) return
  const ids = [from, to]
  for (let last = to; tiers[last] !== 0;) {
    last = [...carried.keys()].find(k => k.startsWith(`${last}>`))!.split('>')[1]
    ids.push(last)
  }
  const ends = ids.map(v)
  const [a, b] = ends
  // A branch reaches out first and then climbs, as a real one does.
  const turn = new Vector3(a.x + (b.x - a.x) * 0.72, a.y + (b.y - a.y) * 0.3, (a.z + b.z) / 2)
  const first = new QuadraticBezierCurve3(a, turn, b)
  const curve = ids.length === 2 ? first : new CatmullRomCurve3([a, first.getPoint(0.5), ...ends.slice(1)])
  const spans = ids.length === 2 ? 1 : ids.length
  const points = Array.from({ length: spans * STEPS + 1 }, (_, i) => curve.getPoint(i / (spans * STEPS)).toArray() as Vec3)
  limbs.push({ ids, carries, points })
  ids.slice(1).forEach((id, i) => {
    const start = i === 0 ? 0 : i + (spans - ids.length + 1)
    const end = i + 1 + (spans - ids.length + 1)
    along.set(`${ids[i]}>${id}`, points.slice(start * STEPS, end * STEPS + 1))
  })
})

const make = (from: string, to: string, dotted: boolean, note?: string): SkyLink => {
  const a = new Vector3(...positions[from])
  const b = new Vector3(...positions[to])
  const reach = a.distanceTo(b)
  const carries = carried.get(`${from}>${to}`) ?? 0
  const branch = along.get(`${from}>${to}`)
  const curve = branch
    ? new CatmullRomCurve3(branch.map(p => new Vector3(...p)))
    : new QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).setZ((a.z + b.z) / 2 - 0.6), b)
  const steps = dotted ? Math.max(6, Math.round(reach * 2.4)) : 20
  const at = (k: number) => curve.getPoint(k).toArray() as Vec3
  return {
    from, to, dotted, note, carries, tier: carries ? 0 : Math.max(tiers[from], tiers[to]), mark: at(Math.max(0.5, 1 - 1.5 / reach)),
    points: Array.from({ length: steps + 1 }, (_, i) => at(i / steps)),
  }
}

export const links: SkyLink[] = people.flatMap(p => [
  ...p.parents.map(l => make(l.id, p.id, l.certainty === 'dotted', l.note)),
  // Brothers name each other, so draw that line once.
  ...p.kin.filter(k => !(k.id < p.id && people.find(o => o.id === k.id)!.kin.some(o => o.id === p.id)))
    .map(k => make(k.id, p.id, true, k.note)),
])
