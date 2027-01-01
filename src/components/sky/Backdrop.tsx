'use client'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BackSide, BufferGeometry, Color, Float32BufferAttribute, type Mesh, type ShaderMaterial } from 'three'
import { useSky } from '@/state/sky'

// The same sky every visit.
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const nebula = /* glsl */ `
  varying vec3 vDir; uniform float uT;
  float hash(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  void main() {
    vec3 d = normalize(vDir) * 2.1 + vec3(0.0, -uT * 5.0, 0.0);
    float n = noise(d) * 0.55 + noise(d * 2.3 + 4.0) * 0.3 + noise(d * 4.9) * 0.15;
    float cloud = smoothstep(0.42, 0.85, n);
    vec3 night = vec3(0.010, 0.016, 0.055);
    vec3 lapis = mix(vec3(0.045, 0.085, 0.30), vec3(0.03, 0.17, 0.23), smoothstep(0.35, 0.8, uT));
    vec3 dawn = vec3(0.20, 0.13, 0.07) * smoothstep(0.82, 1.0, uT);
    gl_FragColor = vec4(night + (lapis + dawn) * cloud, 1.0);
    #include <colorspace_fragment>
  }`

export function Backdrop({ stars, glow }: { stars: number; glow: boolean }) {
  const sphere = useRef<Mesh>(null)
  const uniforms = useMemo(() => ({ uT: { value: 0 } }), [])

  const geometry = useMemo(() => {
    const random = seeded(786)
    const position: number[] = []
    const color: number[] = []
    const tints = ['#8fa4ff', '#ffffff', '#ffe2b8', '#9fe0dc'].map(c => new Color(c))
    for (let i = 0; i < stars; i++) {
      const a = random() * Math.PI * 2
      const r = 26 + random() ** 0.6 * 85
      position.push(Math.cos(a) * r, 50 - random() * 240, Math.sin(a) * r)
      const c = tints[Math.floor(random() * tints.length)]
      const dim = 0.12 + random() ** 3 * 0.5
      color.push(c.r * dim, c.g * dim, c.b * dim)
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(position, 3))
    g.setAttribute('color', new Float32BufferAttribute(color, 3))
    return g
  }, [stars])

  useFrame(({ camera }) => {
    sphere.current?.position.copy(camera.position)
    uniforms.uT.value += (useSky.getState().t - uniforms.uT.value) * 0.05
  })

  return (
    <>
      {glow && (
        <mesh ref={sphere} renderOrder={-1}>
          <sphereGeometry args={[150, 32, 20]} />
          <shaderMaterial
            side={BackSide} depthWrite={false} depthTest={false} uniforms={uniforms} fragmentShader={nebula}
            vertexShader="varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
          />
        </mesh>
      )}
      <points geometry={geometry} frustumCulled={false}>
        <pointsMaterial vertexColors size={1.6} sizeAttenuation={false} transparent depthWrite={false} />
      </points>
    </>
  )
}
