import { useEffect, useRef } from 'react'
import { depth, pointer, prefersReducedMotion } from '../lib/store'

// One canvas, three kinds of particle whose visibility depends on depth:
//  - bubbles near the surface
//  - marine snow (falling organic flakes) through the middle
//  - bioluminescent sparks in the dark, which flare when the cursor is near
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const weights = {
  bubble: (d) => 1 - smooth(40, 260, d),
  snow: (d) => smooth(80, 500, d) * (0.9 - 0.4 * smooth(6000, 10000, d)),
  spark: (d) => smooth(600, 1600, d),
}

export default function Particles() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduced = prefersReducedMotion()
    let w = 0
    let h = 0
    let dpr = 1
    let raf
    let parts = []

    // Pre-rendered glow images, one per colour, so sparks are a cheap
    // drawImage instead of a new gradient for every spark on every frame.
    const SPRITE = 64
    const sprites = [165, 180, 195, 210].map((hue) => {
      const c = document.createElement('canvas')
      c.width = c.height = SPRITE
      const g = c.getContext('2d')
      const grad = g.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2)
      grad.addColorStop(0, `hsla(${hue},100%,80%,1)`)
      grad.addColorStop(0.18, `hsla(${hue},100%,65%,.55)`)
      grad.addColorStop(0.45, `hsla(${hue},100%,55%,.12)`)
      grad.addColorStop(1, `hsla(${hue},100%,50%,0)`)
      g.fillStyle = grad
      g.fillRect(0, 0, SPRITE, SPRITE)
      return c
    })

    const make = (kind, anywhere = true) => {
      const base = {
        kind,
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : kind === 'bubble' ? h + 10 : -10,
        z: 0.3 + Math.random() * 0.7, // pseudo depth, for parallax and size
        phase: Math.random() * Math.PI * 2,
        glow: 0,
        sprite: Math.floor(Math.random() * 4),
        blink: Math.random(),
      }
      return base
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const density = Math.min(1, (w * h) / (1440 * 900))
      const n = (k) => Math.round(k * (0.5 + 0.5 * density))
      parts = [
        ...Array.from({ length: n(45) }, () => make('bubble')),
        ...Array.from({ length: n(110) }, () => make('snow')),
        ...Array.from({ length: n(70) }, () => make('spark')),
      ]
    }
    resize()
    window.addEventListener('resize', resize)

    let last = performance.now()
    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const d = depth.value
      // Scrolling down makes everything stream upward past you.
      const stream = Math.max(-40, Math.min(40, depth.velocity)) * 60
      ctx.clearRect(0, 0, w, h)
      const wB = weights.bubble(d)
      const wS = weights.snow(d)
      const wK = weights.spark(d)
      const t = now / 1000

      for (const p of parts) {
        const wk = p.kind === 'bubble' ? wB : p.kind === 'snow' ? wS : wK
        // Motion
        if (p.kind === 'bubble') {
          p.y -= (20 + 40 * p.z) * dt
          p.x += Math.sin(t * 1.5 + p.phase) * 0.3
        } else if (p.kind === 'snow') {
          p.y += (6 + 10 * p.z) * dt
          p.x += Math.sin(t * 0.4 + p.phase) * 0.15
        } else {
          p.y += Math.sin(t * 0.3 + p.phase) * 0.12
          p.x += Math.cos(t * 0.25 + p.phase) * 0.12
        }
        if (!reduced) p.y -= stream * p.z * dt * 0.35

        if (p.y < -20) Object.assign(p, make(p.kind, false), { y: h + 10 })
        if (p.y > h + 20) Object.assign(p, make(p.kind, false), { y: -10 })
        if (p.x < -20) p.x = w + 10
        if (p.x > w + 20) p.x = -10
        if (wk < 0.01) continue

        if (p.kind === 'bubble') {
          const r = 1.2 + p.z * 3.5
          ctx.strokeStyle = `rgba(255,255,255,${0.55 * wk * p.z})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
          ctx.stroke()
        } else if (p.kind === 'snow') {
          const r = 0.6 + p.z * 1.6
          ctx.fillStyle = `rgba(225,240,245,${0.5 * wk * p.z})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
          ctx.fill()
        } else {
          // Spark: flare when the pointer passes close by, then fade slowly.
          if (pointer.active) {
            const dx = p.x - pointer.x
            const dy = p.y - pointer.y
            const dist = Math.hypot(dx, dy)
            if (dist < 150) p.glow = Math.min(1, p.glow + (1 - dist / 150) * 0.25)
          }
          // Occasional spontaneous flashes.
          if (Math.random() < 0.0008) p.glow = 1
          p.glow *= 0.975
          const twinkle = 0.25 + 0.2 * Math.sin(t * 2 + p.phase)
          const a = wk * (twinkle * 0.5 + p.glow)
          if (a < 0.01) continue
          const size = (1 + p.z * 1.5 + p.glow * 3) * 12
          ctx.globalAlpha = Math.min(1, a)
          ctx.drawImage(sprites[p.sprite], p.x - size / 2, p.y - size / 2, size, size)
          ctx.globalAlpha = 1
        }
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="particles" aria-hidden="true" />
}
