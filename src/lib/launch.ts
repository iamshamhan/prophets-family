import type { Person, Story } from '@/data/schema'

/** What still stands between the site and a full launch. */
export function launchProblems(people: Person[], stories: Story[]): string[] {
  return people.filter(p => p.kind === 'prophet').flatMap(p => {
    const story = stories.find(s => s.id === p.id)
    if (!story) return [`${p.name}: no story yet`]
    if (story.status === 'draft') return [`${p.name}: story is still a draft`]
    return story.reviewer ? [] : [`${p.name}: marked reviewed, but no reviewer is named`]
  })
}
