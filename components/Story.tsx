'use client'
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { story } from '@/content/site'
import { Rise } from './Reveal'

/** The year rolls back as you read down. */
export default function Story() {
  const list = useRef<HTMLOListElement>(null)
  const [year, setYear] = useState(story[0].year)
  useEffect(() => {
    const items = [...list.current!.querySelectorAll('li')]
    const read = () => {
      const passed = items.filter((l) => l.getBoundingClientRect().top < innerHeight * 0.62)
      setYear(Number((passed.at(-1) ?? items[0]).dataset.year))
    }
    read()
    addEventListener('scroll', read, { passive: true })
    return () => removeEventListener('scroll', read)
  }, [])
  return (
    <section className="story field-turn solid" data-nav="turn">
      <div className="wrap story-grid">
        <div className="story-year">
          <h2>Back to the first page</h2>
          <p className="year" aria-hidden="true">
            {[...String(year)].map((d, i) => (
              <span key={i} className="digit">
                <motion.span initial={false} animate={{ y: `${-Number(d) * 10}%` }} transition={{ type: 'spring', stiffness: 90, damping: 18, delay: (3 - i) * 0.04 }}>
                  {Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}
                </motion.span>
              </span>
            ))}
          </p>
        </div>
        <ol ref={list}>
          {story.map((s) => (
            <li key={s.year} data-year={s.year} data-on={s.year === year || undefined}>
              <Rise>
                <p className="story-when">{s.year}</p>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </Rise>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
