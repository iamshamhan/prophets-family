import { people } from '@/data/people'
import { pathToAdam } from '@/lib/graph'
import { positions, type Vec3 } from '@/lib/layout'
import { tiers } from '@/lib/tiers'

export type SkyLink = {
  from: string
  to: string
  kind: 'parent' | 'mother' | 'kin' | 'marriage'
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

/** Where the line to Ayyub, Al-Yasa and Yunus runs down the left side. */
const LEFT_RAIL = -16.4
/** How far above a child the line turns towards it. */
const DROP = 1.8

/** Straight lines and right angles, as in a printed family chart. Each child has a line down to it. */
function route(from: string, to: string, mother: boolean): Vec3[] {
  const [ax, ay] = positions[from]
  const [bx, by] = positions[to]
  if (ax === bx || ay === by) return [[ax, ay, 0], [bx, by, 0]]
  // People one above the other are not in line with each other, so each is reached from the side.
  if (from === 'yaqub') return [[ax, ay, 0], [ax, by, 0], [bx, by, 0]]
  if (from === 'ibrahim' && bx < 0) {
    const first = positions.ismail[1] + DROP
    return [[ax, ay, 0], [ax, first, 0], [LEFT_RAIL, first, 0], [LEFT_RAIL, by, 0], [bx, by, 0]]
  }
  // A mother's line joins a little lower than the father's, so both can be followed.
  const bar = by + DROP - (mother ? 0.5 : 0)
  return [[ax, ay, 0], [ax, bar, 0], [bx, bar, 0], [bx, by, 0]]
}

/** A marriage is a line from side to side. */
const beside = (from: string, to: string): Vec3[] => {
  const [ax, ay] = positions[from]
  const [bx, by] = positions[to]
  const turn = -4.9
  return ay === by ? [[ax, ay, 0], [bx, by, 0]] : [[ax, ay, 0], [turn, ay, 0], [turn, by, 0], [bx, by, 0]]
}

/** From under one card to under the other, clear of the line between them. */
const below = (from: string, to: string): Vec3[] => {
  const [ax, ay] = positions[from]
  const [bx, by] = positions[to]
  return [[ax, ay, 0], [ax, ay - 1.75, 0], [bx, by - 1.75, 0], [bx, by, 0]]
}

const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** Points along a route for dots, on a shared grid, so lines that run together show as one. */
function spaced(corners: Vec3[]): Vec3[] {
  const out: Vec3[] = [corners[0]]
  corners.slice(1).forEach((b, i) => {
    const a = corners[i]
    const axis = a[1] === b[1] ? 0 : 1
    const gap = axis ? 0.42 : 0.3
    const way = Math.sign(b[axis] - a[axis])
    for (let n = Math.ceil((a[axis] * way) / gap + 0.01); n * gap < b[axis] * way; n++) {
      out.push(axis ? [a[0], n * gap * way, 0] : [n * gap * way, a[1], 0])
    }
  })
  return [...out, corners[corners.length - 1]]
}

const make = (from: string, to: string, kind: SkyLink['kind'], dotted: boolean, note?: string): SkyLink => {
  const carries = kind === 'marriage' ? 0 : carried.get(`${from}>${to}`) ?? 0
  const corners = kind === 'marriage' ? beside(from, to) : kind === 'kin' && carried.has(`yaqub>${to}`) ? below(from, to) : route(from, to, kind === 'mother')
  // Brothers are already joined through their line of descent, so this can wait for a closer look.
  const between = kind === 'kin' && carried.has(`yaqub>${to}`) ? 1 : 0
  const end = corners[corners.length - 1]
  const before = corners[corners.length - 2]
  // On the last long stretch of the line, clear of the name card.
  const [p, q] = far(before, end) > 1.5 ? [before, end] : [corners[Math.max(0, corners.length - 3)], before]
  const k = p[1] === q[1] && p === before ? 0.3 : far(before, end) > 1.5 ? 0.62 : 0.5
  return {
    from, to, kind, dotted, note, carries, tier: carries ? 0 : Math.max(between, tiers[from], tiers[to]),
    mark: [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, 0],
    points: dotted ? spaced(corners) : corners,
  }
}

// Each marriage once, from the husband: every wife here is listed as close family.
const marriages = people.filter(p => p.kind !== 'family').flatMap(p => p.spouses.map(id => [p.id, id]))

export const links: SkyLink[] = [
  ...people.flatMap(p => [
    ...p.parents.map(l => make(l.id, p.id, l.role === 'mother' && p.parents.length > 1 ? 'mother' : 'parent', l.certainty === 'dotted', l.note)),
    // Brothers name each other, so draw that line once.
    ...p.kin.filter(k => !(k.id < p.id && people.find(o => o.id === k.id)!.kin.some(o => o.id === p.id)))
      .map(k => make(k.id, p.id, 'kin', true, k.note)),
  ]),
  ...marriages.map(([a, b]) => make(a, b, 'marriage', false)),
]
