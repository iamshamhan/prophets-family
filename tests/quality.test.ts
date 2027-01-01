import { qualityFor } from '@/lib/quality'
test('small phones get a lighter sky', () => {
  const phone = qualityFor({ width: 390, cores: 4 })
  const desk = qualityFor({ width: 1920, cores: 12 })
  expect(phone.stars).toBeLessThan(desk.stars)
  expect(phone.maxPixelRatio).toBeLessThanOrEqual(1.5)
  expect([phone.glow, desk.glow]).toEqual([false, true])
})
