'use client'
import { Line } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BufferGeometry, Float32BufferAttribute, type Group, type Material, type PointsMaterial } from 'three'
import { useSky } from '@/state/sky'
import { shown } from './CameraRig'
import { dotTexture } from './dot'
import { links, type SkyLink } from './links'
import { GOLD, MARRIAGE } from './theme'

const geometryOf = (coords: number[]) => new BufferGeometry().setAttribute('position', new Float32BufferAttribute(coords, 3))
const dotsOf = (some: SkyLink[]) => geometryOf(some.filter(l => l.dotted).flatMap(l => l.points.slice(1, -1).flat()))
const BRANCH = '#74d9b6'

/** The lines that appear together at one step of zoom. */
function Step({ tier }: { tier: number }) {
  const dpr = useThree(s => s.viewport.dpr)
  const group = useRef<Group>(null)
  const { family, marriage, dots } = useMemo(() => {
    const mine = links.filter(l => l.tier === tier)
    const pairs = (some: SkyLink[]) => some.filter(l => !l.dotted).flatMap(l => l.points.slice(1).flatMap((p, i) => [l.points[i], p]))
    return { family: pairs(mine.filter(l => l.kind !== 'marriage')), marriage: pairs(mine.filter(l => l.kind === 'marriage')), dots: dotsOf(mine) }
  }, [tier])
  useFrame(() => {
    const seen = tier === 0 ? 1 : Math.min(1, Math.max(0, (shown.zoom - tier + 0.6) * 3))
    group.current!.visible = seen > 0
    group.current!.children.forEach(c => {
      const m = (c as unknown as { material: Material }).material
      m.opacity = seen * (tier === 0 ? 0.95 : 0.75)
      if ('size' in m) (m as PointsMaterial).size = (3.1 + Math.min(3, shown.zoom) * 0.7) * dpr
    })
  })
  return (
    <group ref={group}>
      {family.length > 0 && <Line segments points={family} color={BRANCH} lineWidth={tier === 0 ? 1.8 : 1.4} transparent depthWrite={false} frustumCulled={false} />}
      {marriage.length > 0 && <Line segments points={marriage} color={MARRIAGE} lineWidth={1.4} transparent depthWrite={false} frustumCulled={false} />}
      <points geometry={dots} frustumCulled={false}>
        <pointsMaterial map={dotTexture()} color={BRANCH} sizeAttenuation={false} transparent depthWrite={false} />
      </points>
    </group>
  )
}

export function Lines() {
  const dpr = useThree(s => s.viewport.dpr)
  const litPath = useSky(s => s.litPath)
  const lit = useMemo(() => links.filter(l => {
    const i = litPath.indexOf(l.to)
    return i >= 0 && litPath[i + 1] === l.from
  }), [litPath])
  const litDots = useMemo(() => dotsOf(lit), [lit])

  return (
    <>
      {[0, 1, 2].map(tier => <Step key={tier} tier={tier} />)}
      {lit.filter(l => !l.dotted).map(l => (
        <Line key={l.from + l.to} points={l.points} color={GOLD} lineWidth={2.5} transparent depthWrite={false} />
      ))}
      <points geometry={litDots} frustumCulled={false}>
        <pointsMaterial map={dotTexture()} color={GOLD} size={5 * dpr} sizeAttenuation={false} transparent depthWrite={false} />
      </points>
    </>
  )
}
