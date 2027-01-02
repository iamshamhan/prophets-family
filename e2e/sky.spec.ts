import { expect, type Page, test } from '@playwright/test'
import { people } from '../src/data/people'

const sky = (page: Page) => page.getByTestId('sky')
const star = (page: Page, id: string) => page.locator(`[data-star="${id}"]`)
const t = async (page: Page) => Number(await sky(page).getAttribute('data-t'))
const ready = async (page: Page, path = '/') => { await page.goto(path); await expect(sky(page)).toHaveAttribute('data-t', /\d/) }
const middle = (page: Page) => { const v = page.viewportSize()!; return page.mouse.move(v.width * 0.5, v.height * 0.5) }

test('scrolling travels from Adam to Muhammad', async ({ page }) => {
  await ready(page)
  await expect(star(page, 'adam')).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await expect.poll(() => t(page)).toBeGreaterThan(0)
  await page.keyboard.press('End')
  await expect(star(page, 'fatimah')).toBeVisible()
  for (let i = 0; i < 11; i++) await page.keyboard.press('ArrowUp')
  await expect(star(page, 'muhammad')).toBeVisible()
  await expect(star(page, 'muhammad')).toHaveAccessibleName('Muhammad ﷺ')
})

test('wheel and drag move the view, and it can be restored', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mouse only')
  await ready(page)
  await middle(page)
  await page.mouse.wheel(0, 200)
  await expect.poll(() => t(page)).toBeGreaterThan(0.01)
  const back = page.getByRole('button', { name: 'Back to the path' })
  await expect(back).toHaveCount(0)
  await page.mouse.move(900, 600); await page.mouse.down(); await page.mouse.move(700, 560, { steps: 5 }); await page.mouse.up()
  await back.click()
  await expect(back).toHaveCount(0)
})

test('search finds other spellings and opens the star', async ({ page }) => {
  await ready(page)
  await page.getByRole('searchbox').fill('Moses')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/p\/musa\/$/)
  await expect(sky(page)).toHaveAttribute('data-focused', 'musa')
})

test('the rail names all 25 prophets and opens them', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones have the dock')
  await ready(page)
  const marks = page.getByRole('navigation', { name: 'Prophets in order' }).getByRole('link')
  await expect(marks).toHaveCount(25)
  const prophets = people.filter(p => p.kind === 'prophet')
  for (const [i, p] of prophets.entries()) await expect(marks.nth(i)).toHaveAccessibleName(new RegExp(`^${p.name}`))
  await marks.nth(5).click()
  await expect(sky(page)).toHaveAttribute('data-focused', 'ibrahim')
})

test('the dotted line before Adnan explains itself', async ({ page }) => {
  await ready(page, '/p/adnan/')
  await page.getByRole('link', { name: 'Close' }).click()
  await page.locator('[data-line="ismail>adnan"]').click()
  await expect(page.getByTestId('line-note')).toContainText('Scholars agree Adnan descends from Ismail (AS). The names between them are not certain.')
})

test('scrolling during a flight wins', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone panel covers the sky')
  await ready(page)
  await page.getByRole('link', { name: 'Isa (AS)' }).first().click()
  await expect(sky(page)).toHaveAttribute('data-flying', 'true')
  await page.mouse.move(500, 400)
  await page.mouse.wheel(0, 20)
  await expect(sky(page)).toHaveAttribute('data-flying', 'false')
  await expect(page).toHaveURL('/')
})

test('a swipe travels', async ({ page, isMobile, context }) => {
  test.skip(!isMobile, 'touch only')
  await ready(page)
  const cdp = await context.newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x: 250, y }] })
  await touch('touchStart', 700)
  for (const y of [640, 560, 480, 400]) await touch('touchMove', y)
  await touch('touchEnd')
  await expect.poll(() => t(page)).toBeGreaterThan(0.03)
})
