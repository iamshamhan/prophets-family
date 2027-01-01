import type { Person } from '@/data/schema'

export const NIGHT = '#070b1f'
export const GOLD = '#f2cf87'
export const LINE = '#7d8fd6'

export const STAR: Record<Person['kind'], { color: string; size: number }> = {
  prophet: { color: '#ffe3ab', size: 3.6 },
  family: { color: '#c3ccf5', size: 1.9 },
  forefather: { color: '#86d3cb', size: 1.7 },
}
export const LAST_PROPHET = { color: '#fff3d6', size: 9 }
