import { expect, type Page, test } from '@playwright/test'
import { people } from '../src/data/people'

const prophets = people.filter(p => p.kind === 'prophet')
const sizes = [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 740, height: 360 }]
const dock = (page: Page) => page.getByRole('navigation', { name: 'Move between prophets' })

/** Names that are cut off by the screen, or sit under the header or the dock. */
const badNames = (page: Page) => page.evaluate(() => {
  const covers = ['.top', '.dock', '.tools', '.zoom'].flatMap(s => [...document.querySelectorAll(s === '.tools' ? '.tools > *' : s)]).map(e => e.getBoundingClientRect()).filter(r => r.width)
  return [...document.querySelectorAll<HTMLElement>('.label')].filter(e => e.style.visibility === 'visible').flatMap(e => {
    const r = (e.querySelector('.label-name') ?? e).getBoundingClientRect()
    const under = covers.some(c => r.left < c.right - 1 && r.right > c.left + 1 && r.top < c.bottom - 1 && r.bottom > c.top + 1)
    return r.left < 0 || r.right > innerWidth || under ? [`${e.textContent} ${under ? 'covered' : 'cut off'}`] : []
  })
})


async function householdNamed(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByTestId('sky')).toHaveAttribute('data-t', /\d/)
  const household = people.filter(p => p.order > 50).map(p => p.id)
  const seen = new Set<string>()
  // Down through the rows under Muhammad ﷺ, then back up a little to one side and the other.
  const go = (key: string, times: number) => Array<string>(times).fill(key)
  const moves = ['End', '+', ...go('ArrowDown', 24), ...go('ArrowRight', 6), ...go('ArrowUp', 24), ...go('ArrowLeft', 12), ...go('ArrowDown', 24)]
  for (const move of moves) {
    await page.keyboard.press(move)
    await page.waitForTimeout(70)
    for (const id of await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-star]')].filter(e => e.style.visibility === 'visible').map(e => e.dataset.star!))) seen.add(id)
  }
  expect(household.filter(id => !seen.has(id))).toEqual([])
}

test('everyone in the household is named', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 640 })
  await householdNamed(page)
})

test('lines say what they mean', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByTestId('sky')).toHaveAttribute('data-t', /\d/)
  await expect(page.locator('[data-line="ibrahim>ismail"]')).toBeVisible()
  await expect(page.locator('[data-line="lut>ibrahim"], [data-line="ibrahim>lut"]')).toContainText('Nephew')
  await page.keyboard.press('+')
  await page.keyboard.press('Home')
  await expect(page.locator('[data-line="adam>hawwa"]')).toHaveText('Wife')
  await expect(page.locator('[data-line="adam>hawwa"]')).toBeVisible()
  await page.locator('[data-line="adam>nuh"]').click()
  await expect(page.getByTestId('line-note')).toContainText('The names between them are not certain.')
})

