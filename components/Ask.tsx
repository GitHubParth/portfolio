'use client'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { useReduced } from '@/lib/motion'
import { paintRift } from '@/lib/rift'
import { useTheme } from '@/lib/theme'

gsap.registerPlugin(ScrollTrigger)

/** The way out of most pages: a green field that tears open into an invitation. */
export default function Ask() {
  const root = useRef<HTMLElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const reduced = useReduced()
  const theme = useTheme()
  useEffect(() => {
    const el = root.current!, c = cv.current
    if (reduced || !c) return
    const paint = (p: number) => paintRift(c, p, getComputedStyle(c).color, getComputedStyle(c).getPropertyValue('--sage'), innerWidth < 760 ? 24 : 36)
    const st = ScrollTrigger.create({
      trigger: el, start: 'top 92%', end: 'top 48%',
      onUpdate: (s) => paint(s.progress), onRefresh: (s) => paint(s.progress),
    })
    return () => st.kill()
  }, [reduced, theme])
  return (
    <section ref={root} className="ask field-accent solid" data-nav="accent">
      <div className="wrap">
        <h2>Got half an idea?</h2>
        <div>
          <p className="lead">Bring it. I can design the half people see, build the half they don’t, and put both in their hands.</p>
          <Link className="button" href="/contact">Start a project</Link>
        </div>
      </div>
      {!reduced && <canvas ref={cv} aria-hidden="true" />}
    </section>
  )
}
