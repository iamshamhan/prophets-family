import { people } from '@/data/people'
import { stories } from '@/data/stories'
import { launchProblems } from '@/lib/launch'

test('reports missing, draft and unsigned stories by name', () => {
  const list = launchProblems(people, [
    { ...stories[0], status: 'draft' },
    { ...stories.find(s => s.id === 'nuh')!, status: 'reviewed', reviewer: undefined },
  ])
  expect(list).toContain('Adam: story is still a draft')
  expect(list).toContain('Nuh: marked reviewed, but no reviewer is named')
  expect(list).toContain('Musa: no story yet')
  expect(list).toHaveLength(25)
})
test('is silent when everything is reviewed', () =>
  expect(launchProblems(people, stories.map(s => ({ ...s, status: 'reviewed' as const, reviewer: 'A scholar' })))).toEqual([]))
