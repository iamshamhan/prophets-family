import { HEIGHT, positions, stops, tFor } from '@/lib/layout'
import { fit, keepInView, scaleAt, zoomAround, zoomFor } from '@/lib/view'

const frames = [{ w: 1280, h: 800 }, { w: 390, h: 844 }, { w: 360, h: 640 }, { w: 740, h: 360 }]

test.each(frames)('zoomed out, every prophet is on the screen at $w x $h', frame => {
  const { stretch, whole, drop } = fit(frame)
  const c = keepInView(frame, { x: 9, t: 0.1, zoom: 0 })
  for (const id of stops) {
    const x = frame.w / 2 + (positions[id][0] - c.x) * stretch * whole
    const y = frame.h / 2 + drop - (positions[id][1] - c.t * HEIGHT) * whole
    expect(x, id).toBeGreaterThan(0); expect(x, id).toBeLessThan(frame.w)
    expect(y, id).toBeGreaterThan(50); expect(y, id).toBeLessThan(frame.h)
  }
})
test.each(frames)('each step is closer, and a pinch matches it at $w x $h', frame => {
  for (const z of [0, 1, 2]) {
    const times = scaleAt(frame, z + 1) / scaleAt(frame, z)
    expect(times).toBeGreaterThan(1.3)
    expect(zoomFor(frame, z, times)).toBeCloseTo(1)
  }
})
test.each(frames)('closer in, every prophet can be brought near the middle at $w x $h', frame => {
  for (const id of stops) {
    const c = keepInView(frame, { x: positions[id][0], t: tFor(id), zoom: 1 })
    expect(Math.abs(c.t - tFor(id)) * HEIGHT * scaleAt(frame, 1)).toBeLessThan(frame.h * 0.25)
  }
})
test('zooming keeps the point under the mouse still', () => {
  const frame = frames[0]
  const at = { x: 800, y: 300 }
  const { stretch, drop } = fit(frame)
  const under = (p: { x: number; t: number; zoom: number }) => {
    const s = scaleAt(frame, p.zoom)
    return [p.x + (at.x - 640) / s / stretch, p.t * HEIGHT - (at.y - 400 - drop) / s]
  }
  const before = { x: 2, t: 0.5, zoom: 1.5 }
  const after = under(zoomAround(frame, before, 2.3, at))
  under(before).forEach((v, i) => expect(after[i]).toBeCloseTo(v))
})
