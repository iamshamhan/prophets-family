import { expect, type Page, test } from '@playwright/test'
import { people } from '../src/data/people'

const prophets = people.filter(p => p.kind === 'prophet')
const sizes = [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 740, height: 360 }]
const dock = (page: Page) => page.getByRole('navigation', { name: 'Move between prophets' })

/** Names that are cut off by the screen, or sit under the header or the dock. */
const badNames = (page: Page) => page.evaluate(() => {
  const covers = ['.top', '.dock', '.tools'].flatMap(s => [...document.querySelectorAll(s === '.tools' ? '.tools > :not(.zoom)' : s)]).map(e => e.getBoundingClientRect()).filter(r => r.width)
  return [...document.querySelectorAll<HTMLElement>('.label')].filter(e => e.style.visibility === 'visible').flatMap(e => {
    const r = (e.querySelector('span:last-child') ?? e).getBoundingClientRect()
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
  await expect(page.locator('[data-star="abd-al-muttalib"]')).toHaveText('Abd al-Muttalib')
  await expect(page.locator('[data-star="hafsah"]')).toHaveText('Hafsah (RA)')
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
})
