import * as THREE from 'three'
import type { Featured } from '@/content/projects'
import { COUNT, PRINT, printPortrait, sculptures } from './shapes'
import { backdropFrag, backdropVert, dotsFrag, dotsVert, screenFrag, screenVert } from './shaders'

/** All lengths are in screens of scroll. */
const HERO = 1.25
const EACH = 1.3
export const beats = (count: number) => ({
  total: HERO + EACH * count - EACH + 1.05,
  start: (k: number) => HERO + EACH * k,
  /** Where a link to project k should land: the picture whole and the words set. */
  land: (k: number) => HERO + EACH * k + 0.82,
})

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a))
const css = (el: Element, name: string) => {
  // Plain sRGB numbers: the shaders write straight to the screen.
  const c = new THREE.Color().setStyle(getComputedStyle(el).getPropertyValue(name).trim(), THREE.LinearSRGBColorSpace)
  return new THREE.Vector3(c.r, c.g, c.b)
}

/** One rem over its usual 16px: large screens scale the whole page up. */
const rootScale = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
/** The same as --page in the stylesheet. */
const pageWidth = (W: number) => Math.min(W, 1760 * rootScale())

/** Where the portrait stands on the first screen, in css pixels. */
export function heroFrame(W: number, H: number, narrow: boolean) {
  if (narrow) {
    // Matches .hero-portrait in the stylesheet.
    const top = 64 + W * (W / H >= 0.7 && W / H <= 0.9 ? 0.325 : 0.42)
    const height = Math.max(150, Math.min(W * 1.02, H - top - 236))
    return { left: (W - height * 0.8) / 2, top, height, width: height * 0.8 }
  }
  const page = pageWidth(W)
  const height = Math.min(H * 0.86, page * 0.5)
  const width = height * 0.8
  return { left: W - width - (W - page) / 2 - page * 0.045, top: H - height, height, width }
}

export type Engine = {
  setProgress: (screens: number) => void
  setVisible: (on: boolean) => void
  recolour: () => void
  dispose: () => void
}

