import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import Callouts from '../components/Callouts'
import { pointer, prefersReducedMotion } from '../lib/store'

// Barreleye: its tubular eyes sit inside a clear dome and swivel to track the
// cursor, from straight up (0°) to straight forward (-90°).
const EYES = [
  { x: 262, y: 156, back: true },
  { x: 236, y: 162, back: false },
]

export default function Barreleye() {
  const root = useRef(null)
  const svg = useRef(null)
  const eyes = useRef([])

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.to('.barreleye__fish', { y: -12, duration: 3.2, ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.barreleye__pec', { rotation: 9, svgOrigin: '300 252', duration: 0.9, ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.barreleye__pelvic', { rotation: -7, svgOrigin: '336 272', duration: 1.1, ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.barreleye__tail', { skewY: 6, svgOrigin: '500 230', duration: 1.4, ease: 'sine.inOut', repeat: -1, yoyo: true })
    }, root)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const current = EYES.map(() => -20)
    const tick = () => {
      const s = svg.current
      if (!s) return
      const m = s.getScreenCTM()
      if (!m) return
      const t = performance.now() / 1000
      EYES.forEach((e, i) => {
        // Eye pivot in screen space.
        const sx = m.a * e.x + m.c * e.y + m.e
        const sy = m.b * e.x + m.d * e.y + m.f
        let target
        const dist = Math.hypot(pointer.x - sx, pointer.y - sy)
        if (pointer.active && dist < 900) {
          const ang = (Math.atan2(pointer.y - sy, pointer.x - sx) * 180) / Math.PI
          let r = ang + 90
          if (r > 180) r -= 360
          if (r < -180) r += 360
          target = Math.max(-100, Math.min(28, r))
        } else {
          target = -30 + Math.sin(t * 0.6) * 35
        }
        current[i] += (target - current[i]) * 0.08
        const el = eyes.current[i]
        if (el) el.setAttribute('transform', `translate(${e.x} ${e.y}) rotate(${current[i].toFixed(2)})`)
      })
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <div className="creature creature--barreleye" ref={root} data-cursor="Watching">
      <svg ref={svg} viewBox="120 70 460 300" role="img" aria-label="Illustration of a barreleye fish with a transparent head">
        <defs>
          <linearGradient id="be-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5a463a" />
            <stop offset=".6" stopColor="#3a2b23" />
            <stop offset="1" stopColor="#241914" />
          </linearGradient>
          <pattern id="be-scales" width="22" height="16" patternUnits="userSpaceOnUse">
            <path d="M0 16 A 11 11 0 0 1 22 16 M-11 8 A 11 11 0 0 1 11 8 M11 8 A 11 11 0 0 1 33 8" fill="none" stroke="rgba(255,230,210,.10)" strokeWidth="1" />
          </pattern>
          <linearGradient id="be-eye" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#1f5130" />
            <stop offset="1" stopColor="#5dd06a" />
          </linearGradient>
          <radialGradient id="be-lens">
            <stop offset="0" stopColor="#f2ffd0" />
            <stop offset=".45" stopColor="#a8ff5a" />
            <stop offset="1" stopColor="#3aa84a" />
          </radialGradient>
          <filter id="be-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="be-dome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d6fff4" stopOpacity=".22" />
            <stop offset="1" stopColor="#9ee7ff" stopOpacity=".05" />
          </linearGradient>
        </defs>

        <g className="barreleye__fish">
          {/* Fins behind the body */}
          <path className="barreleye__pelvic" d="M332 272 C 350 318 372 342 398 350 C 384 318 364 292 344 270 Z" fill="rgba(210,160,120,.35)" stroke="rgba(255,220,190,.35)" />
          <path d="M392 184 C 408 160 430 156 446 192 Z" fill="rgba(210,160,120,.45)" />
          <path d="M420 254 C 438 280 456 286 470 282 C 462 266 452 254 440 246 Z" fill="rgba(210,160,120,.4)" />
          <g className="barreleye__tail">
            <path d="M492 214 L 552 176 C 562 206 562 252 552 284 L 492 250 Z" fill="rgba(160,115,90,.75)" stroke="rgba(255,220,190,.3)" />
            <path d="M500 222 L 548 196 M500 230 L 554 230 M500 240 L 548 266" stroke="rgba(255,220,190,.25)" />
          </g>

          {/* Body */}
          <path d="M150 232 C 150 202 186 180 246 177 C 332 172 426 192 498 214 L 498 250 C 426 270 332 287 246 282 C 190 279 150 264 150 232 Z" fill="url(#be-body)" />
          <path d="M150 232 C 150 202 186 180 246 177 C 332 172 426 192 498 214 L 498 250 C 426 270 332 287 246 282 C 190 279 150 264 150 232 Z" fill="url(#be-scales)" />
          <path d="M190 252 C 280 262 400 252 490 236" stroke="rgba(255,230,210,.18)" fill="none" />
          {/* Mouth and nostrils (the "fake eyes") */}
          <path d="M151 238 L 164 240" stroke="#120b08" strokeWidth="2" strokeLinecap="round" />
          <circle cx="178" cy="220" r="6.5" fill="#160e0a" stroke="rgba(255,230,210,.35)" />
          <circle cx="192" cy="216" r="5" fill="#160e0a" stroke="rgba(255,230,210,.25)" />

          {/* Pectoral fin in front */}
          <path className="barreleye__pec" d="M296 252 C 332 296 380 318 424 316 C 398 294 356 268 304 246 Z" fill="rgba(220,170,130,.38)" stroke="rgba(255,225,195,.4)" />

          {/* Transparent dome and the eyes inside it */}
          <g>
            {EYES.map((e, i) => (
              <g key={i} ref={(el) => (eyes.current[i] = el)} transform={`translate(${e.x} ${e.y})`} opacity={e.back ? 0.55 : 1}>
                <rect x="-11" y="-50" width="22" height="58" rx="11" fill="url(#be-eye)" />
                <circle cy="-46" r="11" fill="url(#be-lens)" filter="url(#be-glow)" />
              </g>
            ))}
            <path
              d="M164 214 C 150 134 198 84 262 86 C 328 88 350 150 334 190 C 300 182 220 190 164 214 Z"
              fill="url(#be-dome)"
              stroke="rgba(214,255,244,.55)"
              strokeWidth="1.4"
            />
            <path d="M190 140 C 200 112 224 98 250 96" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      </svg>
      <Callouts
        vb={[120, 70, 460, 300]}
        items={[
          { at: [300, 96], label: 'Clear, fluid-filled head', side: 'right', len: 50 },
          { at: [226, 170], label: 'Tube-shaped eyes', side: 'left', len: 50 },
          { at: [178, 220], label: 'Nostrils, not eyes', side: 'left', len: 30 },
        ]}
      />
    </div>
  )
}
