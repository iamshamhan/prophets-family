import { lighter, qualityFor } from '@/lib/quality'
test('small phones get a lighter sky', () => {
  const phone = qualityFor({ width: 390, cores: 4 })
  const desk = qualityFor({ width: 1920, cores: 12 })
  expect(phone.stars).toBeLessThan(desk.stars)
  expect(phone.maxPixelRatio).toBeLessThanOrEqual(2)
  expect([phone.glow, desk.glow]).toEqual(['baked', 'live'])
})
test('a phone on its side is still a phone', () =>
  expect(qualityFor({ width: 844, height: 390, cores: 8 }).glow).toBe('baked'))
test('a slow device steps down, then stays', () => {
  const one = lighter(qualityFor({ width: 390, cores: 4 }))
  expect([one.maxPixelRatio, lighter(one).maxPixelRatio, lighter(lighter(one)).maxPixelRatio]).toEqual([1.5, 1, 1])
})
