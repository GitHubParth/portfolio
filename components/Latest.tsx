import { Rise } from './Reveal'

type Repo = { name: string; html_url: string; description: string | null; language: string | null; pushed_at: string; fork: boolean; size: number }

const USER = 'GitHubParth'
const HIDE = new Set(['portfolio', 'PaRtH'])

async function repos(): Promise<Repo[]> {
  try {
    const r = await fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=30`, {
      headers: { Accept: 'application/vnd.github+json' },
      next: { revalidate: 86400 },
    })
    if (!r.ok) return []
    return ((await r.json()) as Repo[]).filter((x) => !x.fork && x.size > 0 && !HIDE.has(x.name)).slice(0, 6)
  } catch {
    return []
  }
}

/** The six repositories I pushed to last. Read from GitHub once a day. */
export default async function Latest() {
  const list = await repos()
  if (!list.length) return null
  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  return (
    <section className="latest field-turn solid" data-nav="turn">
      <div className="wrap latest-in">
        <Rise as="h2">Latest on GitHub</Rise>
        <ul>
          {list.map((r, i) => (
            <Rise as="li" key={r.name} delay={i * 0.05}>
              <a href={r.html_url} target="_blank" rel="noreferrer">
                <span className="latest-name">{r.name}</span>
                <span>{r.language ?? 'Code'}</span>
                <time dateTime={r.pushed_at}>{day.format(new Date(r.pushed_at))}</time>
              </a>
            </Rise>
          ))}
        </ul>
      </div>
    </section>
  )
}
