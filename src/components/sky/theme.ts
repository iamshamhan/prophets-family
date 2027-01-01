import type { Person } from '@/data/schema'

export const NIGHT = '#070b1f'
export const GOLD = '#f2cf87'
export const LINE = '#7d8fd6'

export const STAR: Record<Person['kind'], { color: string; size: number }> = {
  prophet: { color: '#ffca70', size: 4 },
  family: { color: '#9fb0ff', size: 2.2 },
  forefather: { color: '#5fd0c4', size: 2 },
}
export const LAST_PROPHET = { color: '#ffd98f', size: 11 }
