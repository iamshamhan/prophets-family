import { people } from '@/data/people'
import type { Person } from '@/data/schema'

// NFKD splits letters from their marks, so Nūḥ -> Nuh, نُوح -> نوح and إ -> ا.
// Honorifics go first, because NFKD would spell ﷺ out in full.
const normalise = (s: string) =>
  s.replace(/ﷺ|\((as|ra|saw|pbuh)\)/gi, '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’‘ʿʾ`-]/g, '').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ').trim().replace(/^(the )?(prophet|nabi|hazrat) (?=\S)/, '')

const RANK = { prophet: 0, family: 1, forefather: 2 }
const index = people.map(person => ({
  person,
  names: [person.name, person.arabic, ...person.aliases].map(normalise),
}))

export function searchPeople(query: string): Person[] {
  const q = normalise(query)
  if (!q) return []
  return index
    .map(({ person, names }) => ({
      person,
      score: names.some(n => n === q) ? 0 : names.some(n => n.startsWith(q)) ? 1 : names.some(n => n.includes(q)) ? 2 : 3,
    }))
    .filter(r => r.score < 3)
    .sort((a, b) => a.score - b.score || RANK[a.person.kind] - RANK[b.person.kind] || a.person.order - b.person.order)
    .slice(0, 8)
    .map(r => r.person)
}
