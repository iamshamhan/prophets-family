'use client'
import { Line } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group, Material } from 'three'
import type { Vec3 } from '@/lib/layout'
import { fit } from '@/lib/view'
import { useSky } from '@/state/sky'
import { shown } from './CameraRig'
import { type Kind, links, type SkyLink, trace } from './links'
import { GOLD, LINES, NIGHT } from './theme'

const DOTS: [number, number] = [3.4, 4.6]

/** Each relationship has its own line: father solid, mother dashed, wife double, other relatives in long dashes, descent dotted. In pixels. */
const STROKES: { kind: Kind; color: string; width: number; dash?: [on: number, off: number] }[] = [
  { kind: 'wife', color: LINES.wife, width: 5 },
  { kind: 'wife', color: NIGHT, width: 2 }, // a dark line along the middle makes two of it
  { kind: 'relative', color: LINES.relative, width: 2.2, dash: [15, 6] },
  { kind: 'mother', color: LINES.mother, width: 2.2, dash: [6, 5] },
  { kind: 'descent', color: LINES.descent, width: 3.4, dash: DOTS },
  { kind: 'father', color: LINES.father, width: 2.6 },
]

/** The tree is stretched sideways to fill the screen. Points are measured after that, so that dashes are even all round a curve. */
function useStretch() {
  const size = useThree(s => s.size)
  return fit({ w: size.width, h: size.height }).stretch
}
const stretched = (some: SkyLink[], stretch: number) => trace(some).map(([x, y, z]): Vec3 => [x * stretch, y, z])

/** The lines that appear together at one step of zoom. */
function Step({ tier }: { tier: number }) {
  const group = useRef<Group>(null)
  const stretch = useStretch()
  const strokes = useMemo(() => {
    const mine = links.filter(l => l.tier === tier)
    return STROKES.map(s => ({ ...s, points: stretched(mine.filter(l => l.kind === s.kind), stretch) })).filter(s => s.points.length)
  }, [tier, stretch])
  useFrame(() => {
    const seen = tier === 0 ? 1 : Math.min(1, Math.max(0, (shown.zoom - tier + 0.6) * 3))
    group.current!.visible = seen > 0
    group.current!.children.forEach(c => {
      const m = (c as unknown as { material: Material & { dashScale?: number } }).material
      m.opacity = seen
      // Dashes are measured in pixels, so they look the same at every step and on every screen.
      m.dashScale = shown.scale
    })
  })
  return (
    <group ref={group} scale-x={1 / stretch}>
      {strokes.map((s, i) => (
        <Line
          key={i} segments points={s.points} color={s.color} lineWidth={s.width} renderOrder={i - 9} transparent depthTest={false} depthWrite={false} frustumCulled={false}
          dashed={!!s.dash} dashSize={s.dash?.[0]} gapSize={s.dash?.[1]}
        />
      ))}
    </group>
  )
}

export function Lines() {
  const litPath = useSky(s => s.litPath)
  const group = useRef<Group>(null)
  const stretch = useStretch()
  const lit = useMemo(() => {
    const mine = links.filter(l => {
      const i = litPath.indexOf(l.to)
      return l.kind !== 'relative' && l.kind !== 'wife' && i >= 0 && litPath[i + 1] === l.from
    })
    return [false, true].map(dotted => ({ dotted, points: stretched(mine.filter(l => (l.kind === 'descent') === dotted), stretch) })).filter(l => l.points.length)
  }, [litPath, stretch])
  useFrame(() => group.current!.children.forEach(c => { (c as unknown as { material: { dashScale?: number } }).material.dashScale = shown.scale }))

  return (
    <>
      {[0, 1, 2].map(tier => <Step key={tier} tier={tier} />)}
      <group ref={group} scale-x={1 / stretch}>
        {lit.map(({ points, dotted }) => (
          <Line
            key={`${litPath[0]} ${dotted}`} segments points={points} color={GOLD} lineWidth={dotted ? 4.4 : 3.6} renderOrder={-1} transparent depthTest={false} depthWrite={false} frustumCulled={false}
            dashed={dotted} dashSize={DOTS[0]} gapSize={DOTS[1]}
          />
        ))}
      </group>
    </>
  )
}
