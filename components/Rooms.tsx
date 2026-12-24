'use client'
import gsap from 'gsap'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { categories, inCategory } from '@/content/projects'
import { useReduced } from '@/lib/motion'
import { paintRift } from '@/lib/rift'
import { useTheme } from '@/lib/theme'
import { Rise } from './Reveal'

/** Closed rooms still show a sliver of what is inside. */
const AJAR = 0.24

function Room({ c, i }: { c: (typeof categories)[number]; i: number }) {
  const link = useRef<HTMLAnchorElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const state = useRef({ p: AJAR })
  const reduced = useReduced()
  const theme = useTheme()

  useEffect(() => {
    const el = link.current!, canvas = cv.current!
    const s = state.current
    const paint = () => {
      const css = getComputedStyle(canvas)
      paintRift(canvas, s.p, css.color, css.getPropertyValue('--edge'), 22, false, i * 13)
    }
    const go = (p: number) => {
      el.toggleAttribute('data-open', p === 1)
      gsap.to(s, { p, duration: reduced ? 0 : p === 1 ? 0.8 : 0.55, ease: 'power2.inOut', overwrite: true, onUpdate: paint })
    }
    paint()
    const ro = new ResizeObserver(paint)
    ro.observe(canvas)
    const open = () => go(1), shut = () => go(AJAR)
    const touch = matchMedia('(hover: none)').matches
    let io: IntersectionObserver | undefined
    // With no pointer to hover, a room opens as it reaches the middle of the screen.
    if (touch) {
      io = new IntersectionObserver(([e]) => go(e.isIntersecting ? 1 : AJAR), { rootMargin: '-38% 0px -38% 0px' })
      io.observe(el)
    } else {
      el.addEventListener('pointerenter', open)
      el.addEventListener('pointerleave', shut)
    }
    el.addEventListener('focus', open)
    el.addEventListener('blur', shut)
    return () => {
      io?.disconnect()
      ro.disconnect()
      gsap.killTweensOf(s)
      el.removeEventListener('pointerenter', open)
      el.removeEventListener('pointerleave', shut)
      el.removeEventListener('focus', open)
      el.removeEventListener('blur', shut)
    }
  }, [reduced, theme, i])

  const n = inCategory(c.id).length
  return (
    <Link ref={link} href={`/work/${c.id}`} className={`room room-${i}`}>
      <Image src={c.cover} alt="" fill sizes="(max-width: 760px) 100vw, 40vw" />
      <canvas ref={cv} aria-hidden="true" />
      <span className="room-words">
        <span className="room-name">{c.name}</span>
        <span className="room-line">{n} projects</span>
      </span>
    </Link>
  )
}

/** Four rooms, one for each kind of work. Each is a page of its own. */
export default function Rooms() {
  return (
    <section className="rooms field solid" data-nav="ground" aria-label="Kinds of work">
      <div className="wrap rooms-head">
        <Rise as="h2">Four rooms of work</Rise>
        <Rise as="p" className="lead" delay={0.08}>Open one to see what I have built inside it, from a film set’s back office to a grocer’s front window.</Rise>
      </div>
      <div className="wrap room-row">
        {categories.map((c, i) => <Room key={c.id} c={c} i={i} />)}
      </div>
    </section>
  )
}
