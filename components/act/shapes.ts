import { ERROR_RATES, QR_ROWS } from '@/content/sculpture-data'

/**
 * Every sculpture is COUNT points of [x, y, z, w].
 * |w| is the dot's size; a negative w paints it in the accent colour.
 */
export const COUNT = 16000

type Put = (x: number, y: number, z: number, w?: number) => void
const TAU = Math.PI * 2

/** Small seeded random so the shapes are the same on every visit. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function build(seed: number, fill: (put: Put, r: () => number, full: () => boolean) => void) {
  const out = new Float32Array(COUNT * 4)
  const r = rng(seed)
  let n = 0
  const put: Put = (x, y, z, w = 1) => {
    if (n < COUNT) out.set([x, y, z, w], n++ * 4)
  }
  fill(put, r, () => n >= COUNT)
  // Shapes that need fewer points stack the rest on dots already placed.
  const placed = Math.max(n, 1)
  for (; n < COUNT; n++) out.set(out.subarray((n % placed) * 4, (n % placed) * 4 + 4), n * 4)
  // Shuffle, so neighbours do not travel together when the shape bursts.
  for (let i = COUNT - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    for (let k = 0; k < 4; k++) {
      const t = out[i * 4 + k]
      out[i * 4 + k] = out[j * 4 + k]
      out[j * 4 + k] = t
    }
  }
  return out
}

/** The portrait is printed on this many columns and rows, inside a 4:5 frame two units tall. */
export const PRINT = { cols: 113, rows: 141 }

/**
 * Read a picture into dots. Each gets [x, y, z, tone]: tone is 0 for black, 1 for
 * white and -1 where the picture is empty. `tint` holds the picture's own colours.
 */
export function printPortrait(img: CanvasImageSource & { naturalWidth: number; naturalHeight: number }, focusY: number) {
  const { cols, rows } = PRINT
  const cv = document.createElement('canvas')
  cv.width = cols
  cv.height = rows
  const c = cv.getContext('2d', { willReadFrequently: true })!
  c.imageSmoothingQuality = 'high'
  const s = Math.max(cols / img.naturalWidth, rows / img.naturalHeight)
  const w = img.naturalWidth * s
  const h = img.naturalHeight * s
  c.drawImage(img, (cols - w) / 2, (rows - h) * focusY, w, h)
  const px = c.getImageData(0, 0, cols, rows).data
  const dots = new Float32Array(COUNT * 4)
  const tint = new Float32Array(COUNT * 3)
  for (let i = 0; i < COUNT; i++) {
    const n = i % (cols * rows)
    const x = n % cols
    const y = Math.floor(n / cols)
    const o = n * 4
    const tone = (px[o] * 0.3 + px[o + 1] * 0.59 + px[o + 2] * 0.11) / 255
    const u = (x + 0.5) / cols - 0.5
    const v = 0.5 - (y + 0.5) / rows
    const empty = px[o + 3] < 110 || i >= cols * rows
    dots.set([u * 1.6, v * 2, 0.22 * Math.cos(u * Math.PI) + tone * 0.06, empty ? -1 : tone], i * 4)
    tint.set([px[o] / 255, px[o + 1] / 255, px[o + 2] / 255], i * 3)
  }
  return { dots, tint }
}

/** CinemaPro: a film reel with its strip running off. */
function reel() {
  return build(11, (put, r, full) => {
    const T = 0.13
    const holes: [number, number, number][] = Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * TAU + Math.PI / 2
      return [Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0.235]
    })
    holes.push([0, 0, 0.09])
    const S = 0.86
    for (let i = 0; i < 2300; i++) {
      const a = r() * TAU
      const z = (r() * 2 - 1) * T
      put(Math.cos(a) * S, Math.sin(a) * S, z)
    }
    for (const [hx, hy, hr] of holes)
      for (let i = 0; i < 480; i++) {
        const a = r() * TAU
        put((hx + Math.cos(a) * hr) * S, (hy + Math.sin(a) * hr) * S, r() < 0.7 ? (r() < 0.5 ? T : -T) : (r() * 2 - 1) * T)
      }
    // The strip leaves the rim at the bottom and waves away to the right.
    for (let i = 0; i < 3600; i++) {
      const t = r()
      const v = r() * 2 - 1
      const edge = Math.abs(v) > 0.62
      const frac = (t * 34) % 1
      if (edge && Math.abs(v) < 0.88 && frac < 0.5) continue
      if (!edge && (t * 11) % 1 < 0.09) continue
      const x = -0.1 + t * 1.55
      const y = -0.86 + Math.sin(t * 4.6) * 0.16 * t
      put(x, y, v * T * 1.5 + Math.sin(t * 5) * 0.12 * t, edge ? 1 : -0.9)
    }
    while (!full()) {
      const a = r() * TAU
      const d = Math.sqrt(r())
      const x = Math.cos(a) * d
      const y = Math.sin(a) * d
      if (holes.some(([hx, hy, hr]) => Math.hypot(x - hx, y - hy) < hr)) continue
      put(x * S, y * S, r() < 0.6 ? T : -T, 0.8)
    }
  })
}

