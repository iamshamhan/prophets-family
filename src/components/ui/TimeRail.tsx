'use client'
import Link from 'next/link'
import { people } from '@/data/people'
import { fullName } from '@/lib/words'
import { useSky } from '@/state/sky'

const stops = people.filter(p => p.kind === 'prophet')

/** One mark for each prophet, from Adam (AS) at the top to Muhammad ﷺ at the bottom, like the chart. */
export function TimeRail() {
  const current = useSky(s => s.here)
  return (
    <nav className="rail" aria-label="Prophets in order">
      <ol>
        {stops.map(p => (
          <li key={p.id}>
            <Link
              href={`/p/${p.id}/`} scroll={false} prefetch={false} aria-label={fullName(p)}
              aria-current={current === p.id ? 'true' : undefined}
            ><span aria-hidden="true">{p.name}</span></Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
