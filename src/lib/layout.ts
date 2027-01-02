import { people } from '@/data/people'

export type Vec3 = [number, number, number]

// Set by hand, as a family chart: Adam (AS) is at the top and y falls with time.
// Ismail's line runs down the right side to Muhammad ﷺ. The children of Yaqub hang from a line down the middle.
const LEFT = -12.4
const RIGHT = 12.4
const placed: Record<string, Vec3> = {}
const put = (x: number, ys: Record<string, number>) => Object.entries(ys).forEach(([id, y]) => { placed[id] = [x, -y, 0] })
put(0, { adam: 0, idris: 4, nuh: 8, ibrahim: 15.6, ishaq: 22.6, yaqub: 26.4, abdullah: 54.8, muhammad: 59 })
put(LEFT, { lut: 15.6, ayyub: 26.4, 'al-yasa': 30.2, yunus: 34, shuayb: 38.4, 'dhul-kifl': 42.2 })
put(-4.3, { yusuf: 30.2, harun: 34, ilyas: 37.8, zakariyya: 41.6, yahya: 45.4 })
put(4.3, { musa: 34, dawud: 37.8, sulayman: 41.6, imran: 44.4, maryam: 47, isa: 49.9 })
put(RIGHT, { ismail: 22.6 })
put(-8.4, { hud: 12.2 })
put(8.4, { salih: 12.2 })
// A wife stands a little under her husband's name, to the side of the line that runs on to his children.
put(4.4, { hawwa: 2.8, sarah: 18.2 })
put(8.6, { hajar: 18.2 })
put(5, { aminah: 54.8 })

const line = people.filter(p => p.kind === 'forefather' && p.id !== 'abdullah') // Adnan first
line.forEach((p, i) => { placed[p.id] = [RIGHT, -26.8 - (24.4 * i) / (line.length - 1), 0] })

// The household of Muhammad ﷺ is under his name: three rows of wives, then two of children.
// Khadijah and Mariyah are in the lowest row of the three, above their own children.
const COLUMNS = [-6.5, -2.2, 2.2, 6.5]
const wives = people.filter(p => p.spouses.includes('muhammad') && p.id !== 'khadijah').map(p => p.id)
wives.splice(9, 0, 'khadijah')
wives.push('mariyah')
wives.forEach((id, i) => { placed[id] = [COLUMNS[i % 4], placed.muhammad[1] - 5.6 - 4.4 * Math.floor(i / 4), 0] })
const under = placed.mariyah[1]
people.filter(p => p.parents.some(l => l.id === 'muhammad')).map(p => p.id)
  .forEach((id, i) => { placed[id] = i < 3 ? [COLUMNS[i], under - 5.2, 0] : i < 6 ? [[-4.35, 0, 4.35][i - 3], under - 9, 0] : [COLUMNS[3], under - 5.2, 0] })

export const positions: Record<string, Vec3> = placed

/** From Adam (AS) at 0 down to Muhammad ﷺ, so this is a negative number. */
export const HEIGHT = placed.muhammad[1]
/** How far his household reaches below Muhammad ﷺ. */
export const HOUSEHOLD = HEIGHT - Math.min(...Object.values(placed).map(p => p[1]))

/** How far down the chart a star is: 0 at Adam (AS), 1 at Muhammad ﷺ, and more for his household. */
export const tFor = (id: string) => positions[id][1] / HEIGHT || 0

/** The 25 prophets in order. */
export const stops = people.filter(p => p.kind === 'prophet').map(p => p.id)

/** The one of these people nearest to a place on the tree. */
export const nearest = (ids: string[], x: number, y: number) => {
  const far = (id: string) => Math.hypot(positions[id][0] - x, positions[id][1] - y)
  return ids.reduce((best, id) => (far(id) < far(best) ? id : best))
}
