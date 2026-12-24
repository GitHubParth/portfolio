'use client'
import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { nav, site } from '@/content/site'
import Cord from './Cord'
import Logo from './Logo'
import { holdScroll } from './Providers'

export default function Nav() {
  const bar = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)
  const path = usePathname()
  const current = (href: string) => (path.startsWith(href) || (href === '/work' && path.startsWith('/projects')) ? 'page' : undefined)

  // The bar takes the colours of the section under it, and steps aside while reading down.
  useEffect(() => {
    let last = scrollY
    let raf = 0
    const read = () => {
      raf = 0
      const el = bar.current
      if (!el) return
      // The innermost section wins.
      const under = [...document.querySelectorAll<HTMLElement>('[data-nav]')].findLast((s) => {
        const r = s.getBoundingClientRect()
        return r.top <= 36 && r.bottom > 36
      })
      el.dataset.field = under?.dataset.nav ?? 'ground'
      // Only while the stage is held; once it scrolls off, the bar needs its ground.
      const clear = !!under?.matches('.is-live') && under.getBoundingClientRect().bottom > innerHeight - 4
      el.toggleAttribute('data-clear', clear)
      const dy = scrollY - last
      if (Math.abs(dy) > 6) {
        el.toggleAttribute('data-away', !clear && dy > 0 && scrollY > 200)
        last = scrollY
      }
    }
    const ask = () => (raf ||= requestAnimationFrame(read))
    bar.current?.removeAttribute('data-away')
    read()
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
    }
  }, [path])

  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    holdScroll(true)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const wide = matchMedia('(min-width: 761px)')
    const close = () => wide.matches && setOpen(false)
    addEventListener('keydown', esc)
    wide.addEventListener('change', close)
    return () => {
      holdScroll(false)
      removeEventListener('keydown', esc)
      wide.removeEventListener('change', close)
    }
  }, [open])

  return (
    <>
      <header ref={bar} className="nav" data-field="ground" data-open={open || undefined}>
        <Link href="/" className="nav-mark" aria-label={`${site.name}, home`}>
          <Logo />
          {path !== '/' && <span className="nav-name">{site.first}<br />{site.last}</span>}
        </Link>
        <nav aria-label="Main" className="nav-links">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={current(n.href)}>{n.label}</Link>
          ))}
        </nav>
        <Cord />
        <button type="button" className="nav-menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            className="menu field-turn"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Menu">
              {[{ label: 'Home', href: '/' }, ...nav].map((n, i) => (
                <motion.div
                  key={n.href}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link href={n.href} onClick={() => n.href === path && setOpen(false)}>{n.label}</Link>
                </motion.div>
              ))}
            </nav>
            <ul className="menu-social">
              {site.social.map((s) => (
                <li key={s.href}><a href={s.href} target="_blank" rel="noreferrer">{s.label}</a></li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
