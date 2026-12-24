'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { site } from '@/content/site'

const N = 40

/** The portrait, as a liquid: drag through it and it settles back. */
export default function Portrait() {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = box.current, cv = canvas.current
    if (!el || !cv) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'low-power' })
    } catch {
      return
    }
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    const field = new Float32Array(N * N * 4)
    const flow = new THREE.DataTexture(field, N, N, THREE.RGBAFormat, THREE.FloatType)
    const half = renderer.extensions.has('OES_texture_float_linear')
    flow.minFilter = flow.magFilter = half ? THREE.LinearFilter : THREE.NearestFilter
    const plate = document.createElement('canvas')
    const picture = new THREE.CanvasTexture(plate)
    picture.colorSpace = THREE.NoColorSpace
    picture.generateMipmaps = false
    picture.minFilter = THREE.LinearFilter
    const uniforms = { uPic: { value: picture }, uFlow: { value: flow } }
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: /* glsl */ `
        varying vec2 vUv; uniform sampler2D uPic, uFlow;
        void main(){
          vec2 f = texture2D(uFlow, vUv).xy;
          vec2 uv = clamp(vUv - f, 0.001, 0.999);
          gl_FragColor = vec4(texture2D(uPic, uv).rgb, 1.0);
        }`,
    })
    const geo = new THREE.PlaneGeometry(2, 2)
    const scene = new THREE.Scene()
    scene.add(new THREE.Mesh(geo, mat))
    const cam = new THREE.Camera()

    let raf = 0
    const pos = { x: 0, y: 0, vx: 0, vy: 0, inside: false }
    const tick = () => {
      raf = 0
      let energy = 0
      const R = 0.24
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const o = (j * N + i) * 4
          // xy: how far the picture is pushed here. zw: how fast that is changing.
          if (pos.inside) {
            const dx = i / (N - 1) - pos.x
            const dy = (j / (N - 1) - pos.y) * 1.25
            const g = Math.exp(-(dx * dx + dy * dy) / (R * R * 0.32))
            field[o + 2] += pos.vx * g * 0.5
            field[o + 3] += pos.vy * g * 0.5
          }
          field[o + 2] = (field[o + 2] - field[o] * 0.03) * 0.86
          field[o + 3] = (field[o + 3] - field[o + 1] * 0.03) * 0.86
          field[o] = Math.max(-0.3, Math.min(0.3, field[o] + field[o + 2]))
          field[o + 1] = Math.max(-0.3, Math.min(0.3, field[o + 1] + field[o + 3]))
          energy += Math.abs(field[o]) + Math.abs(field[o + 1]) + Math.abs(field[o + 2]) + Math.abs(field[o + 3])
        }
      pos.vx *= 0.6
      pos.vy *= 0.6
      flow.needsUpdate = true
      renderer.render(scene, cam)
      if (energy > 0.15) raf = requestAnimationFrame(tick)
    }
    const wake = () => (raf ||= requestAnimationFrame(tick))

    const img = new window.Image()
    const paint = () => {
      const w = el.clientWidth, h = el.clientHeight
      if (!w || !img.naturalWidth) return
      const dpr = Math.min(devicePixelRatio || 1, 2)
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, false)
      plate.width = w * dpr
      plate.height = h * dpr
      const c = plate.getContext('2d')!
      c.fillStyle = getComputedStyle(el).backgroundColor
      c.fillRect(0, 0, plate.width, plate.height)
      const s = Math.max(plate.width / img.naturalWidth, plate.height / img.naturalHeight)
      const iw = img.naturalWidth * s, ih = img.naturalHeight * s
      c.drawImage(img, (plate.width - iw) / 2, (plate.height - ih) * site.portrait.focusY, iw, ih)
      picture.dispose()
      picture.needsUpdate = true
      renderer.render(scene, cam)
      setReady(true)
    }
    img.onload = paint
    img.src = site.portrait.src
    const ro = new ResizeObserver(paint)
    ro.observe(el)

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height
      if (pos.inside) {
        pos.vx = Math.max(-0.08, Math.min(0.08, x - pos.x))
        pos.vy = Math.max(-0.08, Math.min(0.08, y - pos.y))
      }
      Object.assign(pos, { x, y, inside: true })
      wake()
    }
    const out = () => (pos.inside = false)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', out)
    el.addEventListener('pointercancel', out)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      img.onload = null
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', out)
      el.removeEventListener('pointercancel', out)
      geo.dispose()
      mat.dispose()
      flow.dispose()
      picture.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div ref={box} className="portrait">
      <Image
        src={site.portrait.src}
        alt={site.portrait.alt}
        fill
        sizes="(max-width: 760px) 100vw, 42vw"
        style={{ objectFit: 'cover', objectPosition: `50% ${site.portrait.focusY * 100}%` }}
      />
      <canvas ref={canvas} aria-hidden="true" data-ready={ready || undefined} />
    </div>
  )
}
