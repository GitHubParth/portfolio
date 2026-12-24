import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Stack from '@/components/Stack'
import { categories, inCategory } from '@/content/projects'
import { meta } from '@/lib/seo'

type Props = { params: Promise<{ category: string }> }

export const dynamicParams = false
export const generateStaticParams = () => categories.map((c) => ({ category: c.id }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  const c = categories.find((x) => x.id === category)
  return c ? meta({ title: c.name, path: `/work/${c.id}`, description: `${c.line} Work by Parth Padhiar.` }) : {}
}

export default async function Room({ params }: Props) {
  const { category } = await params
  const i = categories.findIndex((x) => x.id === category)
  if (i < 0) notFound()
  const c = categories[i]
  const next = categories[(i + 1) % categories.length]
  return (
    <>
      <section className="page-head field solid" data-nav="ground">
        <div className="wrap">
          <h1>{c.name}</h1>
          <p className="lead">{c.line}</p>
        </div>
        <Stack items={inCategory(c.id).map((p) => (c.id === 'mobile' && p.onPhone ? { ...p, image: p.onPhone.src, alt: p.onPhone.alt, phone: true } : p))} />
      </section>
      <Link className="next field-accent solid" data-nav="accent" href={`/work/${next.id}`}>
        <span className="wrap">
          <span className="lead">Next room</span>
          <span className="next-name">{next.name}</span>
        </span>
      </Link>
    </>
  )
}
