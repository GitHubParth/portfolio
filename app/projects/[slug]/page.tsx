import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Cover from '@/components/Cover'
import { Opening, Rise } from '@/components/Reveal'
import JsonLd from '@/components/JsonLd'
import { projects } from '@/content/projects'
import { meta, projectData } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = projects.find((x) => x.slug === slug)
  if (!p) return {}
  return meta({ title: p.name, path: `/projects/${p.slug}`, description: `${p.summary} A project by Parth Padhiar.`, image: p.image && !p.phone ? { url: p.image, alt: p.alt } : undefined })
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const i = projects.findIndex((x) => x.slug === slug)
  if (i < 0) notFound()
  const p = projects[i]
  const next = projects[(i + 1) % projects.length]
  return (
    <>
      <JsonLd graph={projectData(p)} />
      <article>
        <header className="story-head field solid" data-nav="ground">
          <div className="wrap">
            <h1>{p.name}</h1>
            <div className="story-intro">
              <p className="lead">{p.summary}</p>
              <div>
                <p><strong>{p.kind}, {p.year}</strong></p>
                <p>{p.role}</p>
                {p.links && (
                  <p className="work-links">
                    {p.links.map((l, n) => (
                      <a key={l.href} className={n ? 'link' : 'button'} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
                    ))}
                  </p>
                )}
              </div>
            </div>
          </div>
        </header>
        <section className="story-body field-turn solid" data-nav="turn">
          <div className="wrap">
            <Opening className={`story-shot ${p.phone ? 'is-phone' : ''} ${p.image ? '' : 'is-print'}`}>
              <Cover p={p} sizes="100vw" eager />
            </Opening>
            {p.points && (
              <>
                {p.headline && <Rise as="h2">{p.headline}</Rise>}
                <div className="story-points">
                  {p.points.map((x, n) => (
                    <Rise key={x.title} delay={(n % 2) * 0.08}>
                      <h3>{x.title}</h3>
                      <p>{x.body}</p>
                    </Rise>
                  ))}
                </div>
              </>
            )}
            {p.second && (
              <Opening className="story-shot">
                <Cover p={{ ...p, image: p.second.src, alt: p.second.alt, phone: false }} sizes="100vw" />
              </Opening>
            )}
            <div className="story-stack">
              <h2>Built with</h2>
              <ul>{p.stack.map((s, n) => <Rise as="li" key={s} delay={n * 0.04}>{s}</Rise>)}</ul>
            </div>
          </div>
        </section>
      </article>
      <Link className="next field-accent solid" data-nav="accent" href={`/projects/${next.slug}`}>
        <span className="wrap">
          <span className="lead">Next project</span>
          <span className="next-name">{next.name}</span>
        </span>
      </Link>
    </>
  )
}
