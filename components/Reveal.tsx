'use client'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'

const ease = [0.16, 1, 0.3, 1] as const

export function Rise({ children, delay = 0, className, as = 'div' }: {
  children: React.ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'h2' | 'p' | 'li' | 'blockquote'
}) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      data-rise=""
      initial={{ y: 30, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </Tag>
  )
}

/** A picture that opens like a shutter, then drifts a little inside its frame. */
export function Opening({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1.1, 1])
  return (
    // The frame is watched, not the picture: a picture shut to nothing is never "in view".
    <motion.div ref={ref} className={className} initial="shut" whileInView="open" viewport={{ once: true, amount: 0.12 }}>
      <motion.div
        className="opening"
        data-rise=""
        variants={{ shut: { clipPath: 'inset(0 0 100% 0)' }, open: { clipPath: 'inset(0 0 0% 0)' } }}
        transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1] }}
      >
        <motion.div style={{ scale }}>{children}</motion.div>
      </motion.div>
    </motion.div>
  )
}
