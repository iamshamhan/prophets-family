'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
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
  const atStart = useSky(s => s.t < 0.012 && !s.focused)
  const strayed = useSky(s => !s.focused && (s.zoom > 0.02 || Math.abs(s.look.yaw) + Math.abs(s.look.pitch) > 0.05))
  const lit = useSky(s => s.litPath[0])
  const { zoomBy, backToPath, clearPath } = useSky.getState()
  return (
    <>
      <header className="top">
        <Link href="/" className="brand" scroll={false}>Family of the Prophets</Link>
        <SearchBox />
        <Link href="/list/" className="quiet">List view</Link>
      </header>
      <TimeRail />
      {home && <div className={`intro${atStart ? '' : ' gone'}`} inert={!atStart}>
        <h1>From Adam <small>(AS)</small> to Muhammad <small>ﷺ</small></h1>
        <p className="by-mouse">Scroll to travel down through time. Choose a star to open its story.</p>
        <p className="by-touch">Swipe up to travel down through time. Tap a star to open its story.</p>
      </div>}
      <div className="tools">
        {lit && (
          <p className="chip">Path of {nameOf(lit)} <button type="button" onClick={clearPath}>Clear</button></p>
        )}
        {strayed && <button type="button" className="pill" onClick={backToPath}>Back to the path</button>}
        <div className="zoom">
          <button type="button" aria-label="Move closer" onClick={() => zoomBy(0.2)}>+</button>
          <button type="button" aria-label="Move further away" onClick={() => zoomBy(-0.2)}>−</button>
        </div>
      </div>
      <Dock />
      <LineNote />
    </>
  )
}
