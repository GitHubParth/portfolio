'use client'
import { motion, useScroll, useTransform } from 'framer-motion'
import Link from 'next/link'
import { useRef } from 'react'
import type { Project } from '@/content/projects'
import { useReduced } from '@/lib/motion'
import Cover from './Cover'

function Card({ p, i, last }: { p: Project; i: number; last: boolean }) {
  const ref = useRef<HTMLLIElement>(null)
  const reduced = useReduced()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9])
  const lift = useTransform(enter, [0, 1], [90, 0])
  return (
    <li ref={ref} className="card-slot">
      <motion.article className={`card card-${i % 3}`} style={reduced || last ? undefined : { scale }}>
        <div className="card-words">
          <h2>{p.name}</h2>
          <p className="card-kind">{p.kind}, {p.year}</p>
          <p>{p.summary}</p>
          <p className="work-links">
            <Link className="button" href={`/projects/${p.slug}`} aria-label={`Read about ${p.name}`}>Read the story</Link>
            {p.links?.[0] && <a className="link" href={p.links[0].href} target="_blank" rel="noreferrer">{p.links[0].label}</a>}
          </p>
        </div>
        <motion.div className="card-picture" style={reduced ? undefined : { y: lift }}>
          <Cover p={p} sizes="(max-width: 760px) 100vw, 56vw" />
        </motion.div>
      </motion.article>
    </li>
  )
}

/** Projects laid one over another, each held while the next arrives. */
export default function Stack({ items }: { items: Project[] }) {
  return <ol className="cards wrap">{items.map((p, i) => <Card key={p.slug} p={p} i={i} last={i === items.length - 1} />)}</ol>
}
