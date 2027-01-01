import { people } from '@/data/people'
import { storySchema } from '@/data/schema'
import { stories } from '@/data/stories'
import verses from '@/data/verses.json'

test('every story is valid', () => stories.forEach(s => storySchema.parse(s)))
test('every prophet has one story', () =>
  expect(stories.map(s => s.id).sort()).toEqual(people.filter(p => p.kind === 'prophet').map(p => p.id).sort()))
test('nothing claims a review that has not happened', () =>
  stories.filter(s => s.status === 'reviewed').forEach(s => expect(s.reviewer).toBeTruthy()))
test('every cited verse is stored with its edition', () => {
  const stored = verses.verses as Record<string, { arabic: string; translation: string }>
  stories.forEach(s => s.verses.forEach(v => {
    expect(stored[v]?.arabic, `${s.id} ${v}`).toBeTruthy()
    expect(stored[v]?.translation, `${s.id} ${v}`).toBeTruthy()
  }))
  expect(verses.edition.version).toMatch(/^\d/)
})
test('honorifics are used in the text', () => {
  const text = stories.flatMap(s => [s.summary, ...s.sections.map(x => x.body)]).concat(people.map(p => p.short))
  for (const name of ['Maryam', 'Hajar', 'Sarah']) text.filter(x => x.includes(name)).forEach(x => expect(x).toContain(`${name} (AS)`))
  for (const name of ['Khadijah', 'Abu Bakr', 'Uthman', 'Ali']) {
    text.filter(x => new RegExp(`\\b${name}\\b`).test(x)).forEach(x => expect(x).toMatch(new RegExp(`${name}[\\w\\s-]* \\(RA\\)`)))
  }
})
