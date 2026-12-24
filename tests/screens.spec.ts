import { expect, test } from '@playwright/test'

/** Real screens, from a folded phone to a 4K monitor. */
const screens: [string, number, number][] = [
  ['4K monitor', 3840, 2160], ['ultrawide', 3440, 1440], ['2K monitor', 2560, 1440], ['small laptop', 1280, 640],
  ['tablet on its side', 1024, 768], ['tablet upright', 820, 1180], ['open foldable', 673, 841], ['closed foldable', 344, 882],
  ['oldest closed foldable', 280, 653], ['small phone', 320, 568], ['phone on its side', 844, 390], ['small phone on its side', 667, 375],
]

for (const [name, width, height] of screens)
  test(`the front page fits a ${name}, ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.locator('.act.is-live')).toBeAttached()
    await page.waitForTimeout(1500)
    const hero = await page.evaluate(() => {
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect()
      const name = document.querySelector('.half-2')!
      // Where the letters end; the box around them is a little taller.
      const letters = name.getBoundingClientRect().top + parseFloat(getComputedStyle(name).fontSize) * 0.69
      return { gap: box('.hero-copy').top - letters, below: box('.hero-copy').bottom - innerHeight, wide: document.documentElement.scrollWidth - innerWidth }
    })
    expect(hero.gap).toBeGreaterThan(8)
    // Beside the portrait, the words stay right under the name.
    if (width > height && height > 520) expect(hero.gap).toBeLessThan(width > 1920 ? 140 : 80)
    expect(hero.below).toBeLessThanOrEqual(0)
    expect(hero.wide).toBeLessThanOrEqual(0)

    await page.evaluate(() => scrollTo(0, document.getElementById('p-whatsapp-gateway')!.getBoundingClientRect().top + scrollY))
    await expect(page.locator('.work.on h3')).toHaveText('WhatsApp Gateway')
    await page.waitForTimeout(900)
    const stage = await page.evaluate(() => {
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect()
      const words = box('.work.on .work-words')
      return { top: words.top - box('.nav-mark').bottom, bottom: box('.work-index').top - words.bottom }
    })
    expect(stage.top).toBeGreaterThan(-4)
    expect(stage.bottom).toBeGreaterThan(-4)
  })
