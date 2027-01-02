import { limbs, links } from '@/components/sky/links'
import { people } from '@/data/people'
import { positions } from '@/lib/layout'
import { levelOf, tiers } from '@/lib/tiers'

const at = (tier: number) => people.filter(p => tiers[p.id] === tier).map(p => p.id)

test('the whole tree shows the 25 prophets and nobody else', () => {
  expect(at(0)).toHaveLength(25)
  expect(at(0).sort()).toEqual(people.filter(p => p.kind === 'prophet').map(p => p.id).sort())
})
test('then parents, wives and children of prophets', () => {
  for (const id of ['hawwa', 'sarah', 'hajar', 'maryam', 'abdullah', 'aminah', 'khadijah', 'mariyah', 'fatimah']) expect(tiers[id], id).toBe(1)
  for (const id of ['adnan', 'abd-al-muttalib', 'imran']) expect(tiers[id], id).toBe(2)
})
test('zoom turns into whole steps', () => expect([0, 0.4, 1, 2.2, 3.4].map(levelOf)).toEqual([0, 0, 1, 2, 3]))

test('no prophet hangs loose unless no line is known', () => {
  const joined = new Set(links.filter(l => l.tier === 0).flatMap(l => [l.from, l.to]))
  expect(at(0).filter(id => !joined.has(id)).sort()).toEqual(['dhul-kifl', 'idris', 'shuayb'])
})
test('each line starts and ends at its own people', () => links.forEach(l => {
  const gap = (p: number[], id: string) => Math.hypot(...p.map((v, i) => v - positions[id][i]))
  expect(gap(l.points[0], l.from), `${l.from}>${l.to} start`).toBeLessThan(0.01)
  expect(gap(l.points[l.points.length - 1], l.to), `${l.from}>${l.to} end`).toBeLessThan(0.01)
}))
test('no branch runs through a prophet who is not on it', () => limbs.forEach(limb =>
  at(0).filter(id => !limb.ids.includes(id)).forEach(id => {
    const near = Math.min(...limb.points.map(p => Math.hypot(p[0] - positions[id][0], p[1] - positions[id][1])))
    expect(near, `${limb.ids.join('>')} near ${id}`).toBeGreaterThan(1)
  })))
