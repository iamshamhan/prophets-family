import { people, personById } from '@/data/people'
import type { Person } from '@/data/schema'

/** What each step of zoom shows. Each one keeps everything from the step before. */
export const LEVELS = ['The 25 prophets', 'Close family', 'Everyone', 'Up close'] as const

const isProphet = (id: string) => personById.get(id)?.kind === 'prophet'
const parentsOf = (p: Person) => p.parents.filter(l => l.role !== 'ancestor').map(l => l.id)

/** The step at which a person appears: 0 for prophets, 1 for their parents, wives and children, 2 for everyone else. */
function tierOf(p: Person): 0 | 1 | 2 {
  if (p.kind === 'prophet') return 0
  const close = p.spouses.some(isProphet) || parentsOf(p).some(isProphet)
    // A parent of a prophet, or of a prophet's child.
    || people.some(c => parentsOf(c).includes(p.id) && (isProphet(c.id) || parentsOf(c).some(isProphet)))
  return close ? 1 : 2
}

export const tiers: Record<string, 0 | 1 | 2> = Object.fromEntries(people.map(p => [p.id, tierOf(p)]))

export const levelOf = (zoom: number) => Math.min(LEVELS.length - 1, Math.max(0, Math.round(zoom)))
