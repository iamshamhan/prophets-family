'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending, BackSide, BufferGeometry, Camera, Color, Float32BufferAttribute, Mesh, MirroredRepeatWrapping, PlaneGeometry, Scene, ShaderMaterial,
  WebGLRenderTarget,
} from 'three'
import { useSky } from '@/state/sky'
import type { Quality } from '@/lib/quality'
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
    vec3 glow = mix(lapis, vec3(0.15, 0.072, 0.022), 0.85 * smoothstep(0.82, 1.0, uT));
    // A little grain hides colour banding.
    float grain = (hash(vec3(gl_FragCoord.xy, 1.0)) - 0.5) * 0.0015;
    gl_FragColor = vec4(night + glow * cloud + grain, 1.0);
    #include <colorspace_fragment>
  }`

/** The same clouds, drawn once into a small picture. Phones then read one pixel instead of computing noise for each. */
const bake = /* glsl */ `
  varying vec2 vUv;
  float hash(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  void main() {
    vec3 d = vec3(vUv.x * 2.4, vUv.y * 7.0, 3.0);
    vec3 w = d + 1.5 * vec3(noise(d * 1.4), noise(d * 1.4 + 5.2), noise(d * 1.4 + 9.7));
    float n = noise(w * 1.3) * 0.5 + noise(w * 2.9 + 4.0) * 0.27 + noise(w * 6.1) * 0.15 + noise(w * 13.0) * 0.08;
    gl_FragColor = vec4(vec3(pow(smoothstep(0.36, 0.84, n), 1.4)), 1.0);
  }`
const baked = /* glsl */ `
  varying vec2 vUv; uniform float uT, uYaw, uAspect; uniform sampler2D uCloud;
  void main() {
    vec2 at = vec2(0.5 + (vUv.x - 0.5) * 0.55 * min(uAspect, 1.5) + uYaw, (1.0 - uT) * 0.72 + vUv.y * 0.28);
    float cloud = texture2D(uCloud, at).r;
    vec3 night = vec3(0.0021, 0.0033, 0.0137);
    vec3 lapis = mix(vec3(0.022, 0.040, 0.165), vec3(0.010, 0.085, 0.115), smoothstep(0.35, 0.8, uT));
    vec3 glow = mix(lapis, vec3(0.15, 0.072, 0.022), 0.85 * smoothstep(0.82, 1.0, uT));
    float grain = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.0015;
    gl_FragColor = vec4(night + glow * cloud * 0.6 + grain, 1.0);
    #include <colorspace_fragment>
  }`
const flat = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }'

function BakedClouds() {
  const gl = useThree(s => s.gl)
  const cloud = useRef<ShaderMaterial>(null)
  const size = useThree(s => s.size)
  const target = useMemo(() => {
    const t = new WebGLRenderTarget(256, 1024, { depthBuffer: false })
    t.texture.wrapS = MirroredRepeatWrapping
    return t
  }, [])
  const uniforms = useMemo(() => ({ uT: { value: 0 }, uYaw: { value: 0 }, uAspect: { value: 1 }, uCloud: { value: target.texture } }), [target])

  useEffect(() => {
    const scene = new Scene()
    const plane = new PlaneGeometry(2, 2)
    const paint = new ShaderMaterial({ vertexShader: flat, fragmentShader: bake, depthTest: false })
    const quad = new Mesh(plane, paint)
    quad.frustumCulled = false
    scene.add(quad)
    const before = gl.getRenderTarget()
    gl.setRenderTarget(target)
    gl.render(scene, new Camera())
    gl.setRenderTarget(before)
    plane.dispose()
    paint.dispose()
  }, [gl, target])
  useEffect(() => () => target.dispose(), [target])

  useFrame(({ camera }) => {
    const e = camera.matrixWorld.elements
    // The material keeps its own copy of the uniforms, so change those.
    const uniforms = cloud.current!.uniforms
    uniforms.uT.value += (Math.min(1, useSky.getState().t) - uniforms.uT.value) * 0.08
    uniforms.uYaw.value = Math.atan2(e[8], e[10]) * -0.35 + e[12] * 0.002
    uniforms.uAspect.value = size.width / size.height
  })

  return (
    <mesh renderOrder={-1} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={cloud} depthWrite={false} depthTest={false} uniforms={uniforms} vertexShader={flat} fragmentShader={baked} />
    </mesh>
  )
}

export function Backdrop({ stars, glow }: { stars: number; glow: Quality['glow'] }) {
  const dpr = useThree(s => s.viewport.dpr)
  const sphere = useRef<Mesh>(null)
  const clouds = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ uT: { value: 0 } }), [])

  const geometry = useMemo(() => {
    const random = seeded(786)
    const position: number[] = []
    const color: number[] = []
    const tints = ['#8fa4ff', '#ffffff', '#ffe2b8', '#9fe0dc'].map(c => new Color(c))
    for (let i = 0; i < stars; i++) {
      // All behind the tree, so none is mistaken for a person.
      position.push((random() - 0.5) * 420, -26 + (random() - 0.5) * 260, -12 - random() * 100)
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
    const uT = clouds.current?.uniforms.uT
    if (uT) uT.value += (useSky.getState().t - uT.value) * 0.05
  })

  return (
    <>
      {glow === 'baked' ? <BakedClouds /> : (
        <mesh ref={sphere} renderOrder={-1}>
          <sphereGeometry args={[150, 32, 20]} />
          <shaderMaterial
            ref={clouds} side={BackSide} depthWrite={false} depthTest={false} uniforms={uniforms} fragmentShader={nebula}
            vertexShader="varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
          />
        </mesh>
      )}
      <points geometry={geometry} frustumCulled={false}>
        <pointsMaterial vertexColors map={dotTexture()} blending={AdditiveBlending} size={glow === 'baked' ? 1.8 * dpr : 2.6} sizeAttenuation={false} transparent depthWrite={false} />
      </points>
    </>
  )
}
