'use client'
import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { useState } from 'react'
import { categories, projects, type Category } from '@/content/projects'
import Cover from './Cover'

const spring = { type: 'spring', stiffness: 220, damping: 26 } as const

function Disc({ id, name }: { id: string; name: string }) {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true">
      <circle r="100" fill="var(--vinyl)" />
      {[92, 84, 76, 68, 60, 52].map((r) => (
        <circle key={r} r={r} fill="none" stroke="var(--groove)" strokeWidth="1.6" strokeDasharray={`${r * 1.7} ${r * 0.4}`} />
      ))}
      <circle r="38" fill="var(--pine)" />
      <path id={`arc-${id}`} d="M-26 0A26 26 0 0 1 26 0" fill="none" />
      <text fontSize="8" fontWeight="600" fill="var(--paper)" textAnchor="middle">
        <textPath href={`#arc-${id}`} startOffset="50%">{name}</textPath>
      </text>
      <circle r="4" fill="var(--ground)" />
    </svg>
  )
}

/** Everything I have made, kept like records: point at one and it slides out of its sleeve. */
export default function Wall() {
  const [only, setOnly] = useState<Category | null>(null)
  const shown = only ? projects.filter((p) => p.in.includes(only)) : projects
  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        {[{ id: null, name: 'Everything' }, ...categories].map((c) => (
          <button key={c.name} type="button" aria-pressed={only === c.id} onClick={() => setOnly(c.id)}>
            {only === c.id && <motion.span layoutId="filter" className="filter-on" transition={spring} />}
            <span>{c.name}</span>
          </button>
        ))}
      </div>
      <p className="sr" aria-live="polite">{shown.length} projects shown</p>
      <motion.ul layout className="wall">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.li
              key={p.slug}
              layout
              data-rise=""
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.7, delay: (i % 4) * 0.05, ease: [0.16, 1, 0.3, 1], layout: spring }}
            >
              <Link href={`/projects/${p.slug}`} className="sleeve">
                <motion.span className="sleeve-body" initial="rest" animate="rest" whileHover="out" whileFocus="out" whileTap="press">
                  <motion.span
                    className="disc"
                    variants={{ rest: { x: '9%', rotate: -120 }, out: { x: '34%', rotate: 0 }, press: { x: '40%', rotate: 20 } }}
                    transition={{ type: 'spring', stiffness: 110, damping: 18 }}
                  >
                    <Disc id={p.slug} name={p.name} />
                  </motion.span>
                  <motion.span
                    className={`cover cover-${i % 4}`}
                    variants={{ rest: { x: '0%', rotate: 0 }, out: { x: '-7%', rotate: -1.4 }, press: { x: '-9%', rotate: -1.4 } }}
                    transition={spring}
                  >
                    <Cover p={p} sizes="(max-width: 760px) 50vw, 26vw" eager={i < 4} />
                  </motion.span>
                </motion.span>
                <span className="sleeve-name">{p.name}</span>
                <span className="sleeve-kind">{p.kind}, {p.year}</span>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  )
}
