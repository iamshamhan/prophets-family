'use client'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { visit } from '@/lib/visit'
import { useSky } from '@/state/sky'
import { Controls } from '../ui/Controls'
import { FamilyList } from '../ui/FamilyList'

const Sky = dynamic(() => import('./Sky'), { ssr: false, loading: Loading })

function Loading() {
  return <p className="loading"><i className="opening" aria-hidden="true" />Lighting the stars</p>
}

const canDraw = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}

const NARROW = '(max-width: 899px)'
const onNarrow = (changed: () => void) => {
  const m = matchMedia(NARROW)
  m.addEventListener('change', changed)
  return () => m.removeEventListener('change', changed)
}

/** Shows the 3D sky, or the plain list when this device can't draw it. */
export function SkyGate() {
  const path = usePathname()
  const home = path === '/'
  const list = path.startsWith('/list')
  const story = path.startsWith('/p/')
  const listMode = useSky(s => s.listMode)
  const narrow = useSyncExternalStore(onNarrow, () => matchMedia(NARROW).matches, () => false)
  const [state, setState] = useState<'checking' | 'sky' | 'unsupported' | 'lost'>('checking')

  // Opened straight to a story on a phone, let the story settle before loading the sky behind it.
  const [wait, setWait] = useState(true)
  useEffect(() => {
    if (!wait) return
    if (!(story && narrow)) return setWait(false)
    const id = setTimeout(() => setWait(false), 1500)
    return () => clearTimeout(id)
  }, [wait, story, narrow])

  // Phones often drop the graphics of a page in the background. Come back quietly.
  const shownAt = useRef(0)
  useEffect(() => {
    const seen = () => { if (!document.hidden) shownAt.current = Date.now() }
    document.addEventListener('visibilitychange', seen)
    return () => document.removeEventListener('visibilitychange', seen)
  }, [])
  const [round, setRound] = useState(0)
  const lost = () => {
    if (document.hidden || Date.now() - shownAt.current < 3000) setRound(n => n + 1)
    else setState('lost')
  }

  useEffect(() => {
    setState(canDraw() ? 'sky' : 'unsupported')
    setTimeout(() => { visit.started = true }, 0)
  }, [])
  useEffect(() => {
    if (list) useSky.setState({ listMode: true })
    else if (home) useSky.setState({ listMode: false })
  }, [list, home])

  const skip = story && <a className="skip" href="#story">Skip to story</a>

  if (list || (listMode && !home)) return skip || null
  if (state === 'checking' || state === 'sky') {
    return (
      <>
        {skip}
        {/* A phone's story covers the sky, so nothing behind it should take focus. */}
        <div className="sky-slot" inert={story && narrow}>
          {state === 'sky' && !wait ? <Sky key={round} onLost={lost} covered={story && narrow} /> : home && <Loading />}
          {/* The header and title are in the page itself, so they show before any script runs. */}
          {(home || state === 'sky') && <Controls />}
        </div>
      </>
    )
  }
  return (
    <>
      {skip}
      <div className="page">
        <div className="notice">
          <p role="status">
            {state === 'lost' ? 'The 3D view stopped' : 'This device can’t show the 3D sky'}{home ? ', so here is the list.' : '.'}
          </p>
          {state === 'lost' && <button type="button" onClick={() => setState('sky')}>Try the 3D sky again</button>}
          {!home && <Link href="/list/">See everyone in the list</Link>}
        </div>
        {home && <FamilyList />}
      </div>
    </>
  )
}
