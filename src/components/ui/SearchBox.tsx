'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { searchPeople } from '@/lib/search'
import { fullName } from '@/lib/words'

const KIND = { prophet: 'Prophet', forefather: 'Forefather', family: 'Family' }

export function SearchBox() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLFormElement>(null)
  const router = useRouter()
  const results = searchPeople(query)

  useEffect(() => {
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [])

  const done = () => { setQuery(''); setOpen(false) }

  return (
    <form
      ref={box} className={`search${open ? ' open' : ''}`} role="search"
      onSubmit={e => {
        e.preventDefault()
        if (!results[0]) return
        router.push(`/p/${results[0].id}/`, { scroll: false })
        done()
        ;(document.activeElement as HTMLElement)?.blur()
      }}
      onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); done() } }}
    >
      <input
        type="search" value={query} placeholder="Find a name" aria-label="Find a name" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go"
        onChange={e => { setQuery(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)}
      />
      {open && query.trim() && (
        <div className="results">
          {results.length ? (
            <ul>
              {results.map(p => (
                <li key={p.id}>
                  <Link href={`/p/${p.id}/`} scroll={false} prefetch={false} onClick={done}>
                    <span>{fullName(p)}</span>
                    <span lang="ar" dir="rtl">{p.arabic}</span>
                    <small>{KIND[p.kind]}</small>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p role="status">No one here by that name. Try another spelling.</p>}
        </div>
      )}
      {open && <button type="button" className="search-close" aria-label="Close search" onClick={done}>×</button>}
    </form>
  )
}
