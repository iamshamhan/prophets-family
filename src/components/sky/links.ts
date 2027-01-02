import { CubicBezierCurve3, QuadraticBezierCurve3, Vector3 } from 'three'
import { people } from '@/data/people'
import { childrenOf, pathToAdam } from '@/lib/graph'
import { positions, type Vec3 } from '@/lib/layout'
import { tiers } from '@/lib/tiers'
import { wholePositions } from '@/lib/whole'

export type SkyLink = {
  from: string
  to: string
  dotted: boolean
  note?: string
  points: Vec3[]
  /** The same points when the sky is seen whole. */
  whole: Vec3[]
  /** The step of zoom at which this line appears. */
  tier: number
  /** Where the "why is this dotted?" button sits. */
  mark: Vec3
}

// Every step on the way from a prophet back to Adam (AS). These lines show even before the people along them do.
const lineage = new Set(people.filter(p => p.kind === 'prophet').flatMap(p => {
  const path = pathToAdam(p.id) ?? []
  return path.slice(1).map((from, i) => `${from}>${path[i]}`)
}))

const prophets = new Set(people.filter(p => p.kind === 'prophet').map(p => p.id))

/** In the whole sky a line reaches out first and then falls, so lines from one person spread like a fan. */
const fan = (from: string, to: string) => {
  const a = new Vector3(...wholePositions[from])
  const b = new Vector3(...wholePositions[to])
  // People who are not shown yet are joined straight, so a long line through them runs smoothly.
  const [side, down] = prophets.has(from) && from !== 'ismail' ? [0.62, 0.42] : [0.5, 0.5]
  return new QuadraticBezierCurve3(a, new Vector3(a.x + (b.x - a.x) * side, a.y + (b.y - a.y) * down, 0), b)
}

const bend = (from: string, to: string) => {
  const a = new Vector3(...positions[from])
  const b = new Vector3(...positions[to])
  const reach = a.distanceTo(b)
  const wives = people.filter(p => p.spouses.includes(from) && positions[p.id][1] < a.y && positions[p.id][1] > b.y)
  if (wives.length && childrenOf(from).includes(to)) {
    // Down between his wives first, then out to each child, so that no line runs through a name.
    const turn = new Vector3(a.x, Math.min(b.y + 2.8, ...wives.map(w => positions[w.id][1] - 3.2)), b.z)
    return { curve: new CubicBezierCurve3(a, turn, turn, b), reach }
  }
  const mid = a.clone().lerp(b, 0.5)
  // Long lines swing outwards, so they don't run through the stars between them.
  const out = Math.min(reach * 0.13, 7)
  mid.x += Math.sign(a.x + b.x || 1) * out
  mid.z -= out * 0.8
  return { curve: new QuadraticBezierCurve3(a, mid, b), reach }
}

const make = (from: string, to: string, dotted: boolean, note?: string): SkyLink => {
  const { curve, reach } = bend(from, to)
  const steps = dotted ? Math.max(6, Math.round(reach * 1.9)) : 24
  const small = fan(from, to)
  const joins = lineage.has(`${from}>${to}`) || (tiers[from] === 0 && tiers[to] === 0)
  const at = (k: number) => curve.getPoint(k).toArray() as Vec3
  return {
    from, to, dotted, note, mark: at(Math.max(0.5, 1 - 3.4 / reach)),
    points: Array.from({ length: steps + 1 }, (_, i) => at(i / steps)),
    whole: Array.from({ length: steps + 1 }, (_, i) => small.getPoint(i / steps).toArray() as Vec3),
    tier: joins ? 0 : Math.max(tiers[from], tiers[to]),
  }
}

export const links: SkyLink[] = people.flatMap(p => [
  ...p.parents.map(l => make(l.id, p.id, l.certainty === 'dotted', l.note)),
  // Brothers name each other, so draw that line once.
  ...p.kin.filter(k => !(k.id < p.id && people.find(o => o.id === k.id)!.kin.some(o => o.id === p.id)))
    .map(k => make(k.id, p.id, true, k.note)),
])
