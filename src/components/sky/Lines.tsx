'use client'
import { Line } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BufferGeometry, Float32BufferAttribute, type Group, type Material, type PointsMaterial } from 'three'
import { useSky } from '@/state/sky'
import { shown } from './CameraRig'
import { dotTexture } from './dot'
import { links, type SkyLink } from './links'
import { GOLD, LINE } from './theme'

const geometryOf = (coords: number[]) => new BufferGeometry().setAttribute('position', new Float32BufferAttribute(coords, 3))
const dotsOf = (some: SkyLink[]) => geometryOf(some.filter(l => l.dotted).flatMap(l => l.points.slice(1, -1).flat()))
const BRANCH = '#b9c4f5'

/** The lines that appear together at one step of zoom. */
function Step({ tier, bold }: { tier: number; bold: boolean }) {
  const dpr = useThree(s => s.viewport.dpr)
  const group = useRef<Group>(null)
  const { pairs, solid, dots } = useMemo(() => {
    const mine = links.filter(l => l.tier === tier)
    const pairs = mine.filter(l => !l.dotted).flatMap(l => l.points.slice(1).flatMap((p, i) => [l.points[i], p]))
    return { pairs, solid: geometryOf(pairs.flat()), dots: dotsOf(mine) }
  }, [tier])
  useFrame(() => {
    const seen = tier === 0 ? 1 : Math.min(1, Math.max(0, (shown.zoom - tier + 0.6) * 3))
    group.current!.visible = seen > 0
    group.current!.children.forEach(c => {
      const m = (c as unknown as { material: Material }).material
      m.opacity = seen * (tier === 0 ? 0.85 : 0.6)
      if ('size' in m) (m as PointsMaterial).size = (3.3 + Math.min(3, shown.zoom) * 0.7) * dpr
    })
  })
  const color = tier === 0 ? BRANCH : LINE
  return (
    <group ref={group}>
      {pairs.length > 0 && (bold ? (
        <Line segments points={pairs} color={color} lineWidth={1.4} transparent depthWrite={false} frustumCulled={false} />
      ) : (
        <lineSegments geometry={solid} frustumCulled={false}>
          <lineBasicMaterial color={color} transparent depthWrite={false} />
        </lineSegments>
      ))}
      <points geometry={dots} frustumCulled={false}>
        <pointsMaterial map={dotTexture()} color={color} sizeAttenuation={false} transparent depthWrite={false} />
      </points>
    </group>
  )
}

/** `bold` is for phones, where one-pixel lines almost vanish. */
export function Lines({ bold }: { bold: boolean }) {
  const dpr = useThree(s => s.viewport.dpr)
  const litPath = useSky(s => s.litPath)
  const lit = useMemo(() => links.filter(l => {
    const i = litPath.indexOf(l.to)
    return i >= 0 && litPath[i + 1] === l.from
  }), [litPath])
  const litDots = useMemo(() => dotsOf(lit), [lit])

  return (
    <>
      {[0, 1, 2].map(tier => <Step key={tier} tier={tier} bold={bold} />)}
      {lit.filter(l => !l.dotted).map(l => (
        <Line key={l.from + l.to} points={l.points} color={GOLD} lineWidth={2.5} transparent depthWrite={false} />
      ))}
      <points geometry={litDots} frustumCulled={false}>
        <pointsMaterial map={dotTexture()} color={GOLD} size={5 * dpr} sizeAttenuation={false} transparent depthWrite={false} />
      </points>
    </>
  )
}
