export type Quality = { stars: number; maxPixelRatio: number; glow: boolean }

export function qualityFor(d: { width: number; cores: number; memory?: number }): Quality {
  const light = d.width < 768 || d.cores <= 4 || (d.memory ?? 8) <= 4
  return light ? { stars: 1400, maxPixelRatio: 1.5, glow: false } : { stars: 4200, maxPixelRatio: 2, glow: true }
}
