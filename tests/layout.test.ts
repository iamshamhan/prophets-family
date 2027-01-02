import { people } from '@/data/people'
import { positions, tFor, travelPoint } from '@/lib/layout'

const dist = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

test('everyone has a place', () => people.forEach(p => expect(positions[p.id], p.id).toHaveLength(3)))
test('no two stars collide', () =>
  people.forEach((a, i) => people.slice(i + 1).forEach(b =>
    expect(dist(positions[a.id], positions[b.id]), `${a.id} / ${b.id}`).toBeGreaterThanOrEqual(1.5))))
test('parents are higher', () =>
  people.forEach(p => p.parents.filter(l => l.id !== 'muhammad').forEach(l =>
    expect(positions[l.id][1], `${l.id} above ${p.id}`).toBeGreaterThan(positions[p.id][1]))))
test('nobody is below Muhammad', () =>
  people.forEach(p => expect(positions[p.id][1], p.id).toBeGreaterThanOrEqual(positions.muhammad[1])))
test('the two branches part', () => {
  expect(positions.ismail[0]).toBeLessThan(0)
  expect(positions.ishaq[0]).toBeGreaterThan(0)
})
test('there is real depth', () => {
  const z = people.filter(p => p.kind === 'prophet').map(p => positions[p.id][2])
  expect(Math.max(...z) - Math.min(...z)).toBeGreaterThanOrEqual(8)
})
test('the path runs from Adam to Muhammad and never climbs', () => {
  expect(tFor('adam')).toBeLessThan(0.02)
  expect(tFor('muhammad')).toBeGreaterThan(0.98)
  expect(travelPoint(-1)).toEqual(travelPoint(0))
  let last = Infinity
  for (let i = 0; i <= 200; i++) {
    const y = travelPoint(i / 200)[1]
    expect(y).toBeLessThanOrEqual(last)
    last = y
  }
})
