import { people, personById } from '@/data/people'
import { pathToAdam } from '@/lib/graph'
import { HEIGHT, positions, type Vec3 } from '@/lib/layout'
import { tiers } from '@/lib/tiers'

/** What a line means. Each kind is drawn in its own way; see Lines.tsx. */
export type Kind = 'father' | 'mother' | 'descent' | 'wife' | 'relative'

/** Words on a line. They stand beside a line that runs down, and above or below one that runs across. */
export type Word = { text: string; at: Vec3; side: 'left' | 'right' | 'above' | 'below'; from: number; to: number }

type Bend = [across: number, down: number]

export type SkyLink = {
  from: string
  to: string
  kind: Kind
  note?: string
  /** The corners of the line. It is drawn as a curve round each of them; see `trace`. */
  points: Vec3[]
  /** How far from each corner its curve begins, across and down, where the usual bend does not suit. */
  bends?: Bend[]
  word?: Word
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

const DAUGHTERS = new Set(['maryam', 'zaynab-bint-muhammad', 'ruqayyah', 'umm-kulthum', 'fatimah'])

/** Where the line to Ayyub, Al-Yasa and Yunus runs down the left side. */
const LEFT_RAIL = -16.4
/** Where the line to the children of Muhammad ﷺ runs down, outside his wives. */
const HOUSE_RAIL = -9
/** How far above a child the line turns towards it. */
const DROP = 1.8
const childRow = positions.qasim[1]

/** Above a child, how high the father's line turns. All the children of Muhammad ﷺ hang from one line. */
const barOf = (from: string, to: string) => (from === 'muhammad' || positions[to][1] < childRow ? childRow : positions[to][1]) + DROP

/** Across and down, as in a printed family chart. Each child has a line down to it. */
function route(from: string, to: string): Vec3[] {
  const [ax, ay] = positions[from]
  const [bx, by] = positions[to]
  const bar = barOf(from, to)
  // Round the outside of his wives, so that no line runs through a name.
  if (from === 'muhammad') return [[ax, ay, 0], [HOUSE_RAIL, ay, 0], [HOUSE_RAIL, bar, 0], [bx, bar, 0], [bx, by, 0]]
  if (ax === bx || ay === by) return [[ax, ay, 0], [bx, by, 0]]
  // People one above the other are not in line with each other, so each is reached from the side.
  if (from === 'yaqub') return [[ax, ay, 0], [ax, by, 0], [bx, by, 0]]
  if (from === 'ibrahim' && bx < 0) {
    const first = barOf(from, 'ismail')
    return [[ax, ay, 0], [ax, first, 0], [LEFT_RAIL, first, 0], [LEFT_RAIL, by, 0], [bx, by, 0]]
  }
  return [[ax, ay, 0], [ax, bar, 0], [bx, bar, 0], [bx, by, 0]]
}

const shares = (mother: string) => people.filter(p => p.parents.some(l => l.id === mother)).length > 1

/** Which side of the father's line a mother's line comes down, so that both can be followed. */
const motherSide = (mother: string, child: string) => (positions[mother][0] > positions[child][0] ? 1 : -1)

function motherRoute(from: string, to: string): Vec3[] {
  const [ax, ay] = positions[from]
  const [bx, by] = positions[to]
  // To an only child, one sweep that comes in from her side.
  if (!shares(from) && ax !== bx) return [[ax, ay, 0], [ax, by, 0], [bx, by, 0]]
  const bar = barOf(from, to) - 0.5
  const x = bx + motherSide(from, to) * 0.32
  return [[ax, ay, 0], [ax, bar, 0], [x, bar, 0], [x, by, 0], [bx, by, 0]]
}

function wifeRoute(from: string, to: string): Vec3[] {
  const [ax, ay] = positions[from]
  const [bx, by] = positions[to]
  if (ay === by) return [[ax, ay, 0], [bx, by, 0]]
  return from === 'muhammad' ? [[ax, ay, 0], [ax, by + 1.5, 0], [bx, by + 1.5, 0], [bx, by, 0]] : [[ax, ay, 0], [bx, ay, 0], [bx, by, 0]]
}

/** Over the top, clear of the line of descent between them. */
function brotherRoute(from: string, to: string): Vec3[] {
  const [ax, ay] = positions[from]
  const [bx, by] = positions[to]
  return [[ax, ay, 0], [ax, ay + 1.7, 0], [bx, by + 1.7, 0], [bx, by, 0]]
}

/** The stretches these lines cover, each drawn once even where several run together. */
export function stretches(some: Pick<SkyLink, 'points'>[]): [Vec3, Vec3][] {
  const along = new Map<string, [number, number][]>()
  some.forEach(l => l.points.slice(1).forEach((b, i) => {
    const a = l.points[i]
    const axis = a[1] === b[1] ? 0 : 1
    const key = `${axis} ${a[1 - axis].toFixed(3)}`
    along.set(key, [...(along.get(key) ?? []), [Math.min(a[axis], b[axis]), Math.max(a[axis], b[axis])]])
  }))
  return [...along].flatMap(([key, spans]) => {
    const [axis, fixed] = key.split(' ').map(Number)
    const joined: [number, number][] = []
    spans.sort((a, b) => a[0] - b[0]).forEach(([lo, hi]) => {
      const last = joined[joined.length - 1]
      if (last && lo <= last[1] + 0.001) last[1] = Math.max(last[1], hi)
      else joined.push([lo, hi])
    })
    return joined.map(([lo, hi]): [Vec3, Vec3] => (axis ? [[fixed, hi, 0], [fixed, lo, 0]] : [[lo, fixed, 0], [hi, fixed, 0]]))
  })
}

const BEND: Bend = [4.4, 2.5]
const ARCH = 0.7
const CURVE = 14

/** These lines as they are drawn, in pairs of points: curves for corners, and whatever they share drawn once. */
export function trace(some: SkyLink[]): Vec3[] {
  const straight: { points: Vec3[] }[] = []
  const curves = new Map<string, Vec3[]>()
  const curve = (at: (k: number) => Vec3) => {
    const points = Array.from({ length: CURVE + 1 }, (_, i) => at(i / CURVE))
    const key = [points[0], points[CURVE]].flat().map(v => v.toFixed(3)).join()
    if (!curves.has(key)) curves.set(key, points.slice(1).flatMap((p, i) => [points[i], p]))
  }
  for (const { points, bends } of some) {
    const last = points.length - 1
    let from = points[0]
    // Straight across from one person to another: a low arch.
    if (last === 1 && from[1] === points[1][1]) {
      const [a, b] = points
      curve(k => [a[0] + (b[0] - a[0]) * k, a[1] + ARCH * 4 * k * (1 - k), 0])
      continue
    }
    for (let i = 1; i < last; i++) {
      const c = points[i]
      const next = points[i + 1]
      const bend = bends?.[i - 1] ?? BEND
      const size = (a: Vec3, b: Vec3) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])
      const cap = (a: Vec3) => (a[1] === c[1] ? bend[0] : bend[1])
      const back = Math.min(cap(from), size(from, c))
      const on = Math.min(cap(next), size(c, next) / (i + 1 === last ? 1 : 2))
      const toward = (a: Vec3, by: number): Vec3 => { const k = by / (size(a, c) || 1); return [c[0] + (a[0] - c[0]) * k, c[1] + (a[1] - c[1]) * k, 0] }
      const p = toward(from, back)
      const q = toward(next, on)
      straight.push({ points: [from, p] })
      curve(k => {
        const s = 1 - Math.sin((k * Math.PI) / 2)
        const t = 1 - Math.cos((k * Math.PI) / 2)
        return [c[0] + (p[0] - c[0]) * s + (q[0] - c[0]) * t, c[1] + (p[1] - c[1]) * s + (q[1] - c[1]) * t, 0]
      })
      from = q
    }
    straight.push({ points: [from, points[last]] })
  }
  const long = stretches(straight).filter(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.001)
  return [...long.flat(), ...[...curves.values()].flat()]
}

