import { branchWords, links, stretches, trace } from '@/components/sky/links'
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
  expect(at(0).filter(id => !joined.has(id)).sort()).toEqual(['dhul-kifl', 'shuayb'])
})
test('each line starts and ends at its own people', () => links.forEach(l => {
  const gap = (p: number[], id: string) => Math.hypot(...p.map((v, i) => v - positions[id][i]))
  expect(gap(l.points[0], l.from), `${l.from}>${l.to} start`).toBeLessThan(0.01)
  expect(gap(l.points[l.points.length - 1], l.to), `${l.from}>${l.to} end`).toBeLessThan(0.01)
}))
test('no line of descent runs through a prophet who is not on it', () => links.filter(l => l.carries).forEach(l =>
  // Idris (AS) stands between Adam (AS) and Nuh (AS), where many historians place him.
  at(0).filter(id => id !== l.from && id !== l.to && !(l.to === 'nuh' && id === 'idris')).forEach(id => {
    const [x, y] = positions[id]
    const drawn = trace([l])
    drawn.forEach((a, i) => {
      if (i % 2) return
      const b = drawn[i + 1]
      const long = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1
      const k = Math.min(1, Math.max(0, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / long))
      const gap = Math.hypot(a[0] + (b[0] - a[0]) * k - x, a[1] + (b[1] - a[1]) * k - y)
      expect(gap, `${l.from}>${l.to} near ${id}`).toBeGreaterThan(1)
    })
  })))

test('each relationship has its own kind of line, and uncertain descent is never drawn as certain', () => {
  const kind = (from: string, to: string) => links.filter(l => l.from === from && l.to === to).map(l => l.kind)
  expect(kind('ibrahim', 'ismail')).toEqual(['father'])
  expect(kind('hajar', 'ismail')).toEqual(['mother'])
  expect(kind('maryam', 'isa')).toEqual(['mother'])
  expect(kind('adam', 'hawwa')).toEqual(['wife'])
  expect(kind('ismail', 'adnan')).toEqual(['descent'])
  people.forEach(p => p.parents.filter(l => l.certainty === 'dotted').forEach(l => expect(kind(l.id, p.id)).toEqual(['descent'])))
  // Scholars differ on whether Mariyah is counted among his wives, so no line says so.
  expect(kind('muhammad', 'mariyah')).toEqual([])
})
test('the word on each line says who that person is', () => {
  const word = (to: string) => links.filter(l => l.to === to && l.word).map(l => l.word!.text)
  expect(word('ismail')).toEqual(['Mother'])
  expect(links.some(l => l.word?.text === 'Son')).toBe(false)
  expect(word('fatimah')).toEqual(['Daughter'])
  expect(word('maryam')).toEqual(['Daughter'])
  expect(word('isa')).toEqual(['Mother'])
  expect(word('khadijah')).toEqual(['Wife'])
  for (const l of links) if (l.kind === 'descent') expect(l.word!.text).toBe('Descendant')
  people.filter(p => /^A daughter/.test(p.short)).forEach(p => expect(word(p.id), p.id).toContain('Daughter'))
  expect(branchWords.every(w => w.text === 'Descendants')).toBe(true)
})
test('no line to a child of Muhammad runs through a wife', () => {
  const wives = people.filter(p => p.spouses.includes('muhammad'))
  stretches(links.filter(l => l.from === 'muhammad' && l.kind === 'father')).forEach(([a, b]) => wives.forEach(w => {
    const [x, y] = positions[w.id]
    const inside = x > Math.min(a[0], b[0]) - 1 && x < Math.max(a[0], b[0]) + 1 && y > Math.min(a[1], b[1]) - 0.1 && y < Math.max(a[1], b[1]) + 0.1
    expect(inside, w.id).toBe(false)
  }))
})
test('lines that run together are drawn once', () => {
  const trunk = stretches(links.filter(l => l.from === 'muhammad' && l.kind === 'wife')).filter(([a, b]) => a[0] === 0 && b[0] === 0)
  expect(trunk).toHaveLength(1)
})

test('lines are curves that still reach both people', () => links.forEach(l => {
  const drawn = trace([l])
  const reaches = (id: string) => drawn.some(p => Math.hypot(p[0] - positions[id][0], p[1] - positions[id][1]) < 0.01)
  expect(reaches(l.from) && reaches(l.to), `${l.from}>${l.to}`).toBe(true)
  // No square corners: each bend turns a little at a time.
  if (l.points.length > 2) expect(drawn.length, `${l.from}>${l.to}`).toBeGreaterThan(20)
}))
