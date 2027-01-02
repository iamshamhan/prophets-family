import { HEIGHT, positions, tFor } from '@/lib/layout'
import { levelOf } from '@/lib/tiers'
import { initialSky, useSky } from '@/state/sky'

const s = () => useSky.getState()
beforeEach(() => useSky.setState({ ...initialSky }))

test('limits hold for extreme input', () => {
  s().zoomBy(1)
  s().pan(999, 999); expect(s().t).toBeLessThanOrEqual(1.1); expect(s().x).toBeLessThanOrEqual(16)
  s().pan(-999, -999); expect(s().t).toBeGreaterThanOrEqual(-0.1); expect(s().x).toBeGreaterThanOrEqual(-16)
  s().zoomBy(-5); expect(s()).toMatchObject({ x: 0, zoom: 0 })
})
test('the whole tree stays put', () => {
  const { t } = s()
  s().pan(5, 5)
  expect(s().x).toBeCloseTo(0)
  s().pan(-5, -5)
  expect(Math.abs(s().t - t)).toBeLessThan(0.05)
})
test('the buttons go one step of detail at a time, then open the story', () => {
  const levels = [0, 1, 2, 3].map(() => { const l = levelOf(s().zoom); s().stepZoom(1); return l })
  expect(levels).toEqual([0, 1, 2, 3])
  expect(s().focused).not.toBeNull()
})
test('the buttons come closer to someone, not to empty sky', () => {
  for (const id of ['yunus', 'isa', 'lut']) {
    useSky.setState({ ...initialSky, zoom: 1, x: positions[id][0] + 0.7, t: tFor(id) + 0.02 })
    s().stepZoom(1)
    expect(s().here).toBe(id)
    expect(s().x).toBeCloseTo(positions[id][0], 0)
  }
})
test('coming closer to a chosen prophet stays with that prophet', () => {
  s().moveTo('muhammad')
  s().stepZoom(1); expect(s().here).toBe('muhammad')
  s().stepZoom(1); expect(s().here).toBe('muhammad')
  s().stepZoom(1); expect(s().focused).toBe('muhammad')
})
test('stepping to a prophet comes in from the whole tree', () => {
  s().moveTo('nuh')
  expect(s()).toMatchObject({ here: 'nuh', zoom: 1 })
  s().moveTo('isa')
  expect(s().here).toBe('isa')
})
test('zooming right up to a star opens it', () => {
  useSky.setState({ zoom: 3, x: positions.ibrahim[0], t: tFor('ibrahim') })
  s().zoomBy(1)
  expect(s().focused).toBe('ibrahim')
})
test('zooming into empty space opens nobody', () => {
  useSky.setState({ zoom: 3, x: -6, t: 15 / HEIGHT })
  s().zoomBy(1)
  expect(s().focused).toBeNull()
})
test('closing returns to where the visitor was, even after moving between stories', () => {
  const was = { x: 1, t: 0.5, zoom: 1.2 }
  useSky.setState(was)
  s().focus('musa'); expect(s().returnTo).toEqual(was)
  s().focus('isa'); expect(s().returnTo).toEqual(was)
  s().release()
  expect(s()).toMatchObject({ ...was, focused: null, returnTo: null })
})
test('a story opened directly closes beside its own star', () => {
  s().focus('khadijah', { direct: true })
  s().release()
  expect(s().t).toBeCloseTo(tFor('khadijah'))
  expect(levelOf(s().zoom)).toBeGreaterThan(0)
})
test('input during a flight wins, from where the camera is now', () => {
  s().focus('isa'); expect(s().flying).toBe(true)
  s().reportCamera({ x: 3, t: 0.4, zoom: 1.5 })
  s().pan(0.1, 0)
  expect(s().flying).toBe(false)
  expect(s().focused).toBeNull()
  expect(s().x).toBeCloseTo(3.1)
  expect(s().zoom).toBe(1.5)
})
test('a settled story is not closed by a drag', () => {
  s().focus('isa'); s().land(); s().pan(1, 1)
  expect(s().focused).toBe('isa')
})
test('reduced motion never flies', () => {
  useSky.setState({ reducedMotion: true })
  s().focus('isa'); expect(s().flying).toBe(false)
})
test('back to the whole tree', () => {
  s().zoomBy(2); s().pan(3, 3); s().wholeTree()
  expect(s()).toMatchObject({ x: 0, zoom: 0 })
})
test('light the path', () => {
  s().lightPath('ismail'); expect(s().litPath).toEqual(['ismail', 'ibrahim', 'nuh', 'adam'])
  s().lightPath('lut'); expect(s().litPath).toEqual([])
  expect(s().lineNote).toMatch(/not (established|set out)/)
})
test('a lit path is then seen on the whole tree', () => {
  useSky.setState({ zoom: 2 })
  s().focus('yusuf'); s().lightPath('yusuf'); s().release()
  expect(s().zoom).toBe(0)
  expect(s().litPath).toContain('adam')
})
test('the rest of a pinch does not shut the story it just opened', () => {
  useSky.setState({ zoom: 1, x: positions.ibrahim[0], t: tFor('ibrahim') })
  for (let i = 0; i < 40; i++) s().zoomBy(0.1)
  expect(s().focused).toBe('ibrahim')
})