/** Lines that leave together bend together, so that they part cleanly. */
function bendsFor(from: string, to: string, kind: Kind): Bend[] | undefined {
  if (kind === 'wife' && from === 'muhammad') return [[1.1, 1.5], [1.1, 1.5]]
  if (kind === 'father' && from === 'muhammad') return [[4, 4], [1.25, 1.8], [2, 1.8]]
  if (kind === 'mother') return shares(from) ? [[0.9, 1.5], [1.3, 1.3], [1, 1]] : [[9, 9]]
}

const mid = (a: Vec3, b: Vec3): Vec3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]

/** The word for who `to` is, near the end of the line: beside it, or over it when it comes in from the side. */
function wordFor(text: string, corners: Vec3[], from: number, left = false): Word {
  const [a, b] = corners.slice(-2)
  return a[1] === b[1] ? { text, at: [b[0] + (a[0] - b[0]) * (corners.length === 2 ? 0.42 : 0.37), b[1] + (corners.length === 2 ? ARCH : 0.45), 0], side: 'above', from, to: 3 } : { text, at: b, side: left ? 'left' : 'right', from, to: 3 }
}

const make = (from: string, to: string, kind: Kind, note?: string): SkyLink => {
  const carries = carried.get(`${from}>${to}`) ?? 0
  const parents = personById.get(to)!.parents
  const brothers = kind === 'relative' && carried.has(`yaqub>${to}`)
  const corners = kind === 'wife' ? wifeRoute(from, to)
    : kind === 'mother' && parents.length > 1 ? motherRoute(from, to)
    : brothers ? brotherRoute(from, to) : route(from, to)
  const tier = carries ? 0 : Math.max(brothers ? 1 : 0, tiers[from], tiers[to])
  // A word waits until both people are there to read it with.
  const seen = Math.max(tier, tiers[from], tiers[to])
  let word: Word | undefined
  if (kind === 'wife') {
    word = wordFor('Wife', corners, seen)
    // Inside the bend, when the line comes in from that side.
    if (positions[to][0] < positions[from][0]) word.at = [word.at[0] + 0.55, word.at[1], 0]
  }
  else if (brothers) word = { text: 'Brothers', at: [2.3, corners[1][1], 0], side: 'above', from: seen, to: 3 }
  else if (kind === 'relative') word = { text: 'Nephew', at: [mid(corners[0], corners[1])[0], corners[0][1] + ARCH, 0], side: 'above', from: seen, to: 3 }
  // Lines that share one long branch share one word when seen from far away; see `branchWords`.
  else if (kind === 'descent') word = wordFor('Descendant', corners, from === 'yaqub' || from === 'ibrahim' ? Math.max(1, seen) : seen, to === 'adnan' || to === 'hud')
  else if (kind === 'mother' && parents.length > 1) {
    const way = Math.sign(positions[to][0] - positions[from][0])
    // Once for each mother, on the way to her first child.
    const firstChild = people.find(p => p.parents.some(l => l.id === from))!.id === to
    if (firstChild && way && !shares(from)) {
      const [[ax, ay], , [bx, by]] = corners
      word = { text: 'Mother', at: [bx + (ax - bx) * 0.74, ay + (by - ay) * 0.97, 0], side: way < 0 ? 'right' : 'left', from: seen, to: 3 }
    } else if (firstChild && way) word = { text: 'Mother', at: [corners[1][0] + way * 1.6, corners[1][1], 0], side: 'below', from: seen, to: 3 }
  } else if (kind === 'mother') word = wordFor('Mother', corners, seen)
  else if (DAUGHTERS.has(to)) {
    const mother = parents.find(l => l.role === 'mother' && parents.length > 1)
    word = wordFor('Daughter', corners, seen, !!mother && motherSide(mother.id, to) > 0)
  }
  return { from, to, kind, note, carries, tier, word, points: corners, bends: bendsFor(from, to, kind) }
}

