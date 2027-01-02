'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, type PointsMaterial, ShaderMaterial } from 'three'
import { positions, stops, type Vec3 } from '@/lib/layout'
import { shown } from './CameraRig'
import { dotTexture } from './dot'
import { limbs } from './links'

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const thickness = (carries: number) => 0.3 + 0.3 * Math.sqrt(carries)

// Decoration only: the trunk spreads into the ground below Adam (AS).
const ROOTS: Vec3[][] = [[-3.6, -1.9], [-1.5, -2.6], [1.5, -2.6], [3.6, -1.9]].map(([x, y]) =>
  Array.from({ length: 9 }, (_, i) => { const k = i / 8; return [x * k ** 1.3, 0.8 + (y - 0.8) * (1 - (1 - k) ** 1.6), -0.3] as Vec3 }))

/** A soft ribbon along each branch, wide at the trunk and thin at the tips. The lines on top still say what is certain. */
function barkGeometry() {
  const position: number[] = []
  const across: number[] = []
  const index: number[] = []
  const ribbon = (points: Vec3[], from: number, to: number) => {
    points.forEach((p, i) => {
      const a = points[Math.max(0, i - 1)]
      const b = points[Math.min(points.length - 1, i + 1)]
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
      const length = Math.hypot(dx, dy) || 1
      const k = i / (points.length - 1)
      const half = (from + (to - from) * k) / 2
      const n = position.length / 3
      for (const side of [-1, 1]) {
        position.push(p[0] - (dy / length) * half * side, p[1] + (dx / length) * half * side, p[2] - 0.3)
        across.push(side)
      }
      if (i) index.push(n - 2, n - 1, n, n - 1, n + 1, n)
    })
  }
  limbs.forEach(({ ids, carries, points }) => {
    const end = ids[ids.length - 1]
    // Ismail's line carries one prophet, but it is the middle of the tree.
    const middle = end === 'muhammad' ? 1 : 0
    const w = Math.max(middle, thickness(carries))
    const next = Math.max(0, ...limbs.filter(l => l.ids[0] === end).map(l => thickness(l.carries)))
    ribbon(points, w * (ids[0] === 'adam' ? 1.5 : 1.15), next ? Math.max(next, w * 0.7) : middle ? 0.5 : 0.16)
  })
  ROOTS.forEach(r => ribbon(r, 1.1, 0.1))
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(position, 3))
  g.setAttribute('across', new Float32BufferAttribute(across, 1))
  g.setIndex(index)
  return g
}

/** Specks of light around the branches, which give the tree its crown. */
function leafGeometry() {
  const random = seeded(313)
  const bell = () => (random() + random() + random()) / 1.5 - 1
  const position: number[] = []
  const color: number[] = []
  const tints = ['#4fae8f', '#86d3cb', '#a9c98a', '#d8c58a'].map(c => new Color(c))
  // No leaves where a prophet's name stands, so names stay easy to read.
  const names = stops.map(id => positions[id])
  const add = (x: number, y: number, z: number) => {
    if (names.some(([nx, ny]) => Math.abs(x - nx) < 3.4 && y < ny - 0.2 && y > ny - 2.7)) return
    position.push(x, y, z)
    const c = tints[Math.floor(random() * tints.length)]
    const dim = 0.4 + random() * 0.8
    color.push(c.r * dim, c.g * dim, c.b * dim)
  }
  limbs.forEach(({ ids, points }) => {
    const end = ids[ids.length - 1]
    if (positions[end][1] < 9) return
    const tip = !limbs.some(l => l.ids[0] === end)
    const long = points.length > 60
    for (let i = 0; i < (end === 'muhammad' ? 800 : tip ? 210 : 80); i++) {
      // Thickest towards the tip, where new leaves grow.
      const k = long ? 0.12 + random() * 0.88 : tip ? 0.35 + random() ** 0.7 * 0.65 : 0.3 + random() * 0.7
      const p = points[Math.floor(k * (points.length - 1))]
      const wide = end === 'muhammad' ? 2 + k * 3.4 : 2.9
      add(p[0] + bell() * wide, p[1] + bell() * 2.3 + 0.4, p[2] + bell() * 2 - 0.8)
    }
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(position, 3))
  g.setAttribute('color', new Float32BufferAttribute(color, 3))
  return g
}

export function Tree() {
  const dpr = useThree(s => s.viewport.dpr)
  const leaves = useRef<PointsMaterial>(null)
  const bark = useMemo(barkGeometry, [])
  const leaf = useMemo(leafGeometry, [])
  const wood = useMemo(() => new ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, side: DoubleSide, uniforms: { uOpacity: { value: 1 } },
    vertexShader: 'attribute float across; varying float vAcross; void main() { vAcross = across; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      varying float vAcross; uniform float uOpacity;
      void main() {
        float edge = 1.0 - smoothstep(0.45, 1.0, abs(vAcross));
        vec3 color = mix(vec3(0.115, 0.062, 0.034), vec3(0.24, 0.135, 0.066), smoothstep(-0.9, 0.7, vAcross));
        gl_FragColor = vec4(color, edge * uOpacity);
        #include <colorspace_fragment>
      }`,
  }), [])

  useFrame(() => {
    const near = Math.min(1, shown.zoom / 2.5)
    wood.uniforms.uOpacity.value = 0.85 - near * 0.45
    if (leaves.current) {
      leaves.current.opacity = (0.95 - near * 0.6) * Math.min(1, Math.max(0.65, shown.scale / 15))
      leaves.current.size = (3.3 + near * 1.6) * Math.min(1, Math.max(0.55, shown.scale / 20)) * dpr
    }
  })

  return (
    <>
      <mesh geometry={bark} material={wood} frustumCulled={false} renderOrder={0} />
      <points geometry={leaf} frustumCulled={false}>
        <pointsMaterial ref={leaves} vertexColors map={dotTexture()} blending={AdditiveBlending} sizeAttenuation={false} transparent depthWrite={false} />
      </points>
    </>
  )
}
