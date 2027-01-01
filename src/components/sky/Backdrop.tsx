'use client'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, BackSide, BufferGeometry, Color, Float32BufferAttribute, type Mesh, type ShaderMaterial } from 'three'
import { useSky } from '@/state/sky'
import { dotTexture } from './dot'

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
    vec3 d = normalize(vDir) * 1.7 + vec3(0.0, -uT * 4.0, 0.0);
    // Bending the noise by more noise gives wisps instead of blobs.
    vec3 w = d + 1.5 * vec3(noise(d * 1.4), noise(d * 1.4 + 5.2), noise(d * 1.4 + 9.7));
    float n = noise(w * 1.3) * 0.5 + noise(w * 2.9 + 4.0) * 0.27 + noise(w * 6.1) * 0.15 + noise(w * 13.0) * 0.08;
    float cloud = pow(smoothstep(0.38, 0.86, n), 1.6);
    vec3 night = vec3(0.0021, 0.0033, 0.0137);
    vec3 lapis = mix(vec3(0.022, 0.040, 0.165), vec3(0.010, 0.085, 0.115), smoothstep(0.35, 0.8, uT));
    vec3 dawn = vec3(0.13, 0.075, 0.025) * smoothstep(0.82, 1.0, uT);
    // A little grain hides colour banding.
    float grain = (hash(vec3(gl_FragCoord.xy, 1.0)) - 0.5) * 0.0015;
    gl_FragColor = vec4(night + (lapis + dawn) * cloud + grain, 1.0);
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
      const dim = 0.16 + random() ** 3 * 0.7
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
        <pointsMaterial vertexColors map={dotTexture()} blending={AdditiveBlending} size={2.6} sizeAttenuation={false} transparent depthWrite={false} />
      </points>
    </>
  )
}