export function createEngine(canvas: HTMLCanvasElement, host: HTMLElement, projects: Featured[], portrait: { src: string; focusY: number }, onPrinted: () => void): Engine | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  renderer.setClearColor(0, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30)
  camera.position.z = 1 / Math.tan((15 * Math.PI) / 180)

  // The sculptures stand on the turned field, so they take their accent from there.
  const turned = host.querySelector('.field-turn') ?? host

  // ---- uniforms, shared by the three materials
  const u = {
    uRift: { value: 0 }, uAspect: { value: 1 }, uCell: { value: 0.04 },
    uInk: { value: css(host, '--ink') }, uAccent: { value: css(turned, '--accent') },
    uTurn: { value: css(turned, '--ground') }, uTurnInk: { value: css(turned, '--ink') },
    uFrom: { value: 0 }, uTo: { value: 1 }, uT: { value: 0 }, uTime: { value: 0 }, uIntro: { value: 0 },
    uDpr: { value: 1 }, uUnit: { value: 1 }, uSize0: { value: 1 }, uDot: { value: 3 },
    uC0: { value: new THREE.Vector3() }, uC1: { value: new THREE.Vector3() },
    uR0: { value: new THREE.Matrix3() }, uR1: { value: new THREE.Matrix3() }, uTilt: { value: new THREE.Matrix3() },
    uPlane: { value: new THREE.Vector2() }, uGrid: { value: new THREE.Vector2(160, 100) },
    uMouse: { value: new THREE.Vector2(9, 9) }, uPush: { value: 0 },
    uTex: { value: null as THREE.Texture | null }, uDots: { value: 1 }, uSharp: { value: 0 },
  }

  const quad = new THREE.PlaneGeometry(2, 2)
  const backdrop = new THREE.Mesh(quad, new THREE.ShaderMaterial({
    vertexShader: backdropVert, fragmentShader: backdropFrag, uniforms: u, depthTest: false, depthWrite: false,
  }))
  const screenMat = new THREE.ShaderMaterial({
    vertexShader: screenVert, fragmentShader: screenFrag, uniforms: u, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
  })
  const screen = new THREE.Mesh(quad, screenMat)

  const geo = new THREE.BufferGeometry()
  const pos = new Float32Array(COUNT * 3)
  const rnd = new Float32Array(COUNT * 4)
  const idx = new Float32Array(COUNT)
  for (let i = 0; i < COUNT; i++) {
    for (let k = 0; k < 4; k++) rnd[i * 4 + k] = Math.random()
    idx[i] = i
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  // Empty until the portrait has loaded.
  geo.setAttribute('s0', new THREE.BufferAttribute(new Float32Array(COUNT * 4).fill(-1), 4))
  geo.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3))
  let printed = 0
  const img = new Image()
  img.onload = () => {
    const { dots: d, tint } = printPortrait(img, portrait.focusY)
    geo.setAttribute('s0', new THREE.BufferAttribute(d, 4))
    geo.setAttribute('tint', new THREE.BufferAttribute(tint, 3))
    printed = performance.now()
    onPrinted()
  }
  img.src = portrait.src
  sculptures.forEach((make, i) => geo.setAttribute(`s${i + 1}`, new THREE.BufferAttribute(make(), 4)))
  geo.setAttribute('rnd', new THREE.BufferAttribute(rnd, 4))
  geo.setAttribute('idx', new THREE.BufferAttribute(idx, 1))
  const dots = new THREE.Points(geo, new THREE.ShaderMaterial({
    vertexShader: dotsVert, fragmentShader: dotsFrag, uniforms: u, transparent: true, depthTest: false, depthWrite: false,
  }))
  ;[backdrop, dots, screen].forEach((o, i) => {
    o.frustumCulled = false
    o.renderOrder = i
    scene.add(o)
  })

  // ---- layout
  let W = 0, H = 0, narrow = false
  const textures: (THREE.Texture | null)[] = projects.map(() => null)
  let loadedFor: boolean | null = null
  const loader = new THREE.TextureLoader()
  function loadTextures() {
    if (loadedFor === narrow) return
    loadedFor = narrow
    const mobile = narrow
    projects.forEach((p, i) =>
      loader.load(mobile ? p.imageMobile : p.image, (t) => {
        if (loadedFor !== mobile) return t.dispose()
        t.colorSpace = THREE.NoColorSpace
        t.generateMipmaps = true
        t.minFilter = THREE.LinearMipmapLinearFilter
        t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
        renderer.initTexture(t)
        textures[i]?.dispose()
        textures[i] = t
      }),
    )
  }
  function layout() {
    W = host.clientWidth
    H = host.clientHeight
    if (!W || !H) return
    narrow = W / H <= 0.9 || (W <= 760 && H > 520)
    const dpr = Math.min(window.devicePixelRatio || 1, narrow ? 2 : 1.75)
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H, false)
    const A = W / H
    camera.aspect = A
    camera.updateProjectionMatrix()
    const unit = H / 2
    u.uAspect.value = A
    u.uDpr.value = dpr
    u.uUnit.value = unit
    u.uCell.value = (narrow ? 20 : 26) / H
    // The same frame the plain picture sits in, so one can take over from the other.
    const f = heroFrame(W, H, narrow)
    u.uC0.value.set(((f.left + f.width / 2) / W * 2 - 1) * A, 1 - ((f.top + f.height / 2) / H) * 2, f.height / H)
    u.uSize0.value = (f.height / PRINT.rows)
    // The work: right of the words on a desk, above them on a phone.
    if (narrow) {
      // Between the bar and the words, whatever is left on a small phone.
      const tall = W >= 600 ? Math.min((W - 80) * 1.25, H - 84 - 400) : Math.min((W - 40) * 1.25, H * 0.5, H - 64 - (W < 310 ? 400 : W < 400 ? 372 : 340))
      const w = tall / 2.5 / unit
      u.uPlane.value.set(w, w * 1.25)
      u.uGrid.value.set(113, 141)
      u.uC1.value.set(0, 1 - ((W >= 600 ? 84 : 64) + tall / 2) / unit, w * 1.02)
    } else {
      const k = rootScale()
      const page = pageWidth(W)
      const w = Math.min((page * (H <= 520 ? 0.255 : 0.2725)) / unit, 1.16, (H - (H <= 520 ? 132 : 84 * k)) / unit / 1.25)
      u.uPlane.value.set(w, w * 0.625)
      u.uGrid.value.set(160, 100)
      u.uC1.value.set(A - w - ((W - page) / 2 + (H <= 520 ? 24 : 56 * k)) / unit, Math.min(0.06, 1 - (72 * k) / unit - w * 0.625), Math.min(0.72, w * 0.68))
    }
    u.uDot.value = narrow ? 2.1 : 3.1
    loadTextures()
  }
  const ro = new ResizeObserver(layout)
  ro.observe(host)
  layout()

  // ---- the hand
  const mouse = new THREE.Vector2(9, 9)
  let push = 0
  let drag: { x: number; id: number } | null = null
  let turn = 0
  let turnV = 0
  const move = (e: PointerEvent) => {
    const r = host.getBoundingClientRect()
    mouse.set((((e.clientX - r.left) / W) * 2 - 1) * (W / H), -(((e.clientY - r.top) / H) * 2 - 1))
    push = 1
    if (drag && e.pointerId === drag.id) {
      turnV = (e.clientX - drag.x) * 0.006
      turn += turnV
      drag.x = e.clientX
    }
  }
  const down = (e: PointerEvent) => {
    if (!(e.target as Element).closest('a,button')) drag = { x: e.clientX, id: e.pointerId }
    move(e)
  }
  const up = (e: PointerEvent) => {
    drag = null
    if (e.pointerType !== 'mouse') push = 0
  }
  const leave = () => (push = 0)
  host.addEventListener('pointermove', move)
  host.addEventListener('pointerdown', down)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up)
  host.addEventListener('pointerleave', leave)

  // ---- score
  let target = 0
  let P = 0
  let visible = true
  const e1 = new THREE.Euler()
  const m4 = new THREE.Matrix4()
  const rot = (k: number, time: number, out: THREE.Matrix3) => {
    const sway = Math.sin(time * 0.45)
    const lean = push ? mouse : { x: 0, y: 0 }
    if (k === 0) e1.set(lean.y * -0.1, sway * 0.06 + lean.x * 0.13 + turn, 0)
    else {
      const a = projects[(k - 1) >> 1].angle
      e1.set(a[0], a[1] + sway * 0.28 + turn, 0)
    }
    const size = k > 0 && narrow ? (projects[(k - 1) >> 1].phoneScale ?? 1) : 1
    out.setFromMatrix4(m4.makeRotationFromEuler(e1)).multiplyScalar(size)
  }
  const B = beats(projects.length)

  function score(time: number) {
    u.uRift.value = ramp(P, 0.22, 1.02)
    let from = 0, to = 1, t = ramp(P, 0.4, HERO), sharp = 0
    if (P >= HERO) {
      const k = Math.min(projects.length - 1, Math.floor((P - HERO) / EACH))
      const l = P - B.start(k)
      if (l < 0.66 || k === projects.length - 1) {
        from = 2 * k + 1
        to = from + 1
        t = ramp(l, 0.2, 0.6)
        sharp = ramp(l, 0.58, 0.8)
      } else {
        sharp = l < 0.96 ? ramp(l, 0.58, 0.8) : 1 - ramp(l, 0.95, 1.03)
        from = 2 * k + 2
        to = from + 1
        t = ramp(l, 1.0, EACH)
      }
    }
    u.uFrom.value = from
    u.uTo.value = to
    u.uT.value = t
    const grid = from > 0 && from % 2 === 0 ? from : to % 2 === 0 ? to : 0
    const tex = grid ? textures[grid / 2 - 1] : null
    u.uTex.value = tex ?? textures[0] ?? null
    u.uSharp.value = tex ? sharp : 0
    screen.visible = !!tex && sharp > 0
    u.uDots.value = 1 - ramp(u.uSharp.value, 0.02, 0.2)
    dots.visible = u.uDots.value > 0
    rot(from, time, u.uR0.value)
    rot(to, time, u.uR1.value)
    const lx = push ? mouse.x : 0
    const ly = push ? mouse.y : 0
    tilt.x += (ly * -0.07 - tilt.x) * 0.08
    tilt.y += (lx * 0.09 - tilt.y) * 0.08
    e1.set(tilt.x, narrow ? tilt.y : -0.1 + tilt.y, 0)
    u.uTilt.value.setFromMatrix4(m4.makeRotationFromEuler(e1))
  }
  const tilt = { x: 0, y: 0 }

  const colour = {
    ink: css(host, '--ink'),
  }
  let last = performance.now()
  const t0 = last
  let raf = 0
  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    if (!visible) {
      last = now
      return
    }
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const time = (now - t0) / 1000
    const k = 1 - Math.exp(-dt * 11)
    P += (target - P) * k
    if (Math.abs(target - P) < 0.0004) P = target
    if (!drag) {
      turn += turnV
      turnV *= Math.exp(-dt * 3.2)
      // Ease back to the front, by the nearest way round.
      turn -= Math.sin(turn) * dt * 0.5
    }
    u.uInk.value.lerp(colour.ink, 1 - Math.exp(-dt * 14))
    u.uTime.value = time
    u.uIntro.value = printed ? clamp((now - printed) / 1500) : 0
    u.uMouse.value.lerp(mouse, 1 - Math.exp(-dt * 12))
    u.uPush.value += (push - u.uPush.value) * (1 - Math.exp(-dt * 6))
    score(time)
    renderer.render(scene, camera)
  }
  raf = requestAnimationFrame(frame)

  return {
    setProgress: (v) => (target = v),
    setVisible: (on) => (visible = on),
    recolour: () => {
      colour.ink = css(host, '--ink')
      u.uAccent.value.copy(css(turned, '--accent'))
      u.uTurn.value.copy(css(turned, '--ground'))
      u.uTurnInk.value.copy(css(turned, '--ink'))
    },
    dispose: () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      img.onload = null
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerdown', down)
      host.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      textures.forEach((t) => t?.dispose())
      geo.dispose()
      quad.dispose()
      ;[backdrop, dots, screen].forEach((o) => (o.material as THREE.Material).dispose())
      renderer.dispose()
    },
  }
}
