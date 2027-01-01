export type Quality = { stars: number; maxPixelRatio: number; glow: 'live' | 'baked' }

/** Phones draw a simpler sky, but at a sharp resolution: thin lines look broken below 2. */
export function qualityFor(d: { width: number; height?: number; cores: number; memory?: number }): Quality {
  const light = Math.min(d.width, d.height ?? d.width) < 768 || d.cores <= 4 || (d.memory ?? 8) <= 4
  return light ? { stars: 1800, maxPixelRatio: 2, glow: 'baked' } : { stars: 4200, maxPixelRatio: 2, glow: 'live' }
}

/** One step down each time the frame rate stays low. */
export const lighter = (q: Quality): Quality =>
  q.maxPixelRatio > 1.5 ? { stars: 1400, maxPixelRatio: 1.5, glow: 'baked' } : { stars: 900, maxPixelRatio: 1, glow: 'baked' }