test.describe('phones', () => {
test.beforeEach(({ isMobile }) => test.skip(!isMobile, 'phones only'))

for (const size of sizes) {
  test(`every prophet is named and in full view at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size)
    await page.emulateMedia({ reducedMotion: 'reduce' }) // moves at once, so each stop can be checked
    await page.goto('/')
    await expect(page.getByTestId('sky')).toHaveAttribute('data-t', /\d/)
    for (const [i, p] of prophets.entries()) {
      await expect(page.locator(`[data-star="${p.id}"]`), p.id).toBeVisible()
      if (i || size.height > 520) await expect(dock(page)).toContainText(`${i + 1} of 25`)
      await page.waitForTimeout(80)
      expect(await badNames(page), `at ${p.id}`).toEqual([])
      // On a phone turned sideways the dock waits until the visitor comes closer.
      if (!i && size.height <= 520) await page.keyboard.press('PageDown')
      else if (i < 24) await dock(page).getByRole('button', { name: /^Next/ }).tap()
    }
    await expect(dock(page).getByRole('button', { name: /^Next/ })).toBeDisabled()
  })
}

test('the dock opens the story, and its buttons are big enough to tap', async ({ page }) => {
  await page.goto('/')
  await dock(page).getByRole('button', { name: 'Next: Idris (AS)' }).tap()
  for (const el of await dock(page).locator('a, button').all()) expect((await el.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await dock(page).getByRole('link', { name: /Idris/ }).tap()
  await expect(page.locator('#who')).toHaveText('Idris (AS)')
})

test('names are never shortened wrongly', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-star="abd-al-muttalib"] .label-name')).toHaveText('Abd al-Muttalib')
  await expect(page.locator('[data-star="hafsah"] .label-name')).toHaveText('Hafsah (RA)')
})

test('names stay clear of the lit path chip', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/p/yusuf/')
  await page.getByRole('button', { name: /^Light the path/ }).tap()
  await expect(page.getByText('Path of Yusuf (AS)')).toBeVisible()
  await page.waitForTimeout(1500)
  expect(await badNames(page)).toEqual([])
})

test('search opens across the screen, and turning the phone keeps names in place', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('searchbox').tap()
  await page.keyboard.type('Noah')
  expect((await page.getByRole('searchbox').boundingBox())!.width).toBeGreaterThan(300)
  await page.locator('.results a').first().tap()
  await expect(page.locator('#who')).toHaveText('Nuh (AS)')
  await page.getByRole('link', { name: 'Close', exact: true }).tap()
  await page.setViewportSize({ width: 740, height: 360 })
  await page.waitForTimeout(1500)
  expect(await badNames(page)).toEqual([])
})

const finger = async (page: Page) => {
  const cdp = await page.context().newCDPSession(page)
  return (type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
}
const starY = (page: Page) => page.evaluate(() => new DOMMatrix(document.querySelector<HTMLElement>('[data-star="idris"]')!.style.transform).m42)
const t = async (page: Page) => Number(await page.getByTestId('sky').getAttribute('data-t'))

test('stars stay under the finger, and stay put while it rests', async ({ page }) => {
  await page.goto('/')
  await dock(page).getByRole('button', { name: /^Next/ }).tap()
  await page.waitForTimeout(2000)
  const before = await starY(page)
  const touch = await finger(page)
  await touch('touchStart', 200, 560)
  // The first step only passes the tap limit; the sky follows from there.
  for (let y = 540; y >= 400; y -= 10) { await touch('touchMove', 200, y); await page.waitForTimeout(16) }
  await page.waitForTimeout(400)
  const moved = before - (await starY(page))
  expect(moved).toBeGreaterThan(115)
  expect(moved).toBeLessThan(165)
  const held = await t(page)
  await page.waitForTimeout(500)
  expect(await t(page)).toBe(held)
  await touch('touchEnd')
  await page.waitForTimeout(300)
  expect(await t(page)).toBe(held)
})

test('two fingers moving apart bring in more people', async ({ page }) => {
  await page.goto('/')
  const sky = page.getByTestId('sky')
  await expect(sky).toHaveAttribute('data-level', '0')
  const cdp = await page.context().newCDPSession(page)
  const fingers = (type: 'touchStart' | 'touchMove', gap: number) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x: 195 - gap, y: 400, id: 1 }, { x: 195 + gap, y: 400, id: 2 }] })
  await fingers('touchStart', 30)
  for (let gap = 34; gap <= 90; gap += 4) await fingers('touchMove', gap)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(sky).not.toHaveAttribute('data-level', '0')
  await expect(page).toHaveURL('/')
})

test('a shaky tap still opens a star', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-star="adam"]')).toBeVisible()
  const box = (await page.locator('[data-star="adam"] .label-name').boundingBox())!
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  const touch = await finger(page)
  await touch('touchStart', x, y)
  for (const d of [3, -2, 3, -1]) await touch('touchMove', x + d, y + d)
  await touch('touchEnd')
  await expect(page.locator('#who')).toHaveText('Adam (AS)')
})

test('a story steps to the next one, and Back returns to the sky', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-star="adam"]')).toBeVisible()
  await dock(page).getByRole('link', { name: /Adam/ }).tap()
  await page.getByRole('link', { name: 'Later: Idris (AS)' }).tap()
  await expect(page.locator('#who')).toHaveText('Idris (AS)')
  await page.goBack()
  await expect(page).toHaveURL('/')
  await expect(page.locator('[data-star="adam"]')).toBeVisible()
})

test('search can be closed by its button', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('searchbox').tap()
  await page.keyboard.type('Musa')
  await page.getByRole('button', { name: 'Close search' }).tap()
  await expect(page.locator('.results')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'List view' })).toBeVisible()
})

test('the title shows before any script runs', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })).newPage()
  await page.goto('http://localhost:4173/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})
})
