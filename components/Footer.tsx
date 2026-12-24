'use client'
import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { site } from '@/content/site'
import { useReduced } from '@/lib/motion'
import { nav } from '@/content/site'
import Link from 'next/link'
import { glideTo } from './Providers'

/** The name returns; its letters stand up to meet the pointer. */
export default function Footer() {
  const name = useRef<HTMLParagraphElement>(null)
  const reduced = useReduced()
  useEffect(() => {
    const el = name.current
    if (!el || reduced) return
    const letters = [...el.querySelectorAll<HTMLElement>('.stand')]
    const to = letters.map((l) => gsap.quickTo(l, 'scaleY', { duration: 0.5, ease: 'power3.out' }))
    let mid: number[] = []
    const measure = () => (mid = letters.map((l) => { const r = l.getBoundingClientRect(); return r.left + r.width / 2 }))
    const move = (e: PointerEvent) => {
      if (!mid.length) measure()
      const reach = innerWidth * 0.16
      mid.forEach((x, i) => to[i](1 + 0.55 * Math.exp(-(((e.clientX - x) / reach) ** 2) * 2)))
    }
    const rest = () => to.forEach((f) => f(1))
    const clear = () => (mid = [])
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', rest)
    addEventListener('resize', clear)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', rest)
      removeEventListener('resize', clear)
      gsap.killTweensOf(letters)
    }
  }, [reduced])
  return (
    <footer className="foot field-turn solid" data-nav="turn">
      <p ref={name} className="foot-name" aria-label={site.name}>
        {[...site.name].map((c, i) => (
          <span key={i} aria-hidden="true" className={c === ' ' ? 'gap' : 'stand'}>{c}</span>
        ))}
      </p>
      <div className="wrap foot-row">
        <p>© {new Date().getFullYear()} {site.name}</p>
        <ul>
          {nav.map((n) => <li key={n.href}><Link className="link" href={n.href}>{n.label}</Link></li>)}
        </ul>
        <button type="button" className="link" onClick={() => glideTo('main')}>Back to the top</button>
      </div>
    </footer>
  )
}
