import { CanvasTexture } from 'three'

let texture: CanvasTexture | null = null

/** A soft round dot, as plain points are drawn square. */
export function dotTexture() {
  if (texture) return texture
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')!
  const fade = g.createRadialGradient(16, 16, 0, 16, 16, 16)
  fade.addColorStop(0, '#fff')
  fade.addColorStop(0.45, '#fff')
  fade.addColorStop(1, 'transparent')
  g.fillStyle = fade
  g.fillRect(0, 0, 32, 32)
  return (texture = new CanvasTexture(c))
}
