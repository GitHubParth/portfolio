import type { Metadata } from 'next'
import type { Project } from '@/content/projects'
import { site, tools } from '@/content/site'

const card = { url: '/og.png', width: 1200, height: 630, alt: `${site.name}, full-stack developer` }

/** The tags for one page. Next.js replaces nested tags whole, so each page gets the full set. */
export function meta({ title, description, path, image }: { title?: string; description: string; path: string; image?: { url: string; alt?: string } }): Metadata {
  const full = title ? `${title} | ${site.name}` : site.title
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
    openGraph: { type: 'website', locale: 'en_IN', siteName: site.name, title: full, description, url: path, images: [image ?? card] },
    twitter: { card: 'summary_large_image', title: full, description, images: [image?.url ?? card.url] },
  }
}

const at = (path: string) => site.url + path
const me = { '@id': at('/#person') }

export const person = {
  '@type': 'Person',
  ...me,
  name: site.name,
  givenName: site.first,
  familyName: site.last,
  url: at('/'),
  image: at(site.portrait.src),
  jobTitle: 'Full-stack developer',
  description: site.description,
  address: { '@type': 'PostalAddress', addressCountry: 'IN' },
  knowsAbout: [...tools.see, ...tools.behind],
  sameAs: site.social.map((s) => s.href),
}

export const website = {
  '@type': 'WebSite',
  '@id': at('/#website'),
  name: site.name,
  alternateName: `${site.name} portfolio`,
  url: at('/'),
  description: site.description,
  inLanguage: 'en',
  publisher: me,
}

export const profile = { '@type': 'ProfilePage', '@id': at('/about#page'), url: at('/about'), name: `About ${site.name}`, isPartOf: { '@id': website['@id'] }, mainEntity: person }

export const projectData = (p: Project) => [
  {
    '@type': 'CreativeWork',
    name: p.name,
    description: p.summary,
    url: at(`/projects/${p.slug}`),
    image: p.image && at(p.image),
    // Several of these were team projects, so "contributor" and not "author".
    contributor: { ...me, '@type': 'Person', name: site.name, url: at('/') },
  },
  {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Work', item: at('/work') },
      { '@type': 'ListItem', position: 2, name: p.name, item: at(`/projects/${p.slug}`) },
    ],
  },
]