// Each marriage once, from the husband: every wife here is listed as close family.
const marriages = people.filter(p => p.kind !== 'family').flatMap(p => p.spouses.map(id => [p.id, id]))

export const links: SkyLink[] = [
  ...people.flatMap(p => [
    ...p.parents.map(l => make(l.id, p.id, l.certainty === 'dotted' ? 'descent' : l.role === 'mother' ? 'mother' : 'father', l.note)),
    // Brothers name each other, so draw that line once.
    ...p.kin.filter(k => !(k.id < p.id && people.find(o => o.id === k.id)!.kin.some(o => o.id === p.id)))
      .map(k => make(k.id, p.id, 'relative', k.note)),
  ]),
  ...marriages.map(([a, b]) => make(a, b, 'wife')),
]

/** Seen whole, one word for everyone who hangs from the same dotted branch. */
export const branchWords: Word[] = [
  { text: 'Descendants', at: [0, positions.yusuf[1] - 0.6, 0], side: 'right', from: 0, to: 0 },
  { text: 'Descendants', at: [-8.4, barOf('ibrahim', 'ismail'), 0], side: 'above', from: 0, to: 0 },
  { text: 'Descendants', at: [12.4, HEIGHT * 0.66, 0], side: 'left', from: 0, to: 0 },
]
