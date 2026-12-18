import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { MAX_DEPTH, ZONES } from '../lib/zones'
import { scrollToTarget } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/store'

export default function Trench({ onSources }) {
  const root = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const st = { trigger: root.current, start: 'top 55%', toggleActions: 'play none none reverse' }
      const tl = gsap.timeline({ scrollTrigger: st })
      tl.from('.trench__eyebrow', { opacity: 0, y: 20, duration: 1, ease: 'expo.out' })
        .from('.trench__title .line > span', { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.1 }, '<0.1')
        .from('.trench__fade', { opacity: 0, y: 20, duration: 1, ease: 'expo.out', stagger: 0.1 }, '<0.5')
      // Amphipods scatter away from the cursor.
      const floor = root.current.querySelector('.trench__floor')
      const flee = (e) => {
        root.current.querySelectorAll('.amphipod__flee').forEach((g) => {
          const r = g.getBoundingClientRect()
          const dx = r.left + r.width / 2 - e.clientX
          const dy = r.top + r.height / 2 - e.clientY
          if (Math.hypot(dx, dy) < 110) {
            gsap.to(g, { x: `+=${Math.sign(dx || 1) * (60 + Math.random() * 60)}`, duration: 0.45, ease: 'power3.out', overwrite: 'auto' })
            gsap.to(g, { x: 0, duration: 2.5, delay: 1.2, ease: 'sine.inOut', overwrite: false })
          }
        })
      }
      floor.addEventListener('pointermove', flee)
      // Amphipods scuttling across the floor.
      gsap.utils.toArray('.amphipod').forEach((el, i) => {
        gsap.to(el, {
          x: () => (i % 2 ? -1 : 1) * (60 + Math.random() * 120),
          duration: 3 + Math.random() * 3,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          delay: Math.random() * 2,
        })
      })
      return () => floor.removeEventListener('pointermove', flee)
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="trench" ref={root} data-from={MAX_DEPTH} data-to={MAX_DEPTH} aria-labelledby="trench-title">
      <div className="trench__content">
        <p className="trench__eyebrow">Challenger Deep · Mariana Trench</p>
        <h2 className="trench__title" id="trench-title">
          <span className="line"><span>You are now</span></span>
          <span className="line"><span><em>{MAX_DEPTH.toLocaleString('en-US')} m</em> down.</span></span>
        </h2>
        <p className="trench__copy trench__fade">
          The deepest point in any ocean. Everest would fit in here with over two kilometres of water to spare. Fewer
          people have stood at this spot than have travelled to space.
        </p>
        <button className="trench__cta trench__fade" onClick={() => scrollToTarget(0, { duration: 5 })} data-cursor="Ascend">
          Surface again ↑
        </button>
      </div>

      <svg className="trench__floor" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1a24" />
            <stop offset="1" stopColor="#02070b" />
          </linearGradient>
        </defs>
        <path d="M0 120 C 160 80 260 150 420 130 S 700 70 860 110 S 1160 160 1300 110 S 1400 90 1440 100 V260 H0Z" fill="url(#floor)" />
        <path d="M0 120 C 160 80 260 150 420 130 S 700 70 860 110 S 1160 160 1300 110 S 1400 90 1440 100" fill="none" stroke="rgba(111,255,216,.25)" />
        {[180, 520, 760, 1080, 1250].map((x, i) => (
          <g key={x} transform={`translate(${x} ${118 - (i % 3) * 6})`}>
            <g className="amphipod">
              <g className="amphipod__flee">
                <ellipse rx="7" ry="3.5" fill="#f1d6c8" opacity=".75" />
                <path d="M-6 2 l-3 4 M-2 3 l-1 4 M2 3 l1 4 M6 2 l3 4" stroke="#f1d6c8" strokeWidth=".8" opacity=".6" />
              </g>
            </g>
          </g>
        ))}
      </svg>

      <footer className="credits trench__fade">
        <span>Tidal — an ocean almanac</span>
        <span className="credits__zones">
          {ZONES.map((z) => z.creature).join(' · ')}
        </span>
        <button className="credits__sources" onClick={onSources} data-cursor="Read">
          Sources &amp; credits
        </button>
      </footer>
    </section>
  )
}
