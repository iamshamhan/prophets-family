'use client'
import { Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group, Material } from 'three'
import { useSky } from '@/state/sky'
import { shown } from './CameraRig'
import { type Kind, links, type SkyLink, stretches } from './links'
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

/** What runs across and what runs down, apart: the tree is stretched sideways to fill the screen, and dashes must not be. */
const runs = (some: SkyLink[]) => {
  const all = stretches(some)
  return [true, false].map(across => ({ across, points: all.filter(([a, b]) => (a[1] === b[1]) === across).flat() })).filter(r => r.points.length)
}
/** Dashes are measured in pixels, so they look the same at every step and on every screen. */
const dashScale = (across: boolean) => shown.scale * (across ? shown.stretch : 1)

/** The lines that appear together at one step of zoom. */
function Step({ tier }: { tier: number }) {
  const group = useRef<Group>(null)
  const strokes = useMemo(() => {
    const mine = links.filter(l => l.tier === tier)
    return STROKES.flatMap(s => runs(mine.filter(l => l.kind === s.kind)).map(run => ({ ...s, ...run })))
  }, [tier])
  useFrame(() => {
    const seen = tier === 0 ? 1 : Math.min(1, Math.max(0, (shown.zoom - tier + 0.6) * 3))
    group.current!.visible = seen > 0
    group.current!.children.forEach((c, i) => {
      const m = (c as unknown as { material: Material & { dashScale?: number } }).material
      m.opacity = seen
      m.dashScale = dashScale(strokes[i].across)
    })
  })
  return (
    <group ref={group}>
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
  const lit = useMemo(() => {
    const mine = links.filter(l => {
      const i = litPath.indexOf(l.to)
      return l.kind !== 'relative' && l.kind !== 'wife' && i >= 0 && litPath[i + 1] === l.from
    })
    return [false, true].flatMap(dotted => runs(mine.filter(l => (l.kind === 'descent') === dotted)).map(run => ({ ...run, dotted })))
  }, [litPath])
  useFrame(() => group.current!.children.forEach((c, i) => { (c as unknown as { material: { dashScale?: number } }).material.dashScale = dashScale(lit[i].across) }))

  return (
    <>
      {[0, 1, 2].map(tier => <Step key={tier} tier={tier} />)}
      <group ref={group}>
        {lit.map(({ points, across, dotted }) => (
          <Line
            key={`${litPath[0]} ${dotted} ${across}`} segments points={points} color={GOLD} lineWidth={dotted ? 4.4 : 3.6} renderOrder={-1} transparent depthTest={false} depthWrite={false} frustumCulled={false}
            dashed={dotted} dashSize={DOTS[0]} gapSize={DOTS[1]}
          />
        ))}
      </group>
    </>
  )
}
