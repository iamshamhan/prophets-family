import { expect, test } from '@playwright/test'

const t = async (page: import('@playwright/test').Page) => Number(await page.getByTestId('sky').getAttribute('data-t'))

test('a star opens its story, and closing returns to the same place', async ({ page }) => {
  await page.goto('/')
  const star = page.locator('[data-star="ibrahim"]')
  await expect(page.getByTestId('sky')).toHaveAttribute('data-t', /\d/)
  await page.keyboard.press('+')
  await page.keyboard.press('ArrowDown')
  await expect(star).toBeVisible()
  const before = await t(page)
  await star.click()
  await expect(page).toHaveURL(/\/p\/ibrahim\/$/)
  const panel = page.getByRole('article')
  await expect(panel.getByRole('heading', { level: 1 })).toHaveText('Ibrahim (AS)')
  await expect(panel).toContainText('إبراهيم')
  await expect(panel).toContainText('Draft: awaiting scholar review')
  await expect(panel.getByRole('link', { name: 'Quran 14:37' })).toBeVisible()
  await expect(panel).toContainText('Sahih al-Bukhari 3364 (Sahih)')
  await expect(panel).toContainText(/Noor International Center, version 1\.1\.2, from QuranEnc\.com/)
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL('/')
  expect(Math.abs((await t(page)) - before)).toBeLessThan(0.01)
  await expect(star).toBeFocused()
})

test('a shared link opens directly, and Close and Back never trap', async ({ page }) => {
  await page.goto('/p/khadijah/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Khadijah bint Khuwaylid (RA)')
  await expect(page.getByTestId('sky')).toHaveAttribute('data-focused', 'khadijah')
  await page.getByRole('link', { name: 'Close' }).click()
  await expect(page).toHaveURL('/')
  await expect.poll(() => t(page)).toBeGreaterThan(0.85)
  await page.goBack()
  await expect(page).toHaveURL(/khadijah/)
  await page.getByRole('link', { name: 'Close' }).click()
  await expect(page).toHaveURL('/')
})

test('a small star has no empty sections', async ({ page }) => {
  await page.goto('/p/qusayy/')
  const headings = await page.getByRole('article').getByRole('heading', { level: 2 }).allTextContents()
  expect(headings).toEqual(['Family', 'Sources'])
})

test('previous, next and family links move between stars', async ({ page }) => {
  await page.goto('/p/adam/')
  const steps = page.getByRole('navigation', { name: 'Previous and next prophet' })
  await expect(steps.getByText('Previous')).toHaveCount(0)
  await steps.getByRole('link', { name: /Idris/ }).click()
  await expect(page.getByTestId('sky')).toHaveAttribute('data-focused', 'idris')
  await page.goto('/p/muhammad/')
  await expect(steps.getByText('Next')).toHaveCount(0)
  await page.getByRole('article').getByRole('link', { name: 'Fatimah (RA)' }).click()
  await expect(page.getByTestId('sky')).toHaveAttribute('data-focused', 'fatimah')
})

test('Isa has a mother and no father', async ({ page }) => {
  await page.goto('/p/isa/')
  await expect(page.getByRole('article')).toContainText('None. He was born by the command of Allah.')
})

test('the path back to Adam lights up', async ({ page }) => {
  await page.goto('/p/yusuf/')
  await page.getByRole('button', { name: 'Light the path to Adam (AS)' }).click()
  await expect(page.locator('[data-star="ibrahim"]')).toHaveAttribute('data-lit', 'true')
  await expect(page.locator('[data-star="ismail"]')).not.toHaveAttribute('data-lit', 'true')
})

test('YouTube loads only after a tap', async ({ page }) => {
  const calls: string[] = []
  await page.route(/youtube|ytimg/, r => { calls.push(r.request().url()); return r.fulfill({ body: 'ok', contentType: 'text/html' }) })
  await page.goto('/p/ayyub/')
  const play = page.getByRole('button', { name: 'Play Test video' })
  await play.scrollIntoViewIfNeeded()
  expect(calls).toEqual([])
  await play.click()
  const box = (await page.locator('.video iframe').boundingBox())!
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(200)
  expect(calls[0]).toContain('/embed/aaaaaaaaaaa')
  await expect(page.getByRole('link', { name: 'Watch on YouTube' })).toBeVisible()
})

test('an unknown person gets a way home', async ({ page }) => {
  await page.goto('/p/nobody/')
  await page.getByRole('link', { name: 'Go to the sky' }).click()
  await expect(page).toHaveURL('/')
})
