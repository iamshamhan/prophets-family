import Link from 'next/link'
import { people } from '@/data/people'
import type { Person } from '@/data/schema'
import { fullName, nameOf } from '@/lib/words'


function Links({ p }: { p: Person }) {
  const father = p.parents.find(l => l.role === 'father')
  const mother = p.parents.find(l => l.role === 'mother')
  const ancestor = p.parents.find(l => l.role === 'ancestor')
  return (
    <>
      {(father || mother) && (
        <p>Child of {[father, mother].filter(l => !!l).map(l => nameOf(l.id)).join(' and ')}. <em>Certain.</em></p>
      )}
      {ancestor && <p>Descendant of {nameOf(ancestor.id)}. <em>Not every name is certain.</em> {ancestor.note}</p>}
      {p.kin.map(k => <p key={k.id}>{k.label[0].toUpperCase() + k.label.slice(1)} of {nameOf(k.id)}. {k.note}</p>)}
      {p.placeNote && <p>{p.placeNote}</p>}
      {p.spouses.length > 0 && p.id !== 'muhammad' && <p>Married to {p.spouses.map(nameOf).join(' and ')}.</p>}
    </>
  )
}

const groups = [
  { title: 'The 25 prophets named in the Quran', kind: 'prophet' },
  { title: 'Forefathers of Muhammad ﷺ, from Adnan to Abdullah', kind: 'forefather' },
  { title: 'Close family', kind: 'family' },
] as const

export function FamilyList() {
  return (
    <main className="list">
      {groups.map(g => (
        <section key={g.kind} aria-labelledby={`g-${g.kind}`}>
          <h2 id={`g-${g.kind}`}>{g.title}</h2>
          <ol>
            {people.filter(p => p.kind === g.kind).map(p => (
              <li key={p.id}>
                <h3><Link href={`/p/${p.id}/`}>{fullName(p)}</Link> <span lang="ar" dir="rtl">{p.arabic}</span></h3>
                <p>{p.short}</p>
                <Links p={p} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </main>
  )
}
