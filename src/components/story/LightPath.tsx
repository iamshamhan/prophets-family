'use client'
import { useRouter } from 'next/navigation'
import { useSky } from '@/state/sky'

export function LightPath({ id }: { id: string }) {
  const lit = useSky(s => s.litPath[0] === id)
  const router = useRouter()
  const listMode = useSky(s => s.listMode)
  if (listMode) return null
  return (
    <button
      type="button" className="light" aria-pressed={lit}
      onClick={() => {
        if (lit) return useSky.getState().clearPath()
        useSky.getState().lightPath(id)
        // A phone's panel covers the sky, so step back to see the light.
        if (window.innerWidth < 900) router.push('/', { scroll: false })
      }}
    >{lit ? 'Path is lit. Turn it off' : 'Light the path to Adam (AS)'}</button>
  )
}
