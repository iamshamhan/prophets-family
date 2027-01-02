'use client'
import { Line } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { type BufferAttribute, BufferGeometry, Float32BufferAttribute, type Group, type InterleavedBufferAttribute, type Material, type PointsMaterial } from 'three'
import type { Vec3 } from '@/lib/layout'
import { between } from '@/lib/whole'
import { useSky } from '@/state/sky'
import { shown } from './CameraRig'
import { dotTexture } from './dot'
import { links, type SkyLink } from './links'
import { GOLD, LINE } from './theme'

type Pair = [whole: Vec3, near: Vec3]
const pairsOf = (l: SkyLink) => l.points.map((near, i): Pair => [l.whole[i], near])
const segments = (some: SkyLink[]) => some.filter(l => !l.dotted).flatMap(l => { const p = pairsOf(l); return p.slice(1).flatMap((q, i) => [p[i], q]) })
const dots = (some: SkyLink[]) => some.filter(l => l.dotted).flatMap(l => pairsOf(l).slice(1, -1))

const write = (array: ArrayLike<number> & { [n: number]: number }, pairs: Pair[]) =>
  pairs.forEach(([whole, near], i) => between(whole, near, shown.open, shown.stretch).forEach((v, n) => { array[i * 3 + n] = v }))

/** Lines and dots that move with their stars as the sky folds up or opens out. `tier` is when they appear. */
function Strands({ some, color, tier, bold, width, size, opacity }: {
  some: SkyLink[]; color: string; tier: number; bold: boolean; width: number; size: number; opacity: number
}) {
  const height = useThree(s => s.size.height)
  const group = useRef<Group>(null)
  const last = useRef('')
  const { solid, dotted, ends, thin, points } = useMemo(() => {
    last.current = ''
    const solid = segments(some)
    const dotted = dots(some)
    const empty = (n: number) => new BufferGeometry().setAttribute('position', new Float32BufferAttribute(new Float32Array(n * 3), 3))
    return { solid, dotted, ends: solid.map(p => p[1]), thin: empty(bold ? 0 : solid.length), points: empty(dotted.length) }
  }, [some, bold])

  useFrame(() => {
    const seen = tier === 0 ? 1 : Math.min(1, Math.max(0, (shown.zoom - tier + 0.6) * 3))
    group.current!.visible = seen > 0
    if (!seen) return
    group.current!.children.forEach(c => {
      const m = (c as unknown as { material: Material }).material
      m.opacity = opacity * seen
      // Far away, dots keep a size that can still be seen.
      if ('size' in m) (m as PointsMaterial).size = Math.max(size * Math.min(1, shown.depth / 17), (4 * shown.depth * 0.933) / height)
    })
    // A line that was drawn again starts from its place on the path, so new shapes count as a change too.
    const shapes = group.current!.children.map(c => (c as unknown as { geometry: BufferGeometry }).geometry.id)
    const now = `${shown.open} ${shown.stretch} ${shapes}`
    if (now === last.current) return
    last.current = now
    group.current!.children.forEach(c => {
      const g = (c as unknown as { geometry: BufferGeometry }).geometry
      if (g === points || g === thin) {
        const at = g.getAttribute('position') as BufferAttribute
        write(at.array, g === points ? dotted : solid)
        at.needsUpdate = true
      } else {
        const data = (g.getAttribute('instanceStart') as InterleavedBufferAttribute).data
        write(data.array, solid)
        data.needsUpdate = true
      }
    })
  })

  return (
    <group ref={group}>
      {solid.length > 0 && (bold ? (
        <Line segments points={ends} color={color} lineWidth={width} transparent depthWrite={false} frustumCulled={false} />
      ) : (
        <lineSegments geometry={thin} frustumCulled={false}>
          <lineBasicMaterial color={color} transparent depthWrite={false} />
        </lineSegments>
      ))}
      <points geometry={points} frustumCulled={false}>
        <pointsMaterial map={dotTexture()} color={color} transparent depthWrite={false} />
      </points>
    </group>
  )
}

const steps = [0, 1, 2].map(tier => links.filter(l => l.tier === tier))

/** `bold` is for phones, where one-pixel lines almost vanish. */
export function Lines({ bold }: { bold: boolean }) {
  const litPath = useSky(s => s.litPath)
  const lit = useMemo(() => links.filter(l => {
    const i = litPath.indexOf(l.to)
    return i >= 0 && litPath[i + 1] === l.from
  }), [litPath])
  return (
    <>
      {steps.map((some, tier) => <Strands key={tier} some={some} tier={tier} color={LINE} bold={bold} width={1.4} size={bold ? 0.28 : 0.15} opacity={0.8} />)}
      {lit.length > 0 && <Strands key={litPath[0]} some={lit} tier={0} color={GOLD} bold width={2.5} size={bold ? 0.42 : 0.28} opacity={1} />}
    </>
  )
}
