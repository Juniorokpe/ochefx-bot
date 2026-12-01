import { expect, test } from '@playwright/test'

for (const width of [390, 1440]) {
  test(`core screens render without errors at ${width}px`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width, height: 900 })

    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Intelligent Trading.')

    await page.goto('/app')
    await expect(page.getByRole('heading', { name: 'Markets overview' })).toBeVisible()
    await expect(page.getByRole('note')).toContainText('illustrative sample values')
    // session clock renders only after hydration, so interactions are wired up
    await expect(page.getByText(/Loading session clock/)).toHaveCount(0)
    await page.getByRole('region', { name: 'Market watch' }).getByRole('button', { name: /BTC\/USD/ }).click()
    await expect(page.getByRole('heading', { level: 2, name: 'BTC/USD' })).toBeVisible()
    await page.getByRole('tab', { name: '4H' }).click()
    await expect(page.getByRole('tab', { name: '4H' })).toHaveAttribute('aria-selected', 'true')

    await page.goto('/app/signals')
    await expect(page.getByRole('heading', { name: 'Trading signals' })).toBeVisible()
    await expect(async () => {
      await page.getByRole('tab', { name: 'All history' }).click()
      await expect(page.getByRole('tab', { name: 'All history' })).toHaveAttribute('aria-selected', 'true', { timeout: 500 })
    }).toPass()
    await expect(page.getByText('Stop loss hit').first()).toBeVisible()

    await page.goto('/app/roadmap')
    await expect(page.getByRole('heading', { name: 'Development roadmap' })).toBeVisible()

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    expect(errors).toEqual([])
  })
}

test('PWA manifest and service worker are served', async ({ request }) => {
  const m = await (await request.get('/manifest.webmanifest')).json()
  expect(m.name).toBe('OcheFX Bot')
  expect(m.icons.some((i: { purpose: string }) => i.purpose === 'maskable')).toBe(true)
  expect((await request.get('/sw.js')).ok()).toBe(true)
})
