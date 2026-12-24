import { expect, test } from '@playwright/test'
import { featured } from '../content/projects'
import { site } from '../content/site'

test('the footer reaches every page, the work and me', async ({ page }) => {
  await page.goto('/about')
  const foot = page.locator('footer.foot')
  await foot.scrollIntoViewIfNeeded()
  await expect(foot.locator('.foot-name')).toHaveText(site.name)
  await expect(foot.locator('.foot-name[data-ready]')).toBeAttached()
  await expect(foot.getByText(/It’s .+ in India/)).toBeAttached()
  for (const p of featured) await expect(foot.getByRole('link', { name: p.name })).toHaveAttribute('href', `/projects/${p.slug}`)
  for (const s of site.social) await expect(foot.getByRole('link', { name: s.label })).toHaveAttribute('href', s.href)
  await expect(foot.getByRole('link', { name: site.email })).toHaveAttribute('href', `mailto:${site.email}`)
  await foot.getByRole('link', { name: 'Process', exact: true }).click()
  await expect(page).toHaveURL(/\/process$/)
})

for (const width of [320, 390, 768, 1440])
  test(`the footer stays inside its margins at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/about')
    await expect(page.locator('.foot-name[data-ready]')).toBeAttached()
    const over = await page.locator('footer.foot').evaluate((f) =>
      [...f.querySelectorAll('a, button, canvas, h2')].filter((e) => {
        const r = e.getBoundingClientRect()
        return r.left < 8 || r.right > innerWidth - 8
      }).map((e) => e.textContent),
    )
    expect(over).toEqual([])
  })
