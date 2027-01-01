import { people } from '../src/data/people'
import { stories } from '../src/data/stories'
import { launchProblems } from '../src/lib/launch'

const problems = launchProblems(people, stories)
if (problems.length) {
  console.error(`Not ready for full launch. ${problems.length} to fix:\n${problems.map(p => `- ${p}`).join('\n')}`)
  process.exit(1)
}
console.log('Every story is present and reviewed.')
