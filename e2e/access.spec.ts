import { expect, test } from '@playwright/test'
import { people } from '../src/data/people'

test('the list links everyone and says what is certain', async ({ page }) => {
  await page.goto('/list/')
  await expect(page.getByTestId('sky')).toHaveCount(0)
  for (const p of people) await expect(page.locator(`h3 a[href="/p/${p.id}/"]`)).toHaveCount(1)
  const adnan = page.locator('li', { has: page.locator('h3 a[href="/p/adnan/"]') })
  await expect(adnan).toContainText('Not every name is certain.')
  await expect(page.locator('li', { has: page.locator('h3 a[href="/p/yusuf/"]') })).toContainText('Certain.')
})

test('without WebGL, home is the list', async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith('webgl') ? null : (real as Function).call(this, kind, ...rest)
    } as typeof real
  })
  await page.goto('/')
  await expect(page.getByRole('status')).toContainText('can’t show the 3D sky')
  await page.getByRole('link', { name: 'Nuh (AS)' }).first().click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nuh (AS)')
})

test('losing the 3D view mid-visit shows the list', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-star="adam"]')).toBeVisible()
  await page.evaluate(() => document.querySelector('canvas')!.dispatchEvent(new Event('webglcontextlost', { cancelable: true })))
  await expect(page.getByRole('status')).toHaveText('The 3D view stopped, so here is the list.')
  await expect(page.getByRole('link', { name: 'Adam (AS)' }).first()).toBeVisible()
})

test('reduced motion opens a star without a flight', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const sky = page.getByTestId('sky')
  await expect(sky).toHaveAttribute('data-t', /\d/)
  await sky.evaluate(el => {
    const w = window as unknown as { flew: boolean }
    w.flew = false
    new MutationObserver(() => { if ((el as HTMLElement).dataset.flying === 'true') w.flew = true }).observe(el, { attributes: true })
  })
  await page.getByRole('searchbox').fill('Isa')
  await page.keyboard.press('Enter')
  await expect(sky).toHaveAttribute('data-focused', 'isa')
  expect(await page.evaluate(() => (window as unknown as { flew: boolean }).flew)).toBe(false)
})

test('keyboard alone can search, open and close', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('sky')).toHaveAttribute('data-t', /\d/)
  while (!(await page.getByRole('searchbox').evaluate(e => e === document.activeElement))) await page.keyboard.press('Tab')
  await page.keyboard.type('Jonah')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('article')).toBeFocused()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Yunus (AS)')
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL('/')
})

test('nothing scrolls sideways', async ({ page }) => {
  for (const path of ['/list/', '/p/ibrahim/']) {
    await page.goto(path)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  }
})
