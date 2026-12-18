import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import SplitTitle from './SplitTitle'
import { prefersReducedMotion } from '../lib/store'

const fmt = (n) => n.toLocaleString('en-US')

export default function Chapter({ zone, Creature, flip }) {
  const root = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const enter = { trigger: root.current, start: 'top 62%', toggleActions: 'play none none reverse' }
      const tl = gsap.timeline({ scrollTrigger: enter })
      tl.from('.chapter__eyebrow', { opacity: 0, y: 16, duration: 0.8, ease: 'expo.out' })
        .from('.w__i', { yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: 0.07 }, '<0.05')
        .from('.reveal', { opacity: 0, y: 24, duration: 1, ease: 'expo.out', stagger: 0.08 }, '<0.3')
        .from('.stat', { opacity: 0, y: 20, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, '<0.2')

      gsap.from('.stage', {
        opacity: 0,
        scale: 0.92,
        duration: 1.6,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 55%', toggleActions: 'play none none reverse' },
      })
      gsap.from('.callout', {
        opacity: 0,
        duration: 0.9,
        ease: 'power2.out',
        stagger: 0.18,
        scrollTrigger: { trigger: '.stage', start: 'top 72%', toggleActions: 'play none none reverse' },
      })
      gsap.from('.callout__line', {
        scaleX: 0,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.18,
        scrollTrigger: { trigger: '.stage', start: 'top 72%', toggleActions: 'play none none reverse' },
      })

      // Parallax: the creature drifts a little slower than the page.
      gsap.fromTo(
        '.stage',
        { y: 90 },
        { y: -90, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
      // Giant zone name sliding behind everything.
      gsap.fromTo(
        '.marquee__track',
        { xPercent: flip ? -30 : 0 },
        {
          xPercent: flip ? 0 : -30,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    }, root)
    return () => ctx.revert()
  }, [flip])

  return (
    <section
      id={zone.id}
      ref={root}
      className={`chapter chapter--${zone.id} ${flip ? 'is-flipped' : ''}`}
      data-from={zone.from}
      data-to={zone.to}
      aria-labelledby={`${zone.id}-title`}
    >
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i}>{zone.sci} —</span>
          ))}
        </div>
      </div>

      <div className="chapter__grid">
        <div className="chapter__text">
          <div className="chapter__eyebrow">
            <span className="chapter__index">{zone.index}</span>
            <span>{zone.name}</span>
            <span className="chapter__range">
              {fmt(zone.from)}–{fmt(zone.to)} m
            </span>
          </div>
          <div id={`${zone.id}-title`}>
            <SplitTitle text={zone.title} />
          </div>
          <p className="chapter__animal reveal">
            {zone.creature} <i>{zone.latin}</i>
          </p>
          <p className="chapter__body reveal">{zone.body}</p>
          <dl className="chapter__stats">
            {zone.stats.map(([k, v]) => (
              <div className="stat" key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <aside className="chapter__fact reveal">
            <span>Field note</span>
            <p>{zone.fact}</p>
          </aside>
        </div>

        <div className="chapter__stage">
          <div className="stage">
            <Creature />
          </div>
          <p className="chapter__hint reveal">
            <span className="pulse" aria-hidden="true" />
            <span className="hint--pointer">{zone.hint}</span>
            <span className="hint--touch">{zone.hintTouch}</span>
          </p>
        </div>
      </div>
    </section>
  )
}
