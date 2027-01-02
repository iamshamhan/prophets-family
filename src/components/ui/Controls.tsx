'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { LEVELS, levelOf } from '@/lib/tiers'
import { nameOf } from '@/lib/words'
import { useSky } from '@/state/sky'
import { Dock } from './Dock'
import { SearchBox } from './SearchBox'
import { TimeRail } from './TimeRail'

function LineNote() {
  const note = useSky(s => s.lineNote)
  const close = useSky(s => s.showNote)
  useEffect(() => {
    if (!note) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close(null)
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [note, close])
  return (
    <div role="status" className="note-slot">
      {note && (
        <div className="note" data-testid="line-note">
          <p>{note}</p>
          <button type="button" onClick={() => close(null)}>Close</button>
        </div>
      )}
    </div>
  )
}

export function Controls() {
  const home = usePathname() === '/'
  const level = useSky(s => levelOf(s.zoom))
  const focused = useSky(s => !!s.focused)
  const whole = level === 0 && !focused
  const lit = useSky(s => s.litPath[0])
  const { stepZoom, wholeTree, clearPath } = useSky.getState()
  return (
    <>
      <header className="top">
        <Link href="/" className="brand" scroll={false}>Family of the Prophets</Link>
        <SearchBox />
        <Link href="/list/" className="quiet">List view</Link>
      </header>
      <TimeRail />
      {home && <div className={`intro${whole ? '' : ' gone'}`} inert={!whole}>
        <h1>From Adam <small>(AS)</small> to Muhammad <small>ﷺ</small></h1>
        <p className="by-mouse">Scroll or press + to come closer and see more people. Drag to move. Choose a name to open its story.</p>
        <p className="by-touch">Pinch or tap + to see more people</p>
      </div>}
      {whole && <ul className="key" aria-label="What the lines mean">
        <li><i className="father" />Father and child</li>
        <li><i className="mother" />Mother and child</li>
        <li><i className="wife" />Husband and wife</li>
        <li><i className="relative" />Brother or nephew</li>
        <li><i className="descent" />Distant descendant</li>
      </ul>}
      <div className="tools">
        {lit && (
          <p className="chip">Path of {nameOf(lit)} <button type="button" onClick={clearPath}>Clear</button></p>
        )}
        {!whole && !focused && <button type="button" className="pill" onClick={wholeTree}>Whole tree</button>}
        <div className="zoom">
          <button type="button" aria-label="Move closer" onClick={() => stepZoom(1)}>+</button>
          <p role="status" data-testid="level"><span>{LEVELS[level]}</span><i aria-hidden="true">{LEVELS.map((name, i) => <b key={name} data-on={i <= level || undefined} />)}</i></p>
          <button type="button" aria-label="Move further away" disabled={whole} onClick={() => stepZoom(-1)}>−</button>
        </div>
      </div>
      <Dock />
      <LineNote />
    </>
  )
}
