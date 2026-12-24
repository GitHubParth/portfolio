'use client'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { Featured } from '@/content/projects'
import { site } from '@/content/site'
import { useReduced } from '@/lib/motion'
import { glideTo } from '../Providers'
import RoleFlap from '../RoleFlap'
import { beats, type Engine } from './engine'

gsap.registerPlugin(ScrollTrigger)

function Letters({ word, from }: { word: string; from: number }) {
  return (
    <span className="half-word" aria-hidden="true">
      {[...word].map((c, i) => (
        <span key={i} className="letter"><span style={{ animationDelay: `${(from + i) * 24}ms` }}>{c}</span></span>
      ))}
    </span>
  )
}

/**
 * The opening act. Without script, WebGL or motion it is an ordinary hero and a
 * list of projects. With them, both share one held stage and one set of dots.
 */
export default function Act({ projects }: { projects: Featured[] }) {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Engine | null>(null)
  const reduced = useReduced()
  const [live, setLive] = useState(false)
  const [active, setActive] = useState(-1)
  const [printed, setPrinted] = useState(false)
  const B = beats(projects.length)

  useEffect(() => {
    if (reduced) return
    let gone = false
    let undo = () => {}
    import('./engine').then(({ createEngine }) => {
      if (gone || !canvas.current || !stage.current || !root.current) return
      const e = createEngine(canvas.current, stage.current, projects, site.portrait, () => setPrinted(true))
      if (!e) return
      engine.current = e
      setLive(true)
      const recolour = () => e.recolour()
      addEventListener('themechange', recolour)
      const io = new IntersectionObserver(([x]) => e.setVisible(x.isIntersecting))
      io.observe(root.current)
      undo = () => {
        removeEventListener('themechange', recolour)
        io.disconnect()
        e.dispose()
        engine.current = null
        setLive(false)
        setPrinted(false)
      }
    })
    return () => {
      gone = true
      undo()
    }
  }, [reduced, projects])

  useEffect(() => {
    if (!live || !root.current) return
    const el = root.current
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'none' } })
      // The name splits along the same crack as the page.
      tl.to('.half-1', { xPercent: -45, duration: 0.75, ease: 'power2.in' }, 0.22)
        .to('.half-2', { xPercent: 45, duration: 0.75, ease: 'power2.in' }, 0.22)
        .to('.halves', { autoAlpha: 0, duration: 0.2 }, 0.76)
        .to('.hero-copy', { autoAlpha: 0, y: -50, duration: 0.24 }, 0.14)
        .set({}, {}, B.total)
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        animation: tl,
        scrub: true,
        onUpdate: (s) => {
          const p = s.progress * B.total
          engine.current?.setProgress(p)
          el.dataset.nav = p > 0.7 ? 'turn' : 'ground'
          let k = -1
          for (let i = 0; i < projects.length; i++) if (p > B.start(i) - 0.22) k = i
          // Words clear the stage while the dots are between two shapes.
          if (k < projects.length - 1 && k >= 0 && p > B.start(k) + 1.0) k = -1
          setActive(k)
        },
      })
    }, el)
    ScrollTrigger.refresh()
    const id = location.hash.slice(1)
    if (id) requestAnimationFrame(() => glideTo(id, true))
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live])

  return (
    <section
      ref={root}
      className={`act field ${live ? 'is-live' : ''} ${printed ? 'is-printed' : ''}`}
      data-nav="ground"
      data-stage=""
      style={{ '--screens': B.total + 1 } as React.CSSProperties}
    >
      {live && (
        <>
          <span id="work" className="act-mark" style={{ top: `${B.land(0) * 100}lvh` }} />
          {projects.map((p, i) => (
            <span key={p.slug} id={`p-${p.slug}`} className="act-mark" style={{ top: `${B.land(i) * 100}lvh` }} />
          ))}
        </>
      )}
      <div ref={stage} className="stage">
        <canvas ref={canvas} aria-hidden="true" />

        <div className="hero" inert={live && active !== -1}>
          <h1 className="halves">
            <span className="sr">{site.name}, full-stack developer</span>
            <span className="half half-1"><Letters word={site.first} from={0} /></span>
            <span className="half half-2"><Letters word={site.last} from={4} /></span>
          </h1>
          <div className="hero-portrait" aria-hidden="true">
            <Image src={site.portrait.src} alt="" fill priority sizes="(max-width: 760px) 80vw, 45vw" style={{ objectFit: 'cover', objectPosition: `50% ${site.portrait.focusY * 100}%` }} />
          </div>
          <div className="hero-copy">
            <RoleFlap />
            <p>I turn ideas into websites and apps that people enjoy using.</p>
            <a
              href="#work"
              className="button"
              onClick={(e) => {
                e.preventDefault()
                glideTo('work')
              }}
            >
              See my works
            </a>
          </div>
        </div>

        <div className="works field-turn" id={live ? undefined : 'work'} data-nav={live ? undefined : 'turn'}>
          <h2 className="works-title">Selected work</h2>
          {projects.map((p, i) => (
            <article key={p.slug} className={`work ${active === i ? 'on' : ''}`} inert={live && active !== i}>
              <Image className="work-picture" src={p.image} alt={live ? '' : (p.alt ?? '')} width={2160} height={1350} sizes="(max-width: 760px) 100vw, 60vw" />
              <div className="work-words">
                <h3>{p.name}</h3>
                <p className="work-line">{p.summary}</p>
                <p className="work-role">{p.role}</p>
                <p className="work-links">
                  <Link className="button" href={`/projects/${p.slug}`} aria-label={`Read about ${p.name}`}>Read the story</Link>
                  {p.links?.[0] && <a className="link" href={p.links[0].href} target="_blank" rel="noreferrer">{p.links[0].label}</a>}
                </p>
              </div>
            </article>
          ))}
          {live && (
            <nav className={`work-index ${active > -1 ? 'on' : ''}`} aria-label="Projects">
              {projects.map((p, i) => (
                <button key={p.slug} type="button" aria-current={active === i || undefined} onClick={() => glideTo(`p-${p.slug}`)}>
                  {p.short}
                </button>
              ))}
            </nav>
          )}
        </div>
      </div>
    </section>
  )
}
