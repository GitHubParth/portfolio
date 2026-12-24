'use client'
import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { useReduced } from '@/lib/motion'
import { useTheme } from '@/lib/theme'

const hash = (x: number, y: number) => Math.abs(Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1
const TRACK = -0.055

type Line = { text: string; size: number; left: number; base: number }

/**
 * The name, in two halves. Left of the seam it is plain type; right of it the
 * same letters are built from what is behind them: every project and tool on
 * this site. The seam follows the pointer.
 */
export default function FootName({ name, words }: { name: string; words: string[] }) {
  const box = useRef<HTMLParagraphElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const reduced = useReduced()
  const theme = useTheme()

  useEffect(() => {
    const el = box.current!, canvas = cv.current!
    const c = canvas.getContext('2d')
    if (!c) return
    const solid = document.createElement('canvas')
    const built = document.createElement('canvas')
    const strips: { cv: HTMLCanvasElement; speed: number; y: number }[] = []
    const style = getComputedStyle(el)
    const family = style.fontFamily
    const ink = style.color
    const accent = style.getPropertyValue('--accent').trim()
    const seam = { x: reduced ? 0.5 : 1.06 }
    let W = 0, H = 0, dpr = 1, cell = 24, seen = false, gone = false, last = 0

    /** Letters are placed one by one, so the tracking is the same in every browser. */
    const spell = (g: CanvasRenderingContext2D, l: Line) => {
      g.font = `900 ${l.size}px ${family}`
      let x = l.left
      for (const ch of l.text) {
        g.fillText(ch, x, l.base)
        x += g.measureText(ch).width + l.size * (ch === ' ' ? -0.09 : TRACK)
      }
    }
    /** Size a line so its ink, not its side bearings, runs from margin to margin. */
    const fitLine = (g: CanvasRenderingContext2D, text: string, width: number) => {
      g.font = `900 100px ${family}`
      const chars = [...text]
      let x = 0
      chars.slice(0, -1).forEach((ch) => (x += g.measureText(ch).width + 100 * (ch === ' ' ? -0.09 : TRACK)))
      const start = -g.measureText(chars[0]).actualBoundingBoxLeft
      const end = x + g.measureText(chars[chars.length - 1]).actualBoundingBoxRight
      const m = g.measureText(text)
      const k = width / (end - start)
      return { size: 100 * k, left: -start * k, up: m.actualBoundingBoxAscent * k, down: m.actualBoundingBoxDescent * k }
    }

    const layout = () => {
      W = el.clientWidth
      if (!W) return
      dpr = Math.min(devicePixelRatio || 1, 2)
      const small = W < 700
      cell = small ? 12 : 24
      const lines: Line[] = []
      let y = 0
      for (const text of small ? name.split(' ') : [name]) {
        const f = fitLine(c, text, W)
        if (y) y += W * 0.035
        lines.push({ text, size: f.size, left: f.left, base: y + f.up })
        y += f.up + f.down
      }
      H = Math.ceil(y) + 2
      for (const x of [canvas, solid, built]) {
        x.width = Math.round(W * dpr)
        x.height = Math.round(H * dpr)
      }
      canvas.style.height = `${H}px`
      const g = solid.getContext('2d')!
      g.scale(dpr, dpr)
      g.fillStyle = ink
      lines.forEach((l) => spell(g, l))

      // One long strip of words for each row. Neighbours drift opposite ways.
      strips.length = 0
      const size = small ? 7.5 : Math.max(11, W / 118)
      const step = size * 0.9
      for (let r = 0; r * step < H + step; r++) {
        const s = document.createElement('canvas')
        const q = s.getContext('2d')!
        const font = `900 ${size}px ${family}`
        q.font = font
        const from = Math.floor(hash(r, 5) * words.length)
        const row: { t: string; x: number; hot: boolean }[] = []
        let x = 0
        for (let i = 0; x < W || i < 6; i++) {
          const t = words[(from + i) % words.length]
          row.push({ t, x, hot: hash(r, i) > 0.84 })
          x += q.measureText(t).width + size * 0.32
        }
        s.width = Math.ceil(x * dpr)
        s.height = Math.ceil(size * 1.3 * dpr)
        q.scale(dpr, dpr)
        q.font = font
        q.textBaseline = 'alphabetic'
        for (const w of row) {
          q.fillStyle = w.hot ? accent : ink
          q.fillText(w.t, w.x, size)
        }
        strips.push({ cv: s, speed: (r % 2 ? 1 : -1) * (6 + hash(r, 2) * 9), y: r * step - size * 0.2 })
      }
    }

    const draw = (t: number) => {
      if (!W) return
      const g = built.getContext('2d')!
      g.globalCompositeOperation = 'source-over'
      g.clearRect(0, 0, built.width, built.height)
      for (const s of strips) {
        const w = s.cv.width
        const off = (((t * s.speed * dpr) % w) + w) % w
        for (let x = -off; x < built.width; x += w) g.drawImage(s.cv, Math.round(x), Math.round(s.y * dpr))
      }
      g.globalCompositeOperation = 'destination-in'
      g.drawImage(solid, 0, 0)
      // A quiet tone behind the words, so the letters keep their outline.
      g.globalCompositeOperation = 'destination-over'
      g.globalAlpha = 0.2
      g.drawImage(solid, 0, 0)
      g.globalAlpha = 1

      c.setTransform(1, 0, 0, 1, 0, 0)
      c.globalCompositeOperation = 'source-over'
      c.clearRect(0, 0, canvas.width, canvas.height)
      c.drawImage(built, 0, 0)
      // Square cells along the seam, the same crack that opens the rest of the site.
      const px = cell * dpr
      const cols = Math.ceil(canvas.width / px)
      for (let y = 0; y * px < canvas.height; y++) {
        const edge = seam.x * cols + (hash(Math.floor(y / 3), 3) - 0.5) * 5 + (hash(y, 9) - 0.5) * 3
        for (let x = 0; x < cols; x++) {
          const d = x - edge + (hash(x, y) - 0.5) * 2.6
          if (d > 0) continue
          c.clearRect(x * px, y * px, px, px)
          c.drawImage(solid, x * px, y * px, px, px, x * px, y * px, px, px)
          if (d > -1.1) {
            c.globalCompositeOperation = 'source-atop'
            c.fillStyle = accent
            c.fillRect(x * px, y * px, px, px)
            c.globalCompositeOperation = 'source-over'
          }
        }
      }
    }

    const tick = (time: number) => {
      if (!seen || time - last < 1 / 40) return
      last = time
      draw(time)
    }
    const to = gsap.quickTo(seam, 'x', { duration: 0.7, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      to((e.clientX - r.left) / r.width)
    }
    const rest = () => to(0.5)
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen && seam.x > 1) gsap.to(seam, { x: 0.5, duration: 1.7, delay: 0.25, ease: 'expo.out' })
    }, { threshold: 0.25 })
    const ro = new ResizeObserver(() => {
      if (gone || el.clientWidth === W) return
      layout()
      draw(last)
    })
    document.fonts.load(`900 100px ${family}`, name).catch(() => {}).then(() => {
      if (gone) return
      layout()
      draw(0)
      el.dataset.ready = ''
      ro.observe(el)
      if (reduced) return
      io.observe(el)
      gsap.ticker.add(tick)
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerleave', rest)
    })
    return () => {
      gone = true
      io.disconnect()
      ro.disconnect()
      gsap.ticker.remove(tick)
      gsap.killTweensOf(seam)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', rest)
      delete el.dataset.ready
    }
  }, [name, words, reduced, theme])

  return (
    <p ref={box} className="foot-name">
      <span className="foot-plain">{name}</span>
      <canvas ref={cv} aria-hidden="true" />
    </p>
  )
}
