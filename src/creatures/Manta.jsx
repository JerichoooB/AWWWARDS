import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import Callouts from '../components/Callouts'
import { pauseOffscreen } from '../lib/offscreen'
import { pointer, prefersReducedMotion } from '../lib/store'

// Giant oceanic manta, seen from above. The wing outline is morphed between
// "up" and "down" shapes (same point count) to make it fly.
const WINGS_UP =
  'M300 100 C 322 98 345 104 362 120 C 422 130 498 158 556 196 C 512 222 440 244 378 266 C 356 282 338 296 318 302 L 303 420 L 297 420 L 282 302 C 262 296 244 282 222 266 C 160 244 88 222 44 196 C 102 158 178 130 238 120 C 255 104 278 98 300 100 Z'
const WINGS_DOWN =
  'M300 100 C 322 98 345 104 362 120 C 418 148 492 185 552 245 C 510 252 440 258 378 272 C 356 284 338 296 318 302 L 303 420 L 297 420 L 282 302 C 262 296 244 284 222 272 C 160 258 90 252 48 245 C 108 185 182 148 238 120 C 255 104 278 98 300 100 Z'

const FISH = Array.from({ length: 9 }, (_, i) => ({
  x: 40 + ((i * 67) % 520),
  y: 40 + ((i * 113) % 360),
  s: 0.6 + ((i * 7) % 5) / 10,
  d: (i % 4) * 0.7,
}))

export default function Manta() {
  const root = useRef(null)
  const look = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const section = root.current.closest('section')
    const ctx = gsap.context(() => {
      gsap.fromTo('.manta__outline', { attr: { d: WINGS_UP } }, { attr: { d: WINGS_DOWN }, duration: 1.9, ease: 'sine.inOut', repeat: -1, yoyo: true })
      // The body rises a touch on each downstroke.
      gsap.to('.manta__flyer', { y: -10, duration: 1.9, ease: 'sine.inOut', repeat: -1, yoyo: true })
      // Glide across the stage as you scroll, banking as it turns.
      gsap.fromTo(
        '.manta__glide',
        { x: -22, y: 22, rotation: -5 },
        {
          x: 20,
          y: -18,
          rotation: 4,
          ease: 'none',
          svgOrigin: '300 260',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1.2 },
        },
      )
      gsap.utils.toArray('.manta__fish').forEach((f, i) => {
        gsap.to(f, { x: '+=40', y: '-=12', duration: 3 + (i % 3), ease: 'sine.inOut', repeat: -1, yoyo: true, delay: i * 0.3 })
      })
    }, root)
    const stop = pauseOffscreen(ctx, root.current)
    return () => {
      stop()
      ctx.revert()
    }
  }, [])

  // Leans and drifts toward the cursor, as if curious.
  useEffect(() => {
    if (prefersReducedMotion()) return
    const cur = { x: 0, y: 0, r: 0 }
    const tick = () => {
      const el = root.current
      const g = look.current
      if (!el || !g) return
      const r = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const near = pointer.active && Math.abs(pointer.y - cy) < window.innerHeight * 0.6
      const tx = near ? Math.max(-1, Math.min(1, (pointer.x - cx) / (r.width * 0.8))) : 0
      const ty = near ? Math.max(-1, Math.min(1, (pointer.y - cy) / (r.height * 0.8))) : 0
      cur.x += (tx * 26 - cur.x) * 0.04
      cur.y += (ty * 18 - cur.y) * 0.04
      cur.r += (tx * 9 - cur.r) * 0.04
      g.setAttribute('transform', `translate(${cur.x.toFixed(2)} ${cur.y.toFixed(2)}) rotate(${cur.r.toFixed(2)} 300 260)`)
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <div className="creature creature--manta" ref={root} data-cursor="Curious">
      <svg viewBox="0 0 600 440" role="img" aria-label="Illustration of a giant manta ray seen from above">
        <defs>
          <linearGradient id="manta-skin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#24495a" />
            <stop offset=".55" stopColor="#11303f" />
            <stop offset="1" stopColor="#0a2230" />
          </linearGradient>
          <radialGradient id="manta-sheen" cx="50%" cy="30%" r="60%">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".22" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <filter id="manta-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>

        {FISH.map((f, i) => (
          <g key={i} className="manta__fish" transform={`translate(${f.x} ${f.y}) scale(${f.s})`} opacity=".55">
            <path d="M0 0 C 6 -5 16 -5 22 0 C 16 5 6 5 0 0 Z M22 0 L 29 -5 L 28 0 L 29 5 Z" fill="#e8fbf8" />
          </g>
        ))}

        <g ref={look}>
        <g className="manta__glide">
          <g className="manta__flyer">
            <path className="manta__outline" d={WINGS_UP} fill="#06202c" opacity=".35" filter="url(#manta-shadow)" transform="translate(16 34)" />
            <path className="manta__outline" d={WINGS_UP} fill="url(#manta-skin)" stroke="rgba(220,250,250,.25)" strokeWidth="1" />
            <path className="manta__outline" d={WINGS_UP} fill="url(#manta-sheen)" />
            {/* Pale shoulder markings */}
            <path d="M266 132 C 246 142 228 152 208 166 C 232 163 253 156 271 148 Z" fill="#cfe6e6" opacity=".55" />
            <path d="M334 132 C 354 142 372 152 392 166 C 368 163 347 156 329 148 Z" fill="#cfe6e6" opacity=".55" />
            {/* Cephalic fins, rolled up */}
            <path d="M284 104 C 276 92 272 80 278 68 C 287 77 293 91 293 103 Z" fill="#163a4a" />
            <path d="M316 104 C 324 92 328 80 322 68 C 313 77 307 91 307 103 Z" fill="#163a4a" />
            <circle cx="268" cy="114" r="3" fill="#cfe6e6" opacity=".8" />
            <circle cx="332" cy="114" r="3" fill="#cfe6e6" opacity=".8" />
            {/* Spine line */}
            <path d="M300 112 L 300 300" stroke="rgba(220,250,250,.12)" strokeWidth="2" />
          </g>
        </g>
        </g>
      </svg>
      <Callouts
        vb={[0, 0, 600, 440]}
        items={[
          { at: [322, 74], label: 'Cephalic fins steer plankton into the mouth', side: 'right', len: 60 },
          { at: [234, 156], label: 'Pale shoulder markings', side: 'left', len: 70 },
          { at: [548, 212], label: 'Wingspan up to 7 m', side: 'right', len: 22 },
        ]}
      />
    </div>
  )
}
