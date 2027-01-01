'use client'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { visit } from '@/lib/visit'
import { FamilyList } from '../ui/FamilyList'
import { Controls } from '../ui/Controls'

const Sky = dynamic(() => import('./Sky'), { ssr: false })

const canDraw = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}

/** Shows the 3D sky, or the plain list when this device can't draw it. */
export function SkyGate() {
  const path = usePathname()
  const [state, setState] = useState<'checking' | 'sky' | 'unsupported' | 'lost'>('checking')
  useEffect(() => {
    setState(canDraw() ? 'sky' : 'unsupported')
    setTimeout(() => { visit.started = true }, 0)
  }, [])

  if (path.startsWith('/list')) return null
  if (state === 'sky') return <><Sky onLost={() => setState('lost')} /><Controls /></>
  if (state === 'checking') return null
  if (path !== '/') return null
  return (
    <div className="page">
      <p className="notice" role="status">
        {state === 'lost' ? 'The 3D view stopped, so here is the list.' : 'This device can’t show the 3D sky, so here is the list.'}
      </p>
      <FamilyList />
    </div>
  )
}
