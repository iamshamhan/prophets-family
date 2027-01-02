'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { personById } from '@/data/people'
import { nearestStop, stops } from '@/lib/layout'
import { fullName } from '@/lib/words'
import { useSky } from '@/state/sky'
import { Opening } from './Opening'

const personAt = (i: number) => (stops[i] ? personById.get(stops[i].id)! : undefined)

const Arrow = ({ up }: { up?: boolean }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
    <path d={up ? 'M5 15l7-7 7 7' : 'M5 9l7 7 7-7'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** On phones this takes the place of the rail: step between prophets with a thumb. */
export function Dock() {
  const i = useSky(s => nearestStop(s.t))
  const moveTo = useSky(s => s.moveTo)
  const router = useRouter()
  const p = personAt(i)!
  const before = personAt(i - 1)
  const after = personAt(i + 1)

  // Fetch the story of whoever the visitor stops at, so it opens at once.
  useEffect(() => {
    const wait = setTimeout(() => router.prefetch(`/p/${p.id}/`), 500)
    return () => clearTimeout(wait)
  }, [router, p.id])

  return (
    <nav className="dock" aria-label="Move between prophets">
      <button type="button" disabled={!before} onClick={() => moveTo(before!.id)} aria-label={before ? `Previous: ${fullName(before)}` : 'Previous'}><Arrow up /></button>
      <Link href={`/p/${p.id}/`} scroll={false} prefetch={false}>
        <strong>{fullName(p)}</strong>
        <small>{i + 1} of {stops.length}. <span>Open story</span></small>
        <Opening />
      </Link>
      <button type="button" disabled={!after} onClick={() => moveTo(after!.id)} aria-label={after ? `Next: ${fullName(after)}` : 'Next'}><Arrow /></button>
    </nav>
  )
}
