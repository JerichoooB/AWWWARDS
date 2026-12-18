import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import Callouts from '../components/Callouts'
import { pauseOffscreen } from '../lib/offscreen'
import { pointer, prefersReducedMotion } from '../lib/store'

// Hadal snailfish: a soft, see-through tadpole shape. The tail undulates by
// morphing between three outlines with the same point count.
const HEAD = 'M110 165 C 110 115 152 92 205 94 C 265 97 305 118 365 132'
const BELLY = 'C 305 205 255 226 205 226 C 152 226 110 210 110 165 Z'
const shape = (a, b) => `${HEAD} ${a} ${b} ${BELLY}`
const MID = shape('C 455 152 565 158 650 160', 'C 565 170 455 182 365 194')
const UP = shape('C 450 140 560 130 646 136', 'C 562 148 452 170 365 194')
const DOWN = shape('C 455 160 565 180 646 190', 'C 565 196 455 196 365 194')

export default function Snailfish() {
  const root = useRef(null)
  const flee = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: -1, defaults: { duration: 0.8, ease: 'sine.inOut' } })
      tl.to('.snail__outline', { attr: { d: UP } })
        .to('.snail__outline', { attr: { d: MID } })
        .to('.snail__outline', { attr: { d: DOWN } })
        .to('.snail__outline', { attr: { d: MID } })
      gsap.to('.snail__fish', { x: -36, y: -10, duration: 6, ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.snail__pec', { rotation: -10, svgOrigin: '196 200', duration: 1.2, ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.snail__heart', { scale: 1.25, transformOrigin: '50% 50%', duration: 0.5, ease: 'power2.inOut', repeat: -1, yoyo: true })
    }, root)
    const stop = pauseOffscreen(ctx, root.current)
    return () => {
      stop()
      ctx.revert()
    }
  }, [])

  // Shy: it slides away when the cursor comes close, then drifts back.
  useEffect(() => {
    if (prefersReducedMotion()) return
    const cur = { x: 0, y: 0 }
    const tick = () => {
      const el = root.current
      if (!el || !flee.current) return
      const r = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      // Head of the fish is at about 30% across, 45% down.
      const hx = r.left + r.width * 0.3 + cur.x * (r.width / 620)
      const hy = r.top + r.height * 0.45 + cur.y * (r.height / 250)
      const dx = hx - pointer.x
      const dy = hy - pointer.y
      const d = Math.hypot(dx, dy)
      let tx = 0
      let ty = 0
      if (pointer.active && d < 190) {
        const k = (1 - d / 190) * 130
        tx = (dx / (d || 1)) * k
        ty = (dy / (d || 1)) * k * 0.5
      }
      cur.x += (tx - cur.x) * (tx ? 0.12 : 0.02)
      cur.y += (ty - cur.y) * (ty ? 0.12 : 0.02)
      flee.current.setAttribute('transform', `translate(${cur.x.toFixed(2)} ${cur.y.toFixed(2)})`)
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <div className="creature creature--snail" ref={root} data-cursor="Shy">
      <svg viewBox="70 70 620 250" role="img" aria-label="Illustration of a translucent hadal snailfish">
        <defs>
          <linearGradient id="snail-skin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffeceb" stopOpacity=".85" />
            <stop offset=".6" stopColor="#f4c9c9" stopOpacity=".6" />
            <stop offset="1" stopColor="#e7aeb3" stopOpacity=".5" />
          </linearGradient>
          <radialGradient id="snail-halo">
            <stop offset="0" stopColor="#ffd6db" stopOpacity=".18" />
            <stop offset="1" stopColor="#ffd6db" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="360" cy="170" rx="340" ry="140" fill="url(#snail-halo)" />
        <g ref={flee}>
        <g className="snail__fish">
          {/* The thick, faint stroke reads as the soft fin running around the tail */}
          <path className="snail__outline" d={MID} fill="none" stroke="rgba(255,225,228,.13)" strokeWidth="30" strokeLinejoin="round" />
          <path className="snail__pec" d="M196 200 C 196 256 226 290 276 300 C 262 268 246 236 232 206 Z M200 204 C 186 250 196 286 222 304 C 222 270 220 236 214 208 Z" fill="rgba(255,220,225,.28)" stroke="rgba(255,230,232,.4)" />
          <path className="snail__outline" d={MID} fill="url(#snail-skin)" stroke="rgba(255,240,240,.7)" strokeWidth="1.2" />
          {/* Internal organs showing through */}
          <path d="M196 148 C 300 150 420 156 560 160" stroke="rgba(160,90,100,.25)" strokeWidth="3" strokeDasharray="2 7" fill="none" />
          <ellipse cx="222" cy="184" rx="34" ry="18" fill="#f7d58e" opacity=".4" />
          <ellipse cx="268" cy="190" rx="22" ry="12" fill="#e8a49a" opacity=".35" />
          <circle className="snail__heart" cx="176" cy="198" r="6" fill="#e2566a" opacity=".55" />
          <circle cx="150" cy="148" r="7" fill="#2a1c2a" />
          <circle cx="152" cy="146" r="2" fill="#fff" opacity=".8" />
          <path d="M112 176 C 120 182 128 184 138 182" stroke="rgba(120,60,70,.5)" fill="none" strokeLinecap="round" />
          <path d="M150 104 C 170 98 190 96 210 98" stroke="rgba(255,255,255,.6)" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
        </g>
      </svg>
      <Callouts
        vb={[70, 70, 620, 250]}
        items={[
          { at: [330, 122], label: 'No scales, see-through skin', side: 'right', len: 40 },
          { at: [246, 284], label: 'Wide, soft pectoral fins', side: 'right', len: 40 },
        ]}
      />
    </div>
  )
}
