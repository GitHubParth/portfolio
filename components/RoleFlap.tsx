'use client'
import { animate, stagger } from 'animejs'
import { useEffect, useRef, useState } from 'react'
import { roles } from '@/content/site'
import { useReduced } from '@/lib/motion'

/** What I do, one flap at a time. */
export default function RoleFlap() {
  const box = useRef<HTMLSpanElement>(null)
  const [i, setI] = useState(0)
  const reduced = useReduced()
  useEffect(() => {
    if (reduced) return
    const t = setTimeout(() => {
      const out = box.current!.querySelectorAll('i')
      animate(out, { rotateX: [0, 90], duration: 220, delay: stagger(16), ease: 'inQuad' }).then(() => setI((n) => (n + 1) % roles.length))
    }, 2600)
    return () => clearTimeout(t)
  }, [i, reduced])
  useEffect(() => {
    if (reduced || !i) return
    const a = animate(box.current!.querySelectorAll('i'), { rotateX: [-90, 0], duration: 420, delay: stagger(18), ease: 'outExpo' })
    return () => { a.revert() }
  }, [i, reduced])
  return (
    <p className="flap">
      <span className="sr">{roles[0]}</span>
      <span ref={box} key={i} aria-hidden="true">{[...roles[i]].map((c, n) => <i key={n}>{c === ' ' ? '\u00a0' : c}</i>)}</span>
    </p>
  )
}
