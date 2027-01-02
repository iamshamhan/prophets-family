import type { Person } from '@/data/schema'

export const NIGHT = '#070b1f'
export const GOLD = '#f2cf87'
/** Keep in step with .word and .key in globals.css. */
export const LINES = { father: '#74e0ba', mother: '#9db4ff', wife: '#ff9fc8', relative: '#ffb77a', descent: '#74e0ba' }

export const STAR: Record<Person['kind'], { color: string; size: number }> = {
  prophet: { color: '#ffca70', size: 3.2 },
  family: { color: '#9fb0ff', size: 2.2 },
  forefather: { color: '#5fd0c4', size: 2 },
}
export const LAST_PROPHET = { color: '#ffd98f', size: 6 }
