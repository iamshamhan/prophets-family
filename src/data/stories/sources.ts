import type { Source } from '../schema'

export const q = (ref: string): Source => ({ kind: 'quran', ref: `Quran ${ref}` })
export const bukhari = (n: number): Source => ({ kind: 'hadith', ref: `Sahih al-Bukhari ${n}`, grading: 'Sahih' })
export const history = (ref: string): Source => ({ kind: 'historical', ref })
export const STORIES = history('Ibn Kathir, Stories of the Prophets')
export const SIRAH = history('Ibn Hisham, As-Sirah an-Nabawiyyah')
