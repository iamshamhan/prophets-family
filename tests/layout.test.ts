import { people } from '@/data/people'
import { nearest, positions, stops, tFor } from '@/lib/layout'

const dist = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])

test('everyone has a place', () => people.forEach(p => expect(positions[p.id], p.id).toHaveLength(3)))
test('no two stars collide', () =>
  people.forEach((a, i) => people.slice(i + 1).forEach(b =>
    expect(dist(positions[a.id], positions[b.id]), `${a.id} / ${b.id}`).toBeGreaterThanOrEqual(1))))
test('time runs down: parents are higher', () =>
  people.forEach(p => p.parents.forEach(l =>
    expect(positions[l.id][1], `${l.id} above ${p.id}`).toBeGreaterThan(positions[p.id][1]))))
test('Adam is at the top, and no other prophet is below Muhammad', () => {
  people.forEach(p => expect(positions[p.id][1], p.id).toBeLessThanOrEqual(positions.adam[1]))
  stops.forEach(id => expect(positions[id][1], id).toBeGreaterThanOrEqual(positions.muhammad[1]))
  expect(tFor('adam')).toBe(0)
  expect(tFor('muhammad')).toBe(1)
})
test('wives and children are under the prophet, wives first', () => {
  for (const p of people.filter(p => p.kind === 'prophet')) {
    people.filter(w => w.spouses.includes(p.id)).forEach(w => {
      expect(positions[w.id][1], `${w.id} under ${p.id}`).toBeLessThan(positions[p.id][1])
      people.filter(c => c.parents.some(l => l.id === w.id)).forEach(c => expect(positions[c.id][1], `${c.id} under ${w.id}`).toBeLessThan(positions[w.id][1]))
    })
  }
})
test('the two lines part', () => expect(positions.ismail[0]).toBeGreaterThan(positions.ishaq[0]))
test('the nearest prophet is found', () => {
  expect(stops).toHaveLength(25)
  for (const id of stops) expect(nearest(stops, positions[id][0], positions[id][1])).toBe(id)
})
