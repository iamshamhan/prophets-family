'use client'
import Link from 'next/link'
import { people } from '@/data/people'
import { tFor } from '@/lib/layout'
import { fullName } from '@/lib/words'
import { useSky } from '@/state/sky'

const stops = people.filter(p => p.kind === 'prophet').map(p => ({ p, t: tFor(p.id) }))

/** One mark for each prophet, from Adam at the top to Muhammad ﷺ at the end. */
export function TimeRail() {
  const current = useSky(s => {
    if (s.focused) return s.focused
    let best = stops[0]
    for (const stop of stops) if (Math.abs(stop.t - s.t) < Math.abs(best.t - s.t)) best = stop
    return best.p.id
  })
  return (
    <nav className="rail" aria-label="Prophets in order">
      <ol>
        {stops.map(({ p }) => (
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
