'use client'
import { MotionConfig } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { useReduced } from '@/lib/motion'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

/** Scroll to an element on this page. False when it is not here. */
export function glideTo(id: string, immediate = false) {
  const el = document.getElementById(id)
  if (!el) return false
  if (lenis && !immediate) lenis.scrollTo(el, { duration: 1.6 })
  else if (lenis) lenis.scrollTo(el, { immediate: true, force: true })
  else el.scrollIntoView()
  return true
}
export const holdScroll = (on: boolean) => {
  if (on) lenis?.stop()
  else lenis?.start()
  document.documentElement.style.overflow = on ? 'hidden' : ''
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const reduced = useReduced()
  useEffect(() => {
    if (reduced) return
    const l = new Lenis({ lerp: 0.11 })
    lenis = l
    l.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => l.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      l.destroy()
      lenis = null
    }
  }, [reduced])

  // A new page starts at its top, whatever the last one was doing.
  const path = usePathname()
  useEffect(() => {
    if (!lenis) return
    lenis.resize()
    if (!location.hash) lenis.scrollTo(0, { immediate: true, force: true })
  }, [path])

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
