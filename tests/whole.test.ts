import { people } from '@/data/people'
import { stops } from '@/lib/layout'
import { placeOf, wholePositions, wholeView } from '@/lib/whole'
import { positions } from '@/lib/layout'

test('everyone has a place in the whole sky, and down to Muhammad ﷺ nobody is above a parent', () => {
  for (const p of people) {
    expect(wholePositions[p.id], p.id).toBeDefined()
    if (p.order > 50) continue // his household stands around him, as on the path
    for (const { id: q } of p.parents) expect(wholePositions[p.id][1], `${p.id} under ${q}`).toBeLessThanOrEqual(wholePositions[q][1])
  }
})
test('all 25 prophets fit on common screens', () => {
  for (const [w, h] of [[1280, 800], [1920, 1080], [390, 844], [360, 640], [740, 360], [820, 1180]]) {
    const { scale, stretch, y } = wholeView({ w, h })
    for (const { id } of stops) {
      const [x, py] = wholePositions[id]
      expect(Math.abs(x * stretch * scale), `${id} ${w}x${h}`).toBeLessThan(w / 2 - 15)
      expect(Math.abs((y - py) * scale), `${id} ${w}x${h}`).toBeLessThan(h / 2 - 15)
    }
  }
})
test('on the path, stars are exactly where the first design put them', () => {
  for (const p of people) placeOf(p.id, 1, 1.3).forEach((v, i) => expect(v).toBeCloseTo(positions[p.id][i]))
})
