import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import Callouts from '../components/Callouts'
import { pauseOffscreen } from '../lib/offscreen'
import { prefersReducedMotion } from '../lib/store'

// Dumbo octopus, front view. Ear fins flap, the webbed arms pulse like an
// umbrella, and hovering makes it do a little happy flip.
const OPEN_TIPS = [[112, 338], [165, 350], [212, 356], [250, 362], [288, 356], [335, 350], [388, 338]]
const CLOSED_TIPS = [[150, 376], [185, 388], [222, 396], [250, 402], [278, 396], [315, 388], [350, 376]]

const webPath = (tips, side) => {
  const [l, ...rest] = tips
  const r = rest[rest.length - 1]
  const mids = rest.slice(0, -1)
  let d = `M${side[0]} 205 C ${side[0] - 22} 262 ${l[0]} 300 ${l[0]} ${l[1]}`
  let prev = l
  for (const p of [...mids, r]) {
    const cx = (prev[0] + p[0]) / 2
    const cy = Math.min(prev[1], p[1]) - 26
    d += ` Q ${cx} ${cy} ${p[0]} ${p[1]}`
    prev = p
  }
  d += ` C ${r[0]} 300 ${side[1] + 22} 262 ${side[1]} 205 Z`
  return d
}
const WEB_OPEN = webPath(OPEN_TIPS, [150, 350])
const WEB_CLOSED = webPath(CLOSED_TIPS, [165, 335])
const armPath = (tips) =>
  tips.map(([x, y]) => `M250 236 Q ${250 + (x - 250) * 0.4} ${236 + (y - 236) * 0.7} ${x} ${y}`).join(' ')
const ARMS_OPEN = armPath(OPEN_TIPS)
const ARMS_CLOSED = armPath(CLOSED_TIPS)

export default function Dumbo() {
  const root = useRef(null)
  const hello = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const pulse = { duration: 1.5, ease: 'sine.inOut', repeat: -1, yoyo: true }
      gsap.fromTo('.dumbo__web', { attr: { d: WEB_OPEN } }, { attr: { d: WEB_CLOSED }, ...pulse })
      gsap.fromTo('.dumbo__arms', { attr: { d: ARMS_OPEN } }, { attr: { d: ARMS_CLOSED }, ...pulse })
      gsap.fromTo('.dumbo__fin--l', { rotation: 18 }, { rotation: -22, svgOrigin: '184 150', duration: 0.75, ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.fromTo('.dumbo__fin--r', { rotation: -18 }, { rotation: 22, svgOrigin: '316 150', duration: 0.75, ease: 'sine.inOut', repeat: -1, yoyo: true })
      // Rises when the web closes (a push), sinks when it opens.
      gsap.to('.dumbo__body', { y: -26, duration: 1.5, ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap.to('.dumbo__drift', { x: 24, rotation: 4, svgOrigin: '250 220', duration: 5, ease: 'sine.inOut', repeat: -1, yoyo: true })
      gsap
        .timeline({ repeat: -1, repeatDelay: 3.4 })
        .to('.dumbo__eye', { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.08 })
        .to('.dumbo__eye', { scaleY: 1, duration: 0.1 })

      hello.current = gsap
        .timeline({ paused: true, data: 'manual' })
        .to('.dumbo__hello', { y: -40, rotation: 360, svgOrigin: '250 220', duration: 1.1, ease: 'power3.out' })
        .to('.dumbo__hello', { y: 0, duration: 0.9, ease: 'bounce.out' })
        .set('.dumbo__hello', { rotation: 0 })
    }, root)
    const stop = pauseOffscreen(ctx, root.current)
    return () => {
      stop()
      ctx.revert()
    }
  }, [])

  const sayHello = () => {
    const tl = hello.current
    if (!tl || tl.isActive()) return
    tl.restart()
    gsap.fromTo(root.current.querySelectorAll('.dumbo__cheek'), { opacity: 0.2 }, { opacity: 0.9, duration: 0.4, yoyo: true, repeat: 1, repeatDelay: 1 })
  }

  return (
    <div className="creature creature--dumbo" ref={root} onPointerEnter={sayHello}
      onClick={sayHello} data-cursor="Hello">
      <svg viewBox="40 30 420 420" role="img" aria-label="Illustration of a dumbo octopus flapping its ear-like fins">
        <defs>
          <radialGradient id="dumbo-skin" cx="50%" cy="30%" r="70%">
            <stop offset="0" stopColor="#ffd9c4" />
            <stop offset=".45" stopColor="#f29a7f" />
            <stop offset="1" stopColor="#b9534f" />
          </radialGradient>
          <linearGradient id="dumbo-web" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ef8f75" stopOpacity=".95" />
            <stop offset="1" stopColor="#c6605a" stopOpacity=".7" />
          </linearGradient>
          <radialGradient id="dumbo-halo">
            <stop offset="0" stopColor="#ffb59d" stopOpacity=".25" />
            <stop offset="1" stopColor="#ffb59d" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="250" cy="230" r="230" fill="url(#dumbo-halo)" />
        <g className="dumbo__drift">
          <g className="dumbo__hello">
            <g className="dumbo__body">
              <path className="dumbo__web" d={WEB_OPEN} fill="url(#dumbo-web)" stroke="rgba(255,215,200,.45)" strokeWidth="1.2" />
              <path className="dumbo__arms" d={ARMS_OPEN} fill="none" stroke="rgba(150,50,50,.35)" strokeWidth="2" />
              <path className="dumbo__fin dumbo__fin--l" d="M184 140 C 146 96 92 88 76 116 C 86 152 140 164 188 160 Z" fill="url(#dumbo-skin)" stroke="rgba(255,215,200,.5)" />
              <path className="dumbo__fin dumbo__fin--r" d="M316 140 C 354 96 408 88 424 116 C 414 152 360 164 312 160 Z" fill="url(#dumbo-skin)" stroke="rgba(255,215,200,.5)" />
              <path d="M168 218 C 150 126 196 58 250 58 C 304 58 350 126 332 218 C 300 236 200 236 168 218 Z" fill="url(#dumbo-skin)" />
              <path d="M200 90 C 214 74 232 68 250 68" stroke="rgba(255,255,255,.55)" strokeWidth="5" strokeLinecap="round" fill="none" />
              {[[226, 110], [276, 104], [250, 136], [212, 142], [292, 140]].map(([x, y]) => (
                <circle key={`${x}${y}`} cx={x} cy={y} r="3.5" fill="#c0605a" opacity=".45" />
              ))}
              <ellipse className="dumbo__cheek" cx="196" cy="198" rx="13" ry="7" fill="#ff6f7a" opacity=".2" />
              <ellipse className="dumbo__cheek" cx="304" cy="198" rx="13" ry="7" fill="#ff6f7a" opacity=".2" />
              <g className="dumbo__eye">
                <circle cx="214" cy="176" r="14" fill="#1b0f12" />
                <circle cx="219" cy="171" r="4.5" fill="#fff" />
              </g>
              <g className="dumbo__eye">
                <circle cx="286" cy="176" r="14" fill="#1b0f12" />
                <circle cx="291" cy="171" r="4.5" fill="#fff" />
              </g>
            </g>
          </g>
        </g>
      </svg>
      <Callouts
        vb={[40, 30, 420, 420]}
        items={[
          { at: [92, 118], label: 'Ear-like fins to swim', side: 'left', len: 30 },
          { at: [124, 320], label: 'Webbed arms, like an umbrella', side: 'left', len: 30 },
          { at: [262, 60], label: 'Soft, jelly-like mantle', side: 'right', len: 90 },
        ]}
      />
    </div>
  )
}
