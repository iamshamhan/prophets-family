'use client'
import Link from 'next/link'
import { people } from '@/data/people'
import { tFor } from '@/lib/layout'
import { fullName } from '@/lib/words'
import { useSky } from '@/state/sky'

const stops = people.filter(p => p.kind === 'prophet').map(p => ({ p, t: tFor(p.id) }))

/** Index of the prophet nearest to the view. */
export const nearestStop = (t: number) =>
  stops.reduce((best, stop, i) => (Math.abs(stop.t - t) < Math.abs(stops[best].t - t) ? i : best), 0)

const Arrow = ({ up }: { up?: boolean }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
    <path d={up ? 'M5 15l7-7 7 7' : 'M5 9l7 7 7-7'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** On phones this takes the place of the rail: step between prophets with a thumb. */
export function Dock() {
  const i = useSky(s => nearestStop(s.t))
  const moveTo = useSky(s => s.moveTo)
  const { p } = stops[i]
  const before = stops[i - 1]?.p
  const after = stops[i + 1]?.p
  return (
    <nav className="dock" aria-label="Move between prophets">
      <button type="button" disabled={!before} onClick={() => moveTo(before.id)} aria-label={before ? `Previous: ${fullName(before)}` : 'Previous'}><Arrow up /></button>
      <Link href={`/p/${p.id}/`} scroll={false} prefetch={false}>
        <strong>{fullName(p)}</strong>
        <small>{i + 1} of {stops.length}. Open story</small>
      </Link>
      <button type="button" disabled={!after} onClick={() => moveTo(after.id)} aria-label={after ? `Next: ${fullName(after)}` : 'Next'}><Arrow /></button>
    </nav>
  )
}
