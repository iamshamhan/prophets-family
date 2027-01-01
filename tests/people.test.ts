import { people, personById } from '@/data/people'
import { personSchema, sourceSchema, type Person } from '@/data/schema'

const count = (k: Person['kind']) => people.filter(p => p.kind === k).length

test('counts', () => expect([count('prophet'), count('forefather'), count('family')]).toEqual([25, 21, 25]))
test('ids unique', () => expect(personById.size).toBe(71))
test('every record passes the schema', () => people.forEach(p => personSchema.parse(p)))
test('every referenced id exists', () =>
  people.forEach(p =>
    [...p.parents, ...p.kin].map(l => l.id).concat(p.spouses).forEach(id => expect(personById.has(id), `${p.id} -> ${id}`).toBe(true)),
  ))
test('spouses are mutual', () =>
  people.forEach(p => p.spouses.forEach(s => expect(personById.get(s)!.spouses, `${p.id} / ${s}`).toContain(p.id))))
test('parents come earlier', () =>
  people.forEach(p => p.parents.forEach(l => expect(personById.get(l.id)!.order, `${l.id} before ${p.id}`).toBeLessThan(p.order))))
test('Isa has only a mother', () =>
  expect(personById.get('isa')!.parents.map(l => [l.id, l.role])).toEqual([['maryam', 'mother']]))
test('Adnan to Ismail is dotted', () =>
  expect(personById.get('adnan')!.parents[0]).toMatchObject({ id: 'ismail', certainty: 'dotted' }))
test('hadith needs grading', () => expect(sourceSchema.safeParse({ kind: 'hadith', ref: 'x' }).success).toBe(false))
test('every link has a source', () =>
  people.forEach(p => [...p.parents, ...p.kin].forEach(l => expect(l.sources.length).toBeGreaterThan(0))))
test('a prophet with no parents explains why', () => {
  const unplaced = people.filter(p => p.kind === 'prophet' && !p.parents.length && p.id !== 'adam')
  expect(unplaced.map(p => p.id).sort()).toEqual(['dhul-kifl', 'idris', 'lut', 'shuayb'])
  unplaced.forEach(p => expect(p.placeNote, p.id).toBeTruthy())
})
