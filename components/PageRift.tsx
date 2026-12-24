'use client'
import gsap from 'gsap'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { paintRift } from '@/lib/rift'

/** Changing page: the cells close over this one and open on the next. */
export default function PageRift() {
  const cv = useRef<HTMLCanvasElement>(null)
  const router = useRouter()
  const path = usePathname()
  const covered = useRef(false)
  const run = useRef<gsap.core.Tween | null>(null)

  useEffect(() => {
    const paint = (p: number, fill: boolean) => {
      const css = getComputedStyle(cv.current!)
      paintRift(cv.current!, p, css.color, css.getPropertyValue('--accent'), innerWidth < 760 ? 26 : 44, fill)
    }
    const reveal = () => {
      covered.current = false
      const s = { p: 0 }
      run.current?.kill()
      run.current = gsap.to(s, {
        p: 1, duration: 0.7, delay: 0.06, ease: 'power2.inOut',
        onUpdate: () => paint(s.p, false),
        onComplete: () => { cv.current!.style.visibility = 'hidden' },
      })
    }
    if (covered.current) reveal()

    let rescue = 0
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest?.('a')
      if (!a || a.target || a.origin !== location.origin || a.hasAttribute('download')) return
      if (a.pathname === location.pathname || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      e.preventDefault()
      if (covered.current) return
      covered.current = true
      const href = a.pathname + a.search + a.hash
      router.prefetch(href)
      const s = { p: 0 }
      cv.current!.style.visibility = 'visible'
      run.current?.kill()
      run.current = gsap.to(s, {
        p: 1, duration: 0.5, ease: 'power2.in',
        onUpdate: () => paint(s.p, true),
        onComplete: () => {
          router.push(href)
          rescue = window.setTimeout(reveal, 5000)
        },
      })
    }
    // On the window, before the links' own handlers.
    addEventListener('click', click, true)
    return () => {
      clearTimeout(rescue)
      removeEventListener('click', click, true)
    }
  }, [path, router])

  return <canvas ref={cv} className="page-rift" aria-hidden="true" />
}
