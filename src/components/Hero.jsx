import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import SplitTitle from './SplitTitle'
import { scrollToTarget } from '../lib/scroll'

// A sine wave twice as wide as the viewBox, so sliding it left by one period
// loops without a seam.
const WAVES = [
  { cls: 'wave--a', amp: 26, period: 720, y: 96 },
  { cls: 'wave--b', amp: 18, period: 480, y: 136 },
  { cls: 'wave--c', amp: 12, period: 360, y: 172 },
]
function wavePath({ amp, period, y }) {
  let d = `M0 ${y}`
  for (let x = 0; x <= 1440 + period; x += 12) {
    d += ` L${x} ${(y + Math.sin((x / period) * Math.PI * 2) * amp).toFixed(1)}`
  }
  return d + ` V220 H0 Z`
}

export default function Hero({ ready }) {
  const root = useRef(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set('.hero .w__i', { yPercent: 115 })
      gsap.set('.hero .fade', { opacity: 0, y: 20 })
      // Scrolling away: the title sinks and blurs slightly, as if under water.
      gsap.to('.hero__title', {
        yPercent: 35,
        opacity: 0.15,
        filter: 'blur(6px)',
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.to('.hero__waves', {
        yPercent: -40,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  useLayoutEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      gsap.to('.hero .w__i', { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.08, delay: 0.15 })
      gsap.to('.hero .fade', { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 0.7 })
    }, root)
    return () => ctx.revert()
  }, [ready])

  return (
    <section className="hero" ref={root} data-from="0" data-to="0" aria-label="Introduction">
      <div className="hero__top fade">
        <span>Tidal — A year of the ocean</span>
        <span>Issue 01 · The descent</span>
      </div>
      <SplitTitle as="h1" className="hero__title" text="Eleven kilometres *down.*" breaks={[0, 1]} />
      <div className="hero__bottom">
        <p className="fade">
          From the sunlit surface to the floor of the Mariana Trench, in one long scroll. Five zones, and in each one
          the strangest animal that calls it home.
        </p>
        <button className="hero__cta fade" onClick={() => scrollToTarget('#sunlight', { duration: 2.2 })} data-cursor="Dive">
          <span>Begin the dive</span>
          <svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true">
            <path d="M7 0v20M1 14l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </div>
      <svg className="hero__waves" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
        {WAVES.map((w) => (
          <path key={w.cls} className={`wave ${w.cls}`} d={wavePath(w)} style={{ '--period': w.period }} />
        ))}
      </svg>
    </section>
  )
}
