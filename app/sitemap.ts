import type { MetadataRoute } from 'next'
import { categories, projects } from '@/content/projects'
import { nav, site } from '@/content/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', ...nav.map((n) => n.href), ...categories.map((c) => `/work/${c.id}`)]
  return [
    ...pages.map((path) => ({ url: site.url + path })),
    ...projects.map((p) => ({ url: `${site.url}/projects/${p.slug}`, images: p.image ? [site.url + p.image] : undefined })),
  ]
}
