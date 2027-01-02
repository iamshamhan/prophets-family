import { people } from '@/data/people'

export type Vec3 = [number, number, number]

// Set by hand, as a family chart: Adam (AS) is at the top and y falls with time.
// Ismail's line runs down the right side to Muhammad ﷺ. The children of Yaqub hang from a line down the middle.
const LEFT = -12.4
const RIGHT = 12.4
const placed: Record<string, Vec3> = {}
const put = (x: number, ys: Record<string, number>) => Object.entries(ys).forEach(([id, y]) => { placed[id] = [x, -y, 0] })
put(0, { adam: 0, nuh: 5, ibrahim: 12, ishaq: 16.4, yaqub: 19.9, abdullah: 45.4, muhammad: 48 })
put(LEFT, { idris: 3.2, lut: 12, ayyub: 19.9, 'al-yasa': 23.4, yunus: 26.9, shuayb: 31.2, 'dhul-kifl': 34.7 })
put(-4.3, { yusuf: 23.4, harun: 26.9, ilyas: 30.4, zakariyya: 33.9, yahya: 37.4 })
put(4.3, { musa: 26.9, dawud: 30.4, sulayman: 33.9, imran: 36.8, maryam: 38.9, isa: 41 })
put(RIGHT, { ismail: 16.4 })
put(-8.4, { hud: 8.6 })
put(8.4, { salih: 8.6 })
// Wives stand beside their husbands.
put(6, { hawwa: 0 })
put(5, { sarah: 12, aminah: 45.4 })
put(9.6, { hajar: 12 })
put(7.5, { khadijah: 48 })
put(14, { mariyah: 48 })

const line = people.filter(p => p.kind === 'forefather' && p.id !== 'abdullah') // Adnan first
line.forEach((p, i) => { placed[p.id] = [RIGHT, -20.4 - (22.2 * i) / (line.length - 1), 0] })

const wives = people.filter(p => p.spouses.includes('muhammad') && !placed[p.id]).map(p => p.id)
wives.forEach((id, i) => { placed[id] = [[-7.4, -11.3, -15.2][i % 3], -42.4 - 2.8 * Math.floor(i / 3), 0] })
const children = people.filter(p => p.parents.some(l => l.id === 'muhammad')).map(p => p.id)
children.forEach((id, i) => { placed[id] = [[-10, -6, -2, 2, 6, 10, 14][i], -55, 0] })

export const positions: Record<string, Vec3> = placed

/** From Adam (AS) at 0 down to Muhammad ﷺ, so this is a negative number. */
export const HEIGHT = placed.muhammad[1]

/** How far down the chart a star is: 0 at Adam (AS), 1 at Muhammad ﷺ. */
export const tFor = (id: string) => positions[id][1] / HEIGHT || 0

/** The 25 prophets in order. */
export const stops = people.filter(p => p.kind === 'prophet').map(p => p.id)

/** The one of these people nearest to a place on the tree. */
export const nearest = (ids: string[], x: number, y: number) => {
  const far = (id: string) => Math.hypot(positions[id][0] - x, positions[id][1] - y)
  return ids.reduce((best, id) => (far(id) < far(best) ? id : best))
}
