import Link from 'next/link'
import { featured, projects } from '@/content/projects'
import { nav, site } from '@/content/site'
import { LocalTime, ToTop } from './FootBits'
import FootName from './FootName'

/** What the hidden half of the name is made of. */
const words = [...new Set(projects.flatMap((p, i) => [p.name, p.stack[i % p.stack.length]]))]

export default function Footer() {
  return (
    <footer className="foot field-turn solid" data-nav="turn">
      <div className="wrap foot-top">
        <nav className="foot-pages" aria-label="Footer">
          <ul>
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href}>
                  <span className="cut" data-word={n.label}><span>{n.label}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="foot-list">
          <h2>Selected work</h2>
          <ul>
            {featured.map((p) => <li key={p.slug}><Link href={`/projects/${p.slug}`}>{p.name}</Link></li>)}
          </ul>
        </div>
        <div className="foot-list">
          <h2>Elsewhere</h2>
          <ul>
            {site.social.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noreferrer me">{s.label}</a></li>)}
          </ul>
        </div>
        <div className="foot-write">
          <h2>Write to me</h2>
          <a className="link" href={`mailto:${site.email}`}>{site.email}</a>
        </div>
      </div>
      <div className="wrap">
        <FootName name={site.name} words={words} />
      </div>
      <div className="wrap foot-row">
        <p>© {new Date().getFullYear()} {site.name}</p>
        <LocalTime />
        <ToTop />
      </div>
    </footer>
  )
}
