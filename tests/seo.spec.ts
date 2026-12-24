import { expect, test } from '@playwright/test'
import { site } from '../content/site'

test('every address in the sitemap has its own complete tags', async ({ page, request, isMobile }) => {
  test.skip(isMobile, 'the tags are the same on a phone')
  test.setTimeout(120_000)
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${site.url}/sitemap.xml`)
  const urls = [...(await (await request.get('/sitemap.xml')).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
  expect(urls.length).toBeGreaterThan(30)
  const titles = new Set<string>(), texts = new Set<string>()
  await page.route(/\.(webp|png|woff2|js)|_next\/image/, (r) => r.abort())
  for (const url of urls) {
    expect(url.startsWith(site.url)).toBe(true)
    await page.goto(url.slice(site.url.length) || '/')
    const get = (s: string, a = 'content') => page.locator(s).getAttribute(a)
    const title = await page.title()
    const text = (await get('meta[name=description]'))!
    expect(title, url).toContain(site.name)
    expect(text, url).toContain(site.name)
    expect(new URL((await get('link[rel=canonical]', 'href'))!).href).toBe(new URL(url).href)
    expect(await get('meta[name=robots]')).toContain('index, follow')
    expect(await get('meta[property="og:title"]')).toBe(title)
    expect(new URL((await get('meta[property="og:url"]'))!).href).toBe(new URL(url).href)
    const image = (await get('meta[property="og:image"]'))!
    expect((await request.get(image.replace(site.url, ''))).status(), image).toBe(200)
    for (const j of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(j)
    titles.add(title)
    texts.add(text)
  }
  expect(titles.size).toBe(urls.length)
  expect(texts.size).toBe(urls.length)
})

test('a missing page is kept out of search', async ({ page }) => {
  expect((await page.goto('/no-such-page'))?.status()).toBe(404)
  await expect(page.locator('meta[name=robots]').first()).toHaveAttribute('content', /noindex/)
  await expect(page.locator('meta[content^="index"]')).toHaveCount(0)
  await expect(page.locator('link[rel=canonical]')).toHaveCount(0)
})
