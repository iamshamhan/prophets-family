import { expect, type Page, test } from '@playwright/test'

const noWebgl = (page: Page) => page.addInitScript(() => {
  const real = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
    return kind.startsWith('webgl') ? null : (real as Function).call(this, kind, ...rest)
  } as typeof real
})

test('the sky comes back after the list', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-star="adam"]')).toBeVisible()
  await page.getByRole('link', { name: 'List view' }).click()
  await expect(page).toHaveURL(/list/)
  await page.waitForTimeout(1500) // the old view lets go of its graphics half a second later
  await page.getByRole('link', { name: 'Open the 3D sky' }).click()
  await expect(page.locator('[data-star="adam"]')).toBeVisible()
  await page.waitForTimeout(1000)
  await expect(page.locator('[data-star="adam"]')).toBeVisible()
})

test('a story opened from the list stays out of 3D and closes back to the list', async ({ page }) => {
  await page.goto('/list/')
  await page.getByRole('link', { name: 'Nuh (AS)' }).first().click()
  await expect(page.locator('#who')).toHaveText('Nuh (AS)')
  await expect(page.getByTestId('sky')).toHaveCount(0)
  await page.getByRole('link', { name: 'Close' }).click()
  await expect(page).toHaveURL(/\/list\/$/)
})

test('a shared story explains itself without WebGL', async ({ page }) => {
  await noWebgl(page)
  await page.goto('/p/nuh/')
  await expect(page.getByRole('status')).toContainText('can’t show the 3D sky')
  await expect(page.getByRole('link', { name: 'See everyone in the list' })).toBeVisible()
})

test('a lost view can be tried again', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-star="adam"]')).toBeVisible()
  await page.evaluate(() => document.querySelector('canvas')!.dispatchEvent(new Event('webglcontextlost', { cancelable: true })))
  await page.getByRole('button', { name: 'Try the 3D sky again' }).click()
  await expect(page.locator('[data-star="adam"]')).toBeVisible()
})

test('search stays usable beside an open story', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone panel covers the sky')
  await page.goto('/p/nuh/')
  await expect(page.getByTestId('sky')).toHaveAttribute('data-focused', 'nuh')
  await page.getByRole('searchbox').click({ timeout: 3000 })
  await page.keyboard.type('Musa')
  await page.keyboard.press('Enter')
  await expect(page.locator('#who')).toHaveText('Musa (AS)')
})

test('closing a story does not steal typing', async ({ page }) => {
  await page.goto('/p/adam/')
  await expect(page.getByTestId('sky')).toHaveAttribute('data-focused', 'adam')
  await page.getByRole('link', { name: 'Close' }).click()
  await page.getByRole('searchbox').click()
  await page.keyboard.type('Musa', { delay: 400 })
  await expect(page.getByRole('searchbox')).toHaveValue('Musa')
})

test('a skip link reaches the story, and hidden stars are out of reach on phones', async ({ page, isMobile }) => {
  await page.goto('/p/nuh/')
  await expect(page.getByTestId('sky')).toHaveAttribute('data-focused', 'nuh')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to story' })).toBeFocused()
  await expect(page.getByRole('main')).toHaveCount(1)
  if (isMobile) await expect(page.locator('.sky-slot')).toHaveAttribute('inert', '')
})

test('uncertain descendants are labelled', async ({ page }) => {
  await page.goto('/p/ibrahim/')
  await expect(page.getByRole('article')).toContainText('scholars differ on some of these links')
})
