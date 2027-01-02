import { expect, type Page, test } from '@playwright/test'
import { people } from '../src/data/people'

const prophets = people.filter(p => p.kind === 'prophet')
const sizes = [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 740, height: 360 }]
const dock = (page: Page) => page.getByRole('navigation', { name: 'Move between prophets' })

/** Names that are cut off by the screen, or sit under the header or the dock. */
const badNames = (page: Page) => page.evaluate(() => {
  const covers = [...document.querySelectorAll('.top, .dock, .tools > *')].map(e => e.getBoundingClientRect()).filter(r => r.width)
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
  await page.keyboard.press('End')
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(120)
    for (const id of await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-star]')].filter(e => e.style.visibility === 'visible').map(e => e.dataset.star!))) seen.add(id)
    await page.keyboard.press('ArrowUp')
  }
  expect(household.filter(id => !seen.has(id))).toEqual([])
}

test('everyone in the household is named', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 640 })
  await householdNamed(page)
})

for (const size of [...sizes, { width: 1280, height: 800 }]) {
  test(`zoomed out, exactly the 25 prophets are in one view at ${size.width}x${size.height}`, async ({ page, isMobile }) => {
    test.skip(isMobile !== size.width < 800, 'one kind of screen each')
    await page.setViewportSize(size)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.getByTestId('sky')).toHaveAttribute('data-t', /\d/)
    await page.getByRole('button', { name: 'Move further away' }).click()
    await expect(page.getByTestId('level')).toContainText('The 25 prophets')
    await page.waitForTimeout(1500)
    const named = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-star]')].filter(e => e.style.visibility === 'visible').map(e => e.dataset.star!))
    expect(named.sort()).toEqual(prophets.map(p => p.id).sort())
    expect(await badNames(page)).toEqual([])
  })
}

test('wives are named under the prophet, and belong to him', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByTestId('sky')).toHaveAttribute('data-t', /\d/)
  const bottomOf = async (id: string) => { const b = (await page.locator(`[data-star="${id}"] .label-name`).boundingBox())!; return b.y + b.height }
  for (const [id, wives, presses] of [['adam', ['hawwa'], 0], ['ibrahim', ['sarah', 'hajar'], 17]] as const) {
    for (let i = 0; i < presses; i++) await page.keyboard.press('ArrowDown')
    for (const wife of wives) {
      await expect(page.locator(`[data-star="${wife}"]`)).toBeVisible()
      await expect(page.locator(`[data-star="${wife}"]`)).toHaveAccessibleName(/, wife of /)
      expect(await bottomOf(wife)).toBeGreaterThan(await bottomOf(id))
    }
  }
})

test('each step closer shows more, and then opens the story', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByTestId('sky')).toHaveAttribute('data-t', /\d/)
  const closer = page.getByRole('button', { name: 'Move closer' })
  await page.getByRole('button', { name: 'Move further away' }).click()
  await expect(page.locator('[data-star="hawwa"]')).toBeHidden()
  await closer.click()
  await expect(page.locator('[data-star="hawwa"]')).toBeVisible()
  await closer.click()
  await expect(page.getByTestId('level')).toContainText('Everyone')
  await closer.click()
  await expect(page.locator('[data-star="adam"] .label-short')).toBeVisible()
  await closer.click()
  await expect(page.locator('#who')).toHaveText('Adam (AS)')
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
      await expect(dock(page)).toContainText(`${i + 1} of 25`)
      await page.waitForTimeout(80)
      expect(await badNames(page), `at ${p.id}`).toEqual([])
      if (i < 24) await dock(page).getByRole('button', { name: /^Next/ }).tap()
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
const starY = (page: Page) => page.evaluate(() => new DOMMatrix(document.querySelector<HTMLElement>('[data-star="nuh"]')!.style.transform).m42)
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

test('a slightly slanted swipe does not turn the view', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('sky')).toHaveAttribute('data-t', /\d/)
  const touch = await finger(page)
  await touch('touchStart', 200, 560)
  for (let i = 1; i <= 12; i++) await touch('touchMove', 200 + i * 5, 560 - i * (i % 3 ? 12 : 11))
  await touch('touchEnd')
  expect(await t(page)).toBeGreaterThan(0.01)
  await expect(page.getByRole('button', { name: 'Back to the path' })).toHaveCount(0)
})

test('a shaky tap still opens a star', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('sky')).toHaveAttribute('data-t', /\d/)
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
