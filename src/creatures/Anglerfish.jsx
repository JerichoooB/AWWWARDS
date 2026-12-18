import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import Callouts from '../components/Callouts'
import { pauseOffscreen } from '../lib/offscreen'
import { pointer, prefersReducedMotion } from '../lib/store'

// Humpback anglerfish. The body is hidden in darkness: only the glowing lure
// and a torch-light circle that follows the cursor reveal it.
const ESCA = { x: 172, y: 62 }

function teeth(from, to, normal, n, base) {
  const out = []
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    const x = from[0] + (to[0] - from[0]) * t
    const y = from[1] + (to[1] - from[1]) * t
    const dx = (to[0] - from[0]) / Math.hypot(to[0] - from[0], to[1] - from[1])
    const dy = (to[1] - from[1]) / Math.hypot(to[0] - from[0], to[1] - from[1])
    const len = base + ((i * 7) % 3) * 6
    out.push(
      `M${(x - dx * 3).toFixed(1)} ${(y - dy * 3).toFixed(1)} L${(x + normal[0] * len).toFixed(1)} ${(y + normal[1] * len).toFixed(1)} L${(x + dx * 3).toFixed(1)} ${(y + dy * 3).toFixed(1)} Z`,
    )
  }
  return out
}
const UPPER = teeth([216, 206], [258, 282], [-0.87, 0.49], 7, 16)
const LOWER = teeth([192, 326], [258, 288], [-0.5, -0.87], 7, 14)

export default function Anglerfish() {
  const root = useRef(null)
  const body = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.to('.angler__rod', { rotation: 7, svgOrigin: '300 116', duration: 2.6, ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.angler__esca-glow', { scale: 1.25, opacity: 0.7, transformOrigin: '50% 50%', duration: 1.3, ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.angler__fish', { y: -8, x: 6, duration: 4, ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.angler__fin', { rotation: 12, svgOrigin: '384 296', duration: 0.8, ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.angler__tail', { skewY: 8, svgOrigin: '505 258', duration: 1.6, ease: 'sine.inOut', repeat: -1, yoyo: true })
    }, root)
    const stop = pauseOffscreen(ctx, root.current)
    return () => {
      stop()
      ctx.revert()
    }
  }, [])

  // Torch: move the mask's light circle to the cursor, or sweep on its own
  // when the cursor is away (and on touch screens).
  useEffect(() => {
    const pos = { x: 0, y: 0 }
    let init = false
    const tick = () => {
      const el = root.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const t = performance.now() / 1000
      const near =
        pointer.active &&
        pointer.x > r.left - 160 &&
        pointer.x < r.right + 160 &&
        pointer.y > r.top - 160 &&
        pointer.y < r.bottom + 160
      const tx = near ? pointer.x - r.left : r.width * (0.55 + 0.25 * Math.cos(t * 0.45))
      const ty = near ? pointer.y - r.top : r.height * (0.55 + 0.2 * Math.sin(t * 0.7))
      if (!init) {
        pos.x = tx
        pos.y = ty
        init = true
      }
      pos.x += (tx - pos.x) * 0.12
      pos.y += (ty - pos.y) * 0.12
      el.style.setProperty('--mx', `${pos.x.toFixed(1)}px`)
      el.style.setProperty('--my', `${pos.y.toFixed(1)}px`)
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <div className="creature creature--angler" ref={root} data-cursor="Torch">
      {/* Body layer, masked by the torch and the lure's own glow */}
      <svg ref={body} className="angler__body" viewBox="110 10 500 390" role="img" aria-label="Illustration of a humpback anglerfish with a glowing lure">
        <defs>
          <radialGradient id="ang-skin" cx="55%" cy="40%" r="65%">
            <stop offset="0" stopColor="#66707a" />
            <stop offset=".55" stopColor="#343b44" />
            <stop offset="1" stopColor="#171b21" />
          </radialGradient>
          <radialGradient id="ang-mouth" cx="30%" cy="60%">
            <stop offset="0" stopColor="#3a0f14" />
            <stop offset="1" stopColor="#050203" />
          </radialGradient>
        </defs>
        <g className="angler__fish">
          <g className="angler__tail">
            <path d="M505 245 C 540 208 578 202 596 214 C 584 248 584 272 596 304 C 574 312 540 300 505 272 Z" fill="#1d2228" stroke="rgba(180,200,210,.25)" />
            <path d="M510 252 L 588 222 M512 260 L 590 262 M510 268 L 586 296" stroke="rgba(180,200,210,.18)" />
          </g>
          <path d="M420 130 C 440 108 466 114 472 142 Z" fill="#1d2228" stroke="rgba(180,200,210,.2)" />
          <path
            d="M216 202 C 232 140 302 108 372 112 C 462 118 516 186 510 256 C 504 332 444 382 360 384 C 290 386 232 362 188 330 C 216 316 240 302 262 288 C 246 262 230 236 216 202 Z"
            fill="url(#ang-skin)"
            stroke="rgba(200,225,235,.45)"
            strokeWidth="1.4"
          />
          {/* Skin bumps */}
          {[
            [330, 160], [380, 150], [430, 190], [470, 240], [440, 300], [380, 340], [320, 330], [300, 200], [350, 240], [410, 250],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="rgba(200,215,225,.16)" />
          ))}
          <path d="M218 204 C 230 238 246 264 262 288 C 240 302 216 316 190 329 C 184 290 194 240 218 204 Z" fill="url(#ang-mouth)" />
          {UPPER.map((d) => (
            <path key={d} d={d} fill="#e9eef0" opacity=".9" />
          ))}
          {LOWER.map((d) => (
            <path key={d} d={d} fill="#e9eef0" opacity=".9" />
          ))}
          <circle cx="276" cy="198" r="8" fill="#c9d4d8" opacity=".55" />
          <circle cx="274" cy="198" r="3.5" fill="#050608" />
          <path className="angler__fin" d="M384 296 C 412 328 444 336 460 320 C 446 298 414 286 388 288 Z" fill="#232930" stroke="rgba(180,200,210,.25)" />
        </g>
      </svg>

      {/* Lure layer, always visible */}
      <svg className="angler__lure" viewBox="110 10 500 390" aria-hidden="true">
        <defs>
          <radialGradient id="esca-glow">
            <stop offset="0" stopColor="#e9fffb" stopOpacity="1" />
            <stop offset=".2" stopColor="#7dffe0" stopOpacity=".55" />
            <stop offset="1" stopColor="#3affc6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="angler__fish">
          <g className="angler__rod">
            <path d="M300 116 C 290 50 232 30 178 58" fill="none" stroke="rgba(160,190,200,.55)" strokeWidth="2.2" strokeLinecap="round" />
            <circle className="angler__esca-glow" cx={ESCA.x} cy={ESCA.y} r="70" fill="url(#esca-glow)" />
            <circle cx={ESCA.x} cy={ESCA.y} r="9" fill="#f4fffd" />
            <path d={`M${ESCA.x - 4} ${ESCA.y + 8} q -4 10 -10 14 M${ESCA.x + 3} ${ESCA.y + 8} q 2 10 0 16`} stroke="#9fffe6" strokeWidth="1" fill="none" opacity=".8" />
          </g>
        </g>
      </svg>

      <Callouts
        vb={[110, 10, 500, 390]}
        items={[
          { at: [184, 64], label: 'Lure lit by glowing bacteria', side: 'right', len: 90 },
          { at: [222, 262], label: 'Teeth fold inward, so prey can only go one way', side: 'left', len: 40 },
          { at: [452, 320], label: 'Stretchy stomach', side: 'right', len: 50 },
        ]}
      />
    </div>
  )
}
