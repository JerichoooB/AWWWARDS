import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { prefersReducedMotion } from '../lib/store'

// "Pressurising" counter, then the water line sweeps up off the screen.
export default function Loader({ onDone }) {
  const root = useRef(null)
  const num = useRef(null)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    if (prefersReducedMotion()) {
      setGone(true)
      onDone()
      return
    }
    let cancelled = false
    const counter = { v: 0 }
    const fonts = document.fonts?.ready ?? Promise.resolve()
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true })
      tl.to(counter, {
        v: 100,
        duration: 1.8,
        ease: 'power2.inOut',
        onUpdate: () => {
          if (num.current) num.current.textContent = String(Math.round(counter.v)).padStart(3, '0')
        },
      })
        .to('.loader__fill', { scaleX: 1, duration: 1.8, ease: 'power2.inOut' }, 0)
        .to('.loader__inner', { y: -30, opacity: 0, duration: 0.5, ease: 'power2.in' }, '+=0.15')
        .add(() => onDone(), '-=0.1')
        .to(root.current, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=0.05')
        .to('.loader__wave', { yPercent: -60, duration: 1.1, ease: 'expo.inOut' }, '<')
        .add(() => setGone(true))
      fonts.then(() => !cancelled && tl.play())
    }, root)
    return () => {
      cancelled = true
      ctx.revert()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (gone) return null
  return (
    <div className="loader" ref={root} aria-hidden="true">
      <div className="loader__inner">
        <div className="loader__brand">Tidal</div>
        <div className="loader__row">
          <span>Equalising pressure</span>
          <span className="loader__num" ref={num}>000</span>
        </div>
        <div className="loader__bar">
          <span className="loader__fill" />
        </div>
      </div>
      <svg className="loader__wave" viewBox="0 0 1440 160" preserveAspectRatio="none">
        <path d="M0 0 H1440 V80 C1260 140 1080 40 900 90 C720 140 540 40 360 90 C200 135 80 80 0 100 Z" />
      </svg>
    </div>
  )
}
