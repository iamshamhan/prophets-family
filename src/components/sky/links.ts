import { QuadraticBezierCurve3, Vector3 } from 'three'
import { people } from '@/data/people'
import { positions, type Vec3 } from '@/lib/layout'

export type SkyLink = {
  from: string
  to: string
  dotted: boolean
  note?: string
  points: Vec3[]
  /** Where the "why is this dotted?" button sits. */
  mark: Vec3
}

const bend = (from: string, to: string) => {
  const a = new Vector3(...positions[from])
  const b = new Vector3(...positions[to])
  const reach = a.distanceTo(b)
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
  const at = (k: number) => curve.getPoint(k).toArray() as Vec3
  return {
    from, to, dotted, note, mark: at(Math.max(0.5, 1 - 3.4 / reach)),
    points: Array.from({ length: steps + 1 }, (_, i) => at(i / steps)),
  }
}

export const links: SkyLink[] = people.flatMap(p => [
  ...p.parents.map(l => make(l.id, p.id, l.certainty === 'dotted', l.note)),
  // Brothers name each other, so draw that line once.
  ...p.kin.filter(k => !(k.id < p.id && people.find(o => o.id === k.id)!.kin.some(o => o.id === p.id)))
    .map(k => make(k.id, p.id, true, k.note)),
])
