'use client'
import { Line } from '@react-three/drei'
import { useMemo } from 'react'
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { useSky } from '@/state/sky'
import { dotTexture } from './dot'
import { links } from './links'
import { GOLD, LINE } from './theme'

const geometryOf = (coords: number[]) => new BufferGeometry().setAttribute('position', new Float32BufferAttribute(coords, 3))

export function Lines() {
  const litPath = useSky(s => s.litPath)
  const { solid, dots } = useMemo(() => ({
    solid: geometryOf(links.filter(l => !l.dotted).flatMap(l => l.points.slice(1).flatMap((p, i) => [...l.points[i], ...p]))),
    dots: geometryOf(links.filter(l => l.dotted).flatMap(l => l.points.slice(1, -1).flat())),
  }), [])

  const lit = links.filter(l => {
    const i = litPath.indexOf(l.to)
    return i >= 0 && litPath[i + 1] === l.from
  })
  const litDots = useMemo(() => geometryOf(lit.filter(l => l.dotted).flatMap(l => l.points.slice(1, -1).flat())), [litPath]) // eslint-disable-line

  return (
    <>
      <lineSegments geometry={solid} frustumCulled={false}>
        <lineBasicMaterial color={LINE} transparent opacity={0.75} depthWrite={false} />
      </lineSegments>
      <points geometry={dots} frustumCulled={false}>
        <pointsMaterial map={dotTexture()} color={LINE} size={0.15} transparent opacity={0.8} depthWrite={false} />
      </points>
      {lit.filter(l => !l.dotted).map(l => (
        <Line key={l.from + l.to} points={l.points} color={GOLD} lineWidth={2.5} transparent depthWrite={false} />
      ))}
      <points geometry={litDots} frustumCulled={false}>
        <pointsMaterial map={dotTexture()} color={GOLD} size={0.28} transparent depthWrite={false} />
      </points>
    </>
  )
}
