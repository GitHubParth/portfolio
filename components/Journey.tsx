'use client'
import { animate, createTimeline, svg, utils } from 'animejs'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { journey, tools } from '@/content/site'
import { useReduced } from '@/lib/motion'
import { Rise } from './Reveal'

gsap.registerPlugin(ScrollTrigger)

/** One tap, followed across the two halves of a product. */
export default function Journey() {
  const board = useRef<HTMLDivElement>(null)
  const line = useRef<SVGPathElement>(null)
  const dot = useRef<SVGCircleElement>(null)
  const run = useRef<(() => void) | null>(null)
  const [at, setAt] = useState(-1)
  const [busy, setBusy] = useState(false)
  const reduced = useReduced()

  useEffect(() => {
    const el = board.current, path = line.current, ball = dot.current
    if (!el || !path || !ball) return
    let draw: ReturnType<typeof animate> | null = null
    let trip: ReturnType<typeof createTimeline> | null = null
    let progress = 0
    let stops: number[] = []

    const lay = () => {
      trip?.pause()
      setBusy(false)
      const box = el.getBoundingClientRect()
      const pts = [...el.querySelectorAll<HTMLElement>('.stop-mark')].map((m) => {
        const r = m.getBoundingClientRect()
        return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]
      })
      const seg = (a: number[], b: number[]) => {
        const h = (b[1] - a[1]) * 0.5
        return `C${a[0]} ${a[1] + h} ${b[0]} ${b[1] - h} ${b[0]} ${b[1]}`
      }
      let d = `M${pts[0][0]} ${pts[0][1]}`
      stops = [0]
      for (let i = 1; i < pts.length; i++) {
        d += seg(pts[i - 1], pts[i])
        path.setAttribute('d', d)
        stops.push(path.getTotalLength())
      }
      const total = stops[stops.length - 1]
      stops = stops.map((s) => s / total)
      if (reduced) return
      draw?.revert()
      draw = animate(svg.createDrawable(path), { draw: ['0 0', '0 1'], duration: 1000, ease: 'linear', autoplay: false })
      draw.seek(progress * 1000)
    }
    lay()
    const ro = new ResizeObserver(lay)
    ro.observe(el)

    run.current = () => {
      if (reduced) return setAt(journey.length - 1)
      trip?.revert()
      setBusy(true)
      setAt(0)
      const { translateX, translateY } = svg.createMotionPath(path)
      let seen = 0
      trip = createTimeline({
        onUpdate: (t) => {
          const p = ball.getBoundingClientRect()
          const y = p.top + p.height / 2
          const marks = el.querySelectorAll('.stop-mark')
          for (let i = seen + 1; i < marks.length; i++) if (marks[i].getBoundingClientRect().top < y) seen = i
          if (t.progress > 0.985) seen = marks.length - 1
          setAt(seen)
        },
        onComplete: () => setBusy(false),
      })
        .add(ball, { scale: [0, 1], duration: 260, ease: 'outExpo' })
        .add(ball, { translateX, translateY, duration: 5200, ease: 'inOutSine' }, 120)
    }

    if (reduced) return () => ro.disconnect()
    let first = true
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 78%',
      end: 'bottom 62%',
      onUpdate: (s) => {
        progress = s.progress
        draw?.seek(progress * 1000)
        if (progress > 0.98 && first) {
          first = false
          run.current?.()
        }
      },
    })
    return () => {
      ro.disconnect()
      st.kill()
      trip?.revert()
      draw?.revert()
      utils.remove([path, ball])
    }
  }, [reduced])

  return (
    <section id="how" className="how field" data-nav="ground">
      <div className="how-head wrap">
        <h1>Both halves of one tap</h1>
        <div>
          <Rise as="p" className="lead" delay={0.08}>
            In Movie Premiere, a guest presses one button. Here is everything that happens on the side they see and the side they don’t.
          </Rise>
          <Rise delay={0.16}>
            <button type="button" className="button" disabled={busy} onClick={() => run.current?.()}>I’ll be there</button>
          </Rise>
        </div>
      </div>

      <div className="split">
        <div className="split-dark field-turn" aria-hidden="true" />
        <div className="wrap split-heads">
          <h2>The half you see</h2>
          <h2 className="field-turn">The half you don’t</h2>
        </div>
        <div ref={board} className="board wrap">
          <svg className="board-line" aria-hidden="true">
            <path ref={line} fill="none" stroke="var(--both)" strokeWidth="3" strokeLinecap="round" />
            <circle ref={dot} r="13" fill="var(--both)" className="board-dot" />
          </svg>
          <Rise className="board-phone">
            <Image src="/work/phone.webp" alt="A sample Movie Premiere invitation on WhatsApp, answered with I’ll be there" width={482} height={961} sizes="260px" />
          </Rise>
          <ol>
            {journey.map((s, i) => (
              <li key={s.what} className={`stop ${s.side} ${s.side === 'behind' ? 'field-turn' : ''}`} data-on={i <= at || undefined}>
                <span className="stop-mark" aria-hidden="true" />
                <Rise className="stop-words">
                  <strong>{s.what}</strong>
                  <span>{s.how}</span>
                </Rise>
              </li>
            ))}
          </ol>
        </div>
        <div className="wrap split-tools">
          {(['see', 'behind'] as const).map((side) => (
            <ul key={side} className={side === 'behind' ? 'field-turn' : ''} aria-label={side === 'see' ? 'Frontend tools' : 'Backend tools'}>
              {tools[side].map((t, i) => (
                <Rise as="li" key={t} delay={i * 0.035}>{t}</Rise>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
