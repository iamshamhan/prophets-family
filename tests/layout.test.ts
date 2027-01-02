import { people } from '@/data/people'
import { nearest, positions, stops, tFor } from '@/lib/layout'

const dist = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])

test('everyone has a place', () => people.forEach(p => expect(positions[p.id], p.id).toHaveLength(3)))
test('no two stars collide', () =>
  people.forEach((a, i) => people.slice(i + 1).forEach(b =>
    expect(dist(positions[a.id], positions[b.id]), `${a.id} / ${b.id}`).toBeGreaterThanOrEqual(1))))
test('the tree grows upwards: parents are lower', () =>
  people.forEach(p => p.parents.filter(l => l.id !== 'muhammad' && l.role !== 'mother').forEach(l =>
    expect(positions[l.id][1], `${l.id} below ${p.id}`).toBeLessThan(positions[p.id][1]))))
test('Adam is at the root and Muhammad at the top', () => {
  people.forEach(p => {
    expect(positions[p.id][1], p.id).toBeLessThanOrEqual(positions.muhammad[1])
    expect(positions[p.id][1], p.id).toBeGreaterThanOrEqual(positions.adam[1])
  })
  expect(tFor('adam')).toBe(0)
  expect(tFor('muhammad')).toBe(1)
})
test('the two branches part', () => {
  expect(positions.ismail[0]).toBeLessThan(0)
  expect(positions.ishaq[0]).toBeGreaterThan(0)
})
test('the nearest prophet is found', () => {
  expect(stops).toHaveLength(25)
  for (const id of stops) expect(nearest(stops, positions[id][0], positions[id][1])).toBe(id)
})
