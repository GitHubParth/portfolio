'use client'
import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'
const read = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

/** Swap ink and paper across the whole site, opening from the given point. */
export function flipTheme(x: number, y: number) {
  const root = document.documentElement
  const apply = () => {
    root.dataset.theme = read() === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem('theme', root.dataset.theme)
    } catch {}
    dispatchEvent(new Event('themechange'))
  }
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const vt = document.startViewTransition(apply)
  vt.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
    .catch(() => {})
}

export function useTheme() {
  return useSyncExternalStore<Theme>(
    (cb) => {
      addEventListener('themechange', cb)
      return () => removeEventListener('themechange', cb)
    },
    read,
    () => 'light',
  )
}
