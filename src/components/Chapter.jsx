import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import SplitTitle from './SplitTitle'
import Passer, { PASSER_CAPTIONS } from './Passer'
import HiddenCreature from './HiddenCreature'
import { depth, prefersReducedMotion, showToast } from '../lib/store'
import { FOOTAGE, HIDDEN, PASSERS } from '../lib/zones'

const fmt = (n) => n.toLocaleString('en-US')

async function share(zone) {
  const url = `${location.origin}${location.pathname}#${zone.id}`
  const title = `${zone.creature}, ${fmt(zone.from)} m down · Tidal`
  try {
    if (navigator.share) {
      await navigator.share({ title, text: zone.title.replace(/\*/g, ''), url })
      return
    }
    await navigator.clipboard.writeText(url)
    showToast({ title: 'Link copied', body: `Anyone who opens it will land in the ${zone.name.toLowerCase()}.`, kind: 'info' }, 3500)
  } catch {
    /* share sheet dismissed */
  }
}

export default function Chapter({ zone, Creature, flip }) {
  const root = useRef(null)
  const passer = PASSERS[zone.id]
  // The band at the top of a deep zone takes up this share of the section's
  // depth range, so milestones and the gauge line up with the page.
  const hidden = HIDDEN.filter((h) => h.zone === zone.id)
  const bandNum = useRef(null)

  // The band's big number counts with the real depth while it's on screen.
  useEffect(() => {
    if (!passer) return
    const tick = () => {
      const el = bandNum.current
      if (!el) return
      const r = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      const d = Math.max(zone.from, Math.min(zone.to, depth.value))
      el.textContent = Math.round(d).toLocaleString('en-US')
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [passer, zone.from, zone.to])

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const enter = { trigger: '.chapter__grid', start: 'top 70%', toggleActions: 'play none none reverse' }
      const tl = gsap.timeline({ scrollTrigger: enter })
      tl.from('.chapter__eyebrow', { opacity: 0, y: 16, duration: 0.8, ease: 'expo.out' })
        .from('.chapter__text .w__i', { yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: 0.07 }, '<0.05')
        .from('.reveal', { opacity: 0, y: 24, duration: 1, ease: 'expo.out', stagger: 0.08 }, '<0.3')
        .from('.stat', { opacity: 0, y: 20, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, '<0.2')

      gsap.from('.stage', {
        opacity: 0,
        scale: 0.92,
        duration: 1.6,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.chapter__grid', start: 'top 65%', toggleActions: 'play none none reverse' },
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

      gsap.fromTo(
        '.stage',
        { y: 40 },
        { y: -40, ease: 'none', scrollTrigger: { trigger: '.chapter__grid', start: 'top bottom', end: 'bottom top', scrub: true } },
      )
      gsap.fromTo(
        '.marquee__track',
        { xPercent: flip ? -30 : 0 },
        {
          xPercent: flip ? 0 : -30,
          ease: 'none',
          scrollTrigger: { trigger: '.chapter__grid', start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )

      // Opening band: the zone's depth fades up, an animal drifts across.
      if (passer) {
        const band = { trigger: '.zoneband', start: 'top bottom', end: 'bottom top', scrub: true }
        gsap
          .timeline({ scrollTrigger: band })
          .fromTo('.zoneband__title', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, ease: 'power2.out', duration: 0.35 })
          .to('.zoneband__title', { opacity: 0, scale: 1.08, ease: 'power2.in', duration: 0.35 }, 0.65)
        const art = '.passer__art'
        const paths = {
          squid: { from: { xPercent: 120, y: 60, rotation: -4 }, to: { xPercent: -140, y: -40, rotation: 3 } },
          jelly: { from: { x: '75vw', y: '40vh', rotation: 8 }, to: { x: '10vw', y: '-30vh', rotation: -6 } },
          siphonophore: { from: { xPercent: -110, y: 40 }, to: { xPercent: 110, y: -40 } },
        }[passer]
        if (paths) gsap.fromTo(art, paths.from, { ...paths.to, ease: 'none', scrollTrigger: band })
        if (passer === 'jelly') {
          gsap.to('.jelly__bell', { scaleY: 0.82, scaleX: 1.08, svgOrigin: '150 80', duration: 1.1, ease: 'sine.inOut', repeat: -1, yoyo: true })
          gsap.to('.jelly__tentacle', { skewX: 6, svgOrigin: '150 112', duration: 1.6, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: 0.1 })
          gsap.to('.jelly__flash', { opacity: 0.9, duration: 0.25, repeat: -1, yoyo: true, repeatDelay: 2.4 })
        }
        if (passer === 'squid') {
          gsap.to('.squid__tentacle', { y: 8, duration: 2, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: 0.4 })
          gsap.to('.squid__arm', { y: 4, duration: 1.4, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: 0.12 })
        }
      }

    }, root)
    return () => ctx.revert()
  }, [flip, passer])

  return (
    <section
      id={zone.id}
      ref={root}
      className={`chapter chapter--${zone.id} ${flip ? 'is-flipped' : ''} ${passer ? 'has-band' : ''}`}
      data-from={zone.from}
      data-to={zone.to}
      aria-labelledby={`${zone.id}-title`}
    >
      {passer && (
        <div className="zoneband" aria-hidden="true">
          <div className="zoneband__sticky">
            <Passer kind={passer} />
            <div className="zoneband__title">
              <span className="zoneband__depth">
                <span ref={bandNum}>{fmt(zone.from)}</span>
                <small>m</small>
              </span>
              <span className="zoneband__name">
                {zone.name} <i>· {zone.sci}</i>
              </span>
            </div>
            <p className="zoneband__caption">{PASSER_CAPTIONS[passer]}</p>
          </div>
        </div>
      )}

      {hidden.map((h) => (
        <HiddenCreature key={h.id} id={h.id} />
      ))}

      <div className="chapter__body-wrap">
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
            <div className="chapter__links reveal">
              <a href={FOOTAGE[zone.id]} target="_blank" rel="noreferrer" data-cursor="Watch">
                Watch real footage ↗
              </a>
              <button onClick={() => share(zone)} data-cursor="Share">
                Share this zone
              </button>
            </div>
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
      </div>
    </section>
  )
}
