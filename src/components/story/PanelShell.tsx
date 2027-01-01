'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { visit } from '@/lib/visit'
import { useSky } from '@/state/sky'

export function PanelShell({ id, children }: { id: string; children: React.ReactNode }) {
  const router = useRouter()
  const panel = useRef<HTMLElement>(null)
  const back = useSky(s => s.listMode) ? '/list/' : '/'

  useEffect(() => {
    // On a fresh page load leave focus alone; after choosing a star, move it here.
    if (visit.started) panel.current?.focus({ preventScroll: true })
    return () => {
      // Once the camera is back, return to the star, unless the visitor has moved on.
      setTimeout(() => {
        if (location.pathname !== '/' || document.activeElement !== document.body) return
        document.querySelector<HTMLElement>(`[data-star="${id}"]`)?.focus({ preventScroll: true })
      }, 900)
    }
  }, [id])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !(e.target as HTMLElement).closest('input')) router.push(back, { scroll: false })
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [router, back])

  return (
    <main>
      <article className="panel" id="story" ref={panel} tabIndex={-1} aria-labelledby="who">
        <div className="bar"><Link href={back} className="close" scroll={back !== '/'}>Close</Link></div>
        {children}
      </article>
    </main>
  )
}
