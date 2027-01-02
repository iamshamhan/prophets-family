import { wholePositions, wholeView } from '@/lib/whole'
import { positions, tFor, travelPoint } from '@/lib/layout'
import { initialSky, useSky } from '@/state/sky'

const s = () => useSky.getState()
beforeEach(() => useSky.setState({ ...initialSky }))

test('limits hold for extreme input', () => {
  s().travel(99); expect(s().t).toBe(1)
  s().travel(-99); expect(s().t).toBe(0)
  s().lookBy(99, 99)
  expect(s().look.yaw).toBeCloseTo(Math.PI / 3)
  expect(s().look.pitch).toBeCloseTo((35 * Math.PI) / 180)
  s().zoomBy(-5); expect(s().zoom).toBe(0)
})
test('zooming right up to a star opens it', () => {
  useSky.setState({ t: tFor('ibrahim') })
  s().zoomBy(3)
  expect(s().focused).toBe('ibrahim')
})
test('zooming into empty space opens nobody', () => {
  const near = (t: number) => Math.min(...Object.values(positions).map(p => Math.hypot(...p.map((v, i) => v - travelPoint(t)[i]))))
  const empty = Array.from({ length: 101 }, (_, i) => i / 100).find(t => near(t) > 6)
  if (empty === undefined) return s().zoomBy(0.5), expect(s().focused).toBeNull()
  useSky.setState({ t: empty })
  s().zoomBy(3)
  expect(s().focused).toBeNull()
})
test('closing returns to where the visitor was, even after moving between stories', () => {
  useSky.setState({ t: 0.3, zoom: 0.2 })
  s().focus('musa'); expect(s().returnTo).toEqual({ t: 0.3, zoom: 0.2 })
  s().focus('isa'); expect(s().returnTo).toEqual({ t: 0.3, zoom: 0.2 })
  s().release()
  expect(s()).toMatchObject({ t: 0.3, zoom: 0.2, focused: null, returnTo: null })
})
test('a story opened directly closes beside its own star', () => {
  s().focus('khadijah', { direct: true })
  s().release()
  expect(s().t).toBeCloseTo(tFor('khadijah'))
})
test('input during a flight wins, from where the camera is now', () => {
  s().focus('isa'); expect(s().flying).toBe(true)
  s().reportCamera(0.4)
  s().travel(0.01)
  expect(s().flying).toBe(false)
  expect(s().focused).toBeNull()
  expect(s().t).toBeCloseTo(0.41)
})
test('a settled story is not closed by a stray scroll', () => {
  s().focus('isa'); s().land(); s().travel(0.1)
  expect(s().focused).toBe('isa')
})
test('reduced motion never flies', () => {
  useSky.setState({ reducedMotion: true })
  s().focus('isa'); expect(s().flying).toBe(false)
})
test('back to the path', () => {
  s().lookBy(0.5, 0.2); s().zoomBy(0.4); s().backToPath()
  expect(s()).toMatchObject({ look: { yaw: 0, pitch: 0 }, zoom: 1 })
})
test('light the path', () => {
  s().lightPath('ismail'); expect(s().litPath).toEqual(['ismail', 'ibrahim', 'nuh', 'adam'])
  s().lightPath('lut'); expect(s().litPath).toEqual([])
  expect(s().lineNote).toMatch(/not (established|set out)/)
})
test('the rest of a pinch does not shut the story it just opened', () => {
  useSky.setState({ t: tFor('ibrahim') })
  for (let i = 0; i < 30; i++) s().zoomBy(0.1)
  expect(s().focused).toBe('ibrahim')
})
test('steps of zoom go from the whole sky to a story, and stop at the far end', () => {
  s().stepZoom(-1); s().stepZoom(-1); expect(s().zoom).toBe(0)
  for (const level of [1, 2, 3]) { s().stepZoom(1); expect(s()).toMatchObject({ zoom: level, focused: null }) }
  s().stepZoom(1); expect(s().focused).toBe('adam')
})
test('coming in from the whole sky leads to the prophet under the finger', () => {
  const { frame } = s()
  const { scale, stretch, y } = wholeView(frame)
  const [px, py] = wholePositions.musa
  s().wholeSky()
  s().zoomBy(1, { x: px * stretch * scale + frame.w / 2, y: (y - py) * scale + frame.h / 2 })
  expect(s()).toMatchObject({ target: 'musa', t: tFor('musa') })
})
test('scrolling from the whole sky comes down to the path first', () => {
  s().wholeSky(); s().travel(0.1)
  expect(s()).toMatchObject({ zoom: 1, t: 0 })
})
test('a path lit from a story is shown from end to end', () => {
  s().focus('ismail'); s().land(); s().lightPath('ismail'); s().release()
  expect(s()).toMatchObject({ zoom: 0, focused: null })
})
