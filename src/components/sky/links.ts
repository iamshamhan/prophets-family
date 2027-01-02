import { people, personById } from '@/data/people'
import { pathToAdam } from '@/lib/graph'
import { HEIGHT, positions, type Vec3 } from '@/lib/layout'
import { tiers } from '@/lib/tiers'

/** What a line means. Each kind is drawn in its own way; see Lines.tsx. */
export type Kind = 'father' | 'mother' | 'descent' | 'wife' | 'relative'

/** Words on a line. They stand beside a line that runs down, and above or below one that runs across. */
export type Word = { text: string; at: Vec3; side: 'left' | 'right' | 'above' | 'below'; from: number; to: number }

export type SkyLink = {
  from: string
  to: string
  kind: Kind
  note?: string
  /** The corners of the line. */
  points: Vec3[]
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
const HOUSE_RAIL = 9
/** How far above a child the line turns towards it. */
const DROP = 1.8
const childRow = positions.qasim[1]

/** Above a child, how high the father's line turns. All the children of Muhammad ﷺ hang from one line. */
const barOf = (from: string, to: string) => (from === 'muhammad' || positions[to][1] < childRow ? childRow : positions[to][1]) + DROP

/** Straight lines and right angles, as in a printed family chart. Each child has a line down to it. */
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

/** Which side of the father's line a mother's line comes down, so that both can be followed. */
const motherSide = (mother: string, child: string) => (positions[mother][0] > positions[child][0] ? 1 : -1)

function motherRoute(from: string, to: string): Vec3[] {
  const [ax, ay] = positions[from]
  const [bx, by] = positions[to]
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
  return [[ax, ay, 0], [ax, ay + 1, 0], [bx, by + 1, 0], [bx, by, 0]]
}

/** The stretches these lines cover, each drawn once even where several run together. */
export function stretches(some: SkyLink[]): [Vec3, Vec3][] {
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

const mid = (a: Vec3, b: Vec3): Vec3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]

/** The word for who `to` is, near the end of the line: beside it, or over it when it comes in from the side. */
function wordFor(text: string, corners: Vec3[], from: number, left = false): Word {
  const [a, b] = corners.slice(-2)
  return a[1] === b[1] ? { text, at: mid(a, b), side: 'above', from, to: 3 } : { text, at: b, side: left ? 'left' : 'right', from, to: 3 }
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
  if (kind === 'wife') word = wordFor('Wife', corners, seen)
  else if (brothers) word = { text: 'Brothers', at: [2.3, corners[1][1], 0], side: 'above', from: seen, to: 3 }
  else if (kind === 'relative') word = { text: 'Nephew', at: mid(corners[0], corners[1]), side: 'above', from: seen, to: 3 }
  // Lines that share one long branch share one word when seen from far away; see `branchWords`.
  else if (kind === 'descent') word = wordFor('Descendant', corners, from === 'yaqub' || from === 'ibrahim' ? Math.max(1, seen) : seen, to === 'adnan')
  else if (kind === 'mother' && parents.length > 1) {
    const way = Math.sign(positions[to][0] - positions[from][0])
    // Once for each mother, on the way to her first child.
    const firstChild = people.find(p => p.parents.some(l => l.id === from))!.id === to
    if (firstChild && way) word = { text: 'Mother', at: [corners[1][0] + way * 1.6, corners[1][1], 0], side: 'below', from: seen, to: 3 }
  } else {
    const mother = parents.find(l => l.role === 'mother' && parents.length > 1)
    word = wordFor(DAUGHTERS.has(to) ? 'Daughter' : 'Son', corners, seen, !!mother && motherSide(mother.id, to) > 0)
  }
  return { from, to, kind, note, carries, tier, word, points: corners }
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
