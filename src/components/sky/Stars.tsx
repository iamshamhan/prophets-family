'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, ShaderMaterial } from 'three'
import { people } from '@/data/people'
import { positions } from '@/lib/layout'
import { tiers } from '@/lib/tiers'
import { wholePositions } from '@/lib/whole'
import { useSky } from '@/state/sky'
import { shown } from './CameraRig'
import { LAST_PROPHET, STAR } from './theme'

// Each star is a soft core with eight rays, after the eight-pointed star of Islamic pattern.
const vertexShader = /* glsl */ `
  attribute vec3 tint; attribute float size; attribute float phase; attribute float lit; attribute float tier; attribute vec3 whole;
  uniform float uTime, uScale, uZoom, uOpen, uStretch;
  varying vec3 vTint; varying float vFade, vLit;
  void main() {
    vec4 mv = modelViewMatrix * vec4(mix(whole * vec3(uStretch, 1.0, 1.0), position, uOpen), 1.0);
    float depth = -mv.z;
    vTint = tint; vLit = lit;
    vFade = mix(1.0, 1.0 - smoothstep(26.0, 74.0, depth), uOpen) * smoothstep(0.5, 2.5, depth);
    // Each step of zoom brings in more people. A lit path and an open story always show theirs.
    vFade *= max(lit, smoothstep(tier - 0.6, tier - 0.3, uZoom));
    float breathe = 1.0 + 0.06 * sin(uTime * 1.3 + phase);
    gl_PointSize = min(size * (1.0 + lit * 0.45) * breathe * uScale / max(depth, 0.1), 640.0);
    gl_Position = projectionMatrix * mv;
  }`
const fragmentShader = /* glsl */ `
  varying vec3 vTint; varying float vFade, vLit;
  float ray(vec2 p) { return exp(-abs(p.x) * 42.0) * exp(-abs(p.y) * 8.0); }
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float r = length(p);
    vec2 d = vec2(p.x + p.y, p.x - p.y) * 0.7071;
    float core = exp(-r * r * 1500.0) * 1.3;
    float halo = exp(-r * 13.0) * (0.42 + vLit * 0.3);
    float rays = (ray(p) + ray(p.yx)) * 0.9 + (ray(d * 1.5) + ray(d.yx * 1.5)) * 0.5;
    float edge = 1.0 - smoothstep(0.34, 0.5, r);
    vec3 color = mix(vTint, vec3(1.0), clamp(core * 0.75, 0.0, 1.0));
    gl_FragColor = vec4(color, (core + halo + rays) * edge * vFade);
    #include <colorspace_fragment>
  }`

export function Stars() {
  const size = useThree(s => s.size)
  const dpr = useThree(s => s.viewport.dpr)
  const litPath = useSky(s => s.litPath)

  const geometry = useMemo(() => {
    const g = new BufferGeometry()
    const look = people.map(p => (p.id === 'muhammad' ? LAST_PROPHET : STAR[p.kind]))
    g.setAttribute('position', new BufferAttribute(new Float32Array(people.flatMap(p => positions[p.id])), 3))
    g.setAttribute('whole', new BufferAttribute(new Float32Array(people.flatMap(p => wholePositions[p.id])), 3))
    g.setAttribute('tier', new BufferAttribute(new Float32Array(people.map(p => tiers[p.id])), 1))
    g.setAttribute('tint', new BufferAttribute(new Float32Array(look.flatMap(l => new Color(l.color).toArray())), 3))
    g.setAttribute('size', new BufferAttribute(new Float32Array(look.map(l => l.size)), 1))
    g.setAttribute('phase', new BufferAttribute(new Float32Array(people.map((_, i) => i * 2.4)), 1))
    g.setAttribute('lit', new BufferAttribute(new Float32Array(people.length), 1))
    return g
  }, [])

  const material = useMemo(() => new ShaderMaterial({
    vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uScale: { value: 1 }, uZoom: { value: 1 }, uOpen: { value: 1 }, uStretch: { value: 1 } },
  }), [])

  useEffect(() => {
    const lit = geometry.getAttribute('lit') as BufferAttribute
    people.forEach((p, i) => lit.setX(i, litPath.includes(p.id) ? 1 : 0))
    lit.needsUpdate = true
  }, [geometry, litPath])

  useFrame(({ clock, camera }) => {
    material.uniforms.uTime.value = useSky.getState().reducedMotion ? 0 : clock.elapsedTime
    material.uniforms.uScale.value = (size.height * dpr * camera.projectionMatrix.elements[5]) / 2
    material.uniforms.uZoom.value = shown.zoom
    material.uniforms.uOpen.value = shown.open
    material.uniforms.uStretch.value = shown.stretch
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
