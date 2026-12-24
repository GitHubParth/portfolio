import type { MetadataRoute } from 'next'
import { categories, projects } from '@/content/projects'
import { nav, site } from '@/content/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', ...nav.map((n) => n.href), ...categories.map((c) => `/work/${c.id}`), ...projects.map((p) => `/projects/${p.slug}`)].map((path) => ({
    url: site.url + path,
  }))
}
