'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

let opened = 0

export function PanelShell({ id, children }: { id: string; children: React.ReactNode }) {
  const router = useRouter()
  const panel = useRef<HTMLElement>(null)

  useEffect(() => {
    // On a fresh page load leave focus alone; after choosing a star, move it here.
    if (opened++ > 0 || document.activeElement !== document.body) panel.current?.focus({ preventScroll: true })
    return () => {
      // Once the panel has closed, go back to the star it came from.
      setTimeout(() => {
        if (location.pathname === '/') document.querySelector<HTMLElement>(`[data-star="${id}"]`)?.focus({ preventScroll: true })
      }, 900)
    }
  }, [id])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !(e.target as HTMLElement).closest('input')) router.push('/', { scroll: false })
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [router])

  return (
    <article className="panel" ref={panel} tabIndex={-1} aria-labelledby="who">
      <Link href="/" className="close" scroll={false}>Close</Link>
      {children}
    </article>
  )
}