/** Movie Premiere: a guest pass. The code on it is the real one for moviepremiere.in. */
function pass() {
  return build(23, (put, r, full) => {
    const W = 0.62
    const H = 1
    const T = 0.05
    const tear = -0.06
    const notch = 0.075
    const inside = (x: number, y: number) =>
      Math.abs(x) <= W && Math.abs(y) <= H && Math.hypot(Math.abs(x) - W, y - tear) > notch
    // Edge of the card.
    for (let i = 0; i < 3000; i++) {
      const p = r() * (2 * W + 2 * H) * 2
      const z = (r() * 2 - 1) * T
      if (p < 4 * W) put((p % (2 * W)) - W, p < 2 * W ? H : -H, z)
      else {
        const q = p - 4 * W
        const y = (q % (2 * H)) - H
        const x = q < 2 * H ? W : -W
        if (Math.abs(y - tear) > notch) put(x, y, z)
        else {
          const a = Math.acos((y - tear) / notch)
          put(x - Math.sign(x) * Math.sin(a) * notch, y, z)
        }
      }
    }
    // Perforation.
    for (let i = 0; i < 26; i++) {
      const x = -W + 0.11 + (i / 25) * (2 * W - 0.22)
      for (let k = 0; k < 12; k++) put(x + (r() - 0.5) * 0.014, tear + (r() - 0.5) * 0.012, T)
    }
    // The QR code, module by module.
    const n = QR_ROWS.length
    const side = 0.74
    const m = side / n
    const dark: [number, number][] = []
    QR_ROWS.forEach((row, y) => [...row].forEach((c, x) => c === '1' && dark.push([x, y])))
    for (const [x, y] of dark)
      for (let a = 0; a < 5; a++)
        for (let b = 0; b < 5; b++)
          put(-side / 2 + (x + (a + 0.5) / 5) * m, tear - 0.1 - (y + (b + 0.5) / 5) * m, T + 0.012, 0.95)
    // A play mark on the poster half.
    for (let i = 0; i < 1900; i++) {
      const u = r()
      const v = (r() * 2 - 1) * (1 - u)
      put(-0.14 + u * 0.36, 0.52 + v * 0.23, T + 0.02 + r() * 0.02, -1)
    }
    while (!full()) {
      const x = (r() * 2 - 1) * W
      const y = (r() * 2 - 1) * H
      if (inside(x, y)) put(x, y, r() < 0.25 ? T : -T, 0.32)
    }
  })
}

/** Watchdesk: its own data. Eight services deep, thirty days wide, height is the error rate. */
function telemetry() {
  return build(31, (put, r, full) => {
    const days = 30
    const rows = ERROR_RATES.length
    const sx = 2.1 / days
    const sz = 1.5 / rows
    const bw = sx * 0.36
    const bd = sz * 0.34
    const peak = 3.59
    const bars = ERROR_RATES.flatMap(([name, rates], z) =>
      rates.map((v, x) => ({
        x: (x - (days - 1) / 2) * sx,
        z: (z - (rows - 1) / 2) * -sz,
        h: 0.035 + 1.15 * Math.pow(v / peak, 0.85),
        hot: name === 'search' && x >= 20,
      })),
    )
    const area = bars.map((b) => 0.05 + b.h)
    const total = area.reduce((a, b) => a + b, 0)
    bars.forEach((b, i) => {
      const k = Math.round((area[i] / total) * COUNT * 0.985)
      for (let j = 0; j < k; j++) {
        const f = r()
        let dx = (r() * 2 - 1) * bw
        let dz = (r() * 2 - 1) * bd
        let y = r() * b.h
        // Mostly tops and corners, so each bar keeps its outline.
        let w = 1
        if (f < 0.34) y = b.h
        else if (f < 0.8) {
          dx = Math.sign(dx) * bw
          dz = Math.sign(dz) * bd
        } else {
          w = 0.6
          if (r() < 0.5) dx = Math.sign(dx) * bw
          else dz = Math.sign(dz) * bd
        }
        put(b.x + dx, y - 0.45, b.z + dz, b.hot ? -w : w)
      }
    })
    while (!full()) put((r() * 2 - 1) * 1.05, -0.45, (r() * 2 - 1) * 0.75, 0.4)
  })
}

/** UI Components: 27 of them, one cube each. */
function cubes() {
  return build(43, (put, r) => {
    const gap = 0.56
    const s = 0.215
    const per = Math.floor(COUNT / 27)
    for (let c = 0; c < 27; c++) {
      const cx = ((c % 3) - 1) * gap
      const cy = ((Math.floor(c / 3) % 3) - 1) * gap
      const cz = (Math.floor(c / 9) - 1) * gap
      const hot = c === 26
      for (let i = 0; i < per; i++) {
        const v = [(r() * 2 - 1) * s, (r() * 2 - 1) * s, (r() * 2 - 1) * s]
        const f = Math.floor(r() * 3)
        v[f] = Math.sign(v[f]) * s
        const edge = r() < 0.62
        if (edge) {
          const e = (f + 1 + Math.floor(r() * 2)) % 3
          v[e] = Math.sign(v[e]) * s
        }
        put(cx + v[0], cy + v[1], cz + v[2], (edge ? 1 : 0.5) * (hot ? -1 : 1))
      }
    }
  })
}

export const sculptures = [reel, pass, telemetry, cubes]
