import { expect, test, type Page } from '@playwright/test'
import { categories, featured, inCategory, projects } from '../content/projects'
import { nav, site } from '../content/site'

const live = (page: Page) => expect(page.locator('.act.is-live')).toBeVisible({ timeout: 20_000 })
const stories = projects.map((p) => `/projects/${p.slug}`)
const pages = ['/', ...nav.map((n) => n.href), ...categories.map((c) => `/work/${c.id}`)]
const sizes = [[320, 640], [390, 844], [768, 1024], [844, 390], [1024, 768], [1920, 1080]]

for (const [width, height] of sizes)
  test(`nothing is wider than the screen at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'the sizes are set here')
    test.setTimeout(240_000)
    await page.setViewportSize({ width, height })
    for (const r of [...pages, ...stories, '/no-such-page']) {
      await page.goto(r)
      if (r === '/') await live(page)
      const out = await page.evaluate(() => {
        const w = document.documentElement.clientWidth
        return {
          scroll: document.documentElement.scrollWidth - w,
          cut: [...document.querySelectorAll('h1,h2,h3,p,a,button,dd,li')]
            .filter((e) => { const b = e.getBoundingClientRect(); return b.width > 2 && (b.right > w + 2 || b.left < -2) && !e.closest('.stage') })
            .map((e) => `${e.tagName}.${e.className}: ${e.textContent?.slice(0, 30)}`),
        }
      })
      expect(out, `${r} at ${width}`).toEqual({ scroll: 0, cut: [] })
    }
  })

test('every page opens without errors, with one title', async ({ page }) => {
  test.setTimeout(180_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(`${page.url()} ${m.text()}`))
  for (const r of [...pages, ...stories]) {
    const res = await page.goto(r)
    expect(res?.status(), r).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    const end = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < end; y += 900) {
      await page.evaluate((v) => scrollTo(0, v), y)
      await page.waitForTimeout(40)
    }
  }
  expect(errors).toEqual([])
})

test('each featured project can be reached from the index and opens its story', async ({ page }) => {
  await page.goto('/')
  await live(page)
  await page.locator('.hero-copy .button').click()
  for (const p of featured) {
    await page.locator('.work-index button', { hasText: p.short }).click()
    await expect(page.locator('.work.on h3')).toHaveText(p.name, { timeout: 8000 })
  }
  await page.locator('.work.on .button').click()
  await expect(page).toHaveURL(new RegExp(featured.at(-1)!.slug))
  await expect(page.locator('h1')).toHaveText(featured.at(-1)!.name)
})

test('the cord turns the light on and the choice is kept', async ({ page }) => {
  await page.goto('/work')
  await page.locator('.cord').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  const b = (await page.locator('.cord').boundingBox())!
  await page.mouse.move(b.x + b.width / 2, b.y + b.height - 14)
  await page.mouse.down()
  await page.mouse.move(b.x + b.width / 2, b.y + b.height + 60, { steps: 8 })
  await page.mouse.up()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('the navigation opens every page at its top, and the curtain lifts', async ({ page, isMobile }) => {
  await page.goto('/')
  await live(page)
  for (const n of nav) {
    await page.evaluate(() => scrollTo(0, 500))
    await page.waitForTimeout(250)
    await page.evaluate(() => scrollTo(0, 0))
    await page.waitForTimeout(400)
    if (isMobile) {
      await page.locator('.nav-menu').click()
      await page.locator('#menu a', { hasText: n.label }).click()
    } else await page.locator('.nav-links a', { hasText: n.label }).click()
    await expect(page).toHaveURL(new RegExp(`${n.href}$`))
    await expect(page.locator('#menu')).toHaveCount(0)
    await expect(page.locator('.page-rift')).toBeHidden({ timeout: 6000 })
    expect(await page.evaluate(() => scrollY)).toBeLessThan(4)
  }
  await page.goBack()
  await expect(page).toHaveURL(/about$/)
  await expect(page.locator('h1')).toHaveText('I’m Parth')
})

test('the four rooms lead to their pages', async ({ page }) => {
  for (const c of categories) {
    await page.goto('/')
    await live(page)
    const room = page.locator(`.room[href="/work/${c.id}"]`)
    await room.scrollIntoViewIfNeeded()
    await room.click()
    await expect(page.locator('h1')).toHaveText(c.name)
    await expect(page.locator('.card')).toHaveCount(inCategory(c.id).length)
  }
})

test('the wall filters, and a sleeve opens its story', async ({ page }) => {
  await page.goto('/work')
  await expect(page.locator('.sleeve')).toHaveCount(projects.length)
  for (const c of categories) {
    await page.locator('.filters button', { hasText: c.name }).click()
    await expect(page.locator('.sleeve')).toHaveCount(inCategory(c.id).length)
  }
  const first = inCategory(categories.at(-1)!.id)[0]
  await page.locator('.sleeve').first().click()
  await expect(page).toHaveURL(new RegExp(`/projects/${first.slug}$`))
})

test('every picture a project names is there', async ({ request }) => {
  for (const p of projects) for (const src of [p.image, p.second?.src]) if (src) expect((await request.get(src)).status(), src).toBe(200)
})

test('one tap travels the whole way', async ({ page }) => {
  await page.goto('/process')
  await page.waitForTimeout(600)
  await page.getByRole('button', { name: 'I’ll be there' }).click()
  await expect(page.locator('.stop[data-on]')).toHaveCount(6, { timeout: 12_000 })
})

test('contact opens an email to the right address', async ({ page }) => {
  await page.goto('/contact')
  await expect(page.locator('.address')).toHaveAttribute('href', new RegExp(`^mailto:${site.email}`))
})

test('with reduced motion everything is a plain, readable page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.waitForTimeout(1200)
  await expect(page.locator('.act.is-live')).toHaveCount(0)
  for (const p of featured) await expect(page.locator('.work h3', { hasText: p.name })).toBeVisible()
  await page.locator('.room').first().click()
  await expect(page.locator('h1')).toHaveText(categories[0].name)
})

test('old addresses still lead somewhere', async ({ page }) => {
  for (const old of ['/about', '/skills', '/work', '/blog']) expect((await page.goto(old))?.status()).toBe(200)
})

for (const [width, height] of [[1896, 913], [1440, 700], [1280, 620], [1920, 1080], [1366, 768]])
  test(`the name and the words under it do not touch at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await page.waitForTimeout(1500)
    const gap = await page.evaluate(() => {
      const name = document.querySelector('.half-2')!
      const letters = name.getBoundingClientRect().top + parseFloat(getComputedStyle(name).fontSize) * 0.69
      return document.querySelector('.hero-copy')!.getBoundingClientRect().top - letters
    })
    expect(gap).toBeGreaterThan(24)
    expect(gap).toBeLessThan(80)
  })
