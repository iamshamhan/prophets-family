import { people, personById } from '@/data/people'

const prophets = people.filter(p => p.kind === 'prophet')

/** From this person back to Adam, or null when no line is established. */
export function pathToAdam(id: string): string[] | null {
  const path: string[] = []
  let current = personById.get(id)
  while (current) {
    path.push(current.id)
    if (current.id === 'adam') return path
    const up = current.parents.find(l => l.role !== 'mother') ?? current.parents[0]
    current = up && personById.get(up.id)
  }
  return null
}

export function childrenOf(id: string): string[] {
  return people.filter(p => p.parents.some(l => l.id === id && l.role !== 'ancestor')).map(p => p.id)
}

export function neighbours(id: string): { previous?: string; next?: string } {
  const i = prophets.findIndex(p => p.id === id)
  if (i < 0) return {}
  return {
    ...(i > 0 && { previous: prophets[i - 1].id }),
    ...(i < prophets.length - 1 && { next: prophets[i + 1].id }),
  }
}
