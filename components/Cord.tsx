'use client'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { flipTheme, useTheme } from '@/lib/theme'

/** The light switch: a cord to pull. A tap or the keyboard works as well. */
export default function Cord() {
  const theme = useTheme()
  const y = useMotionValue(0)
  const line = useTransform(y, (v) => 1 + v / 44)
  const knob = useRef<HTMLSpanElement>(null)
  const pulled = useRef(false)
  const flip = () => {
    const r = knob.current!.getBoundingClientRect()
    flipTheme(r.left + r.width / 2, r.top + r.height / 2)
  }
  return (
    <motion.button
      type="button"
      className="cord"
      aria-label={theme === 'dark' ? 'Turn the light on' : 'Turn the light off'}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.55 }}
      dragTransition={{ bounceStiffness: 480, bounceDamping: 13 }}
      style={{ y }}
      onDragStart={() => (pulled.current = true)}
      onDragEnd={(_, i) => {
        if (i.offset.y > 26) flip()
        setTimeout(() => (pulled.current = false), 0)
      }}
      onClick={() => {
        if (pulled.current) return
        animate(y, [0, 20, 0], { duration: 0.45, ease: 'easeOut' })
        flip()
      }}
    >
      <motion.span className="cord-line" style={{ scaleY: line }} />
      <span className="cord-knob" ref={knob} />
    </motion.button>
  )
}
