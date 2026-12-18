import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { depth } from '../lib/store'
import { ZONES, MAX_DEPTH, MILESTONES, zoneAt, pressureAtm, lightPct, tempC } from '../lib/zones'

// Depth on the gauge is drawn on a square-root scale so the shallow zones,
// which are thin in metres but long on the page, still get room.
const scale = (d) => Math.sqrt(d / MAX_DEPTH)

export default function DepthGauge() {
  const fill = useRef(null)
  const num = useRef(null)
  const zone = useRef(null)
  const press = useRef(null)
  const light = useRef(null)
  const temp = useRef(null)
  const root = useRef(null)
  const mile = useRef(null)

  useEffect(() => {
    let lastZone = ''
    let visible = null
    let prevDepth = 0
    let hideCall
    const tick = () => {
      const trench = document.querySelector('.trench')
      const show =
        window.scrollY > window.innerHeight * 0.35 &&
        (!trench || trench.getBoundingClientRect().top > window.innerHeight * 0.5)
      if (show !== visible) {
        visible = show
        root.current.classList.toggle('is-visible', show)
      }
      const d = depth.value
      // Passing a milestone (either way) flashes its label by the readout.
      const passed = MILESTONES.find((m) => (prevDepth < m.depth) !== (d < m.depth))
      prevDepth = d
      if (passed && visible) {
        mile.current.innerHTML = `<b>${passed.depth.toLocaleString('en-US')} m</b>${passed.label}`
        gsap.killTweensOf(mile.current)
        gsap.fromTo(mile.current, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.6, ease: 'expo.out' })
        hideCall?.kill()
        hideCall = gsap.delayedCall(3.2, () => gsap.to(mile.current, { opacity: 0, duration: 0.8 }))
      }
      fill.current.style.transform = `scaleY(${scale(d)})`
      num.current.textContent = Math.round(d).toLocaleString('en-US')
      press.current.textContent = Math.round(pressureAtm(d)).toLocaleString('en-US')
      const l = lightPct(d)
      light.current.textContent = l >= 1 ? Math.round(l) + '%' : l >= 0.01 ? l.toFixed(2) + '%' : '0%'
      temp.current.textContent = tempC(d).toFixed(1) + '°C'
      const z = zoneAt(d)
      if (z.id !== lastZone) {
        lastZone = z.id
        zone.current.textContent = z.name
        if (window.scrollY > window.innerHeight) history.replaceState(null, '', `#${z.id}`)
        else if (location.hash) history.replaceState(null, '', location.pathname)
        gsap.fromTo(zone.current, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' })
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <aside className="gauge" ref={root} aria-label="Current depth">
      <div className="gauge__track">
        <span className="gauge__fill" ref={fill} />
        {ZONES.map((z) => (
          <span key={z.id} className="gauge__tick" style={{ top: `${scale(z.from) * 100}%` }}>
            {z.from.toLocaleString('en-US')}
          </span>
        ))}
        {MILESTONES.map((m) => (
          <span key={m.depth} className="gauge__mile" style={{ top: `${scale(m.depth) * 100}%` }} title={m.label} />
        ))}
        <span className="gauge__tick" style={{ top: '100%' }}>
          {MAX_DEPTH.toLocaleString('en-US')}
        </span>
      </div>
      <div className="gauge__read">
        <p className="gauge__milestone" ref={mile} aria-live="polite" />
        <div className="gauge__zone">
          <span ref={zone}>Sunlight zone</span>
        </div>
        <div className="gauge__depth">
          <span ref={num}>0</span>
          <small>m</small>
        </div>
        <dl>
          <div><dt>Pressure</dt><dd><span ref={press}>1</span> atm</dd></div>
          <div><dt>Light</dt><dd ref={light}>100%</dd></div>
          <div><dt>Temp</dt><dd ref={temp}>24.0°C</dd></div>
        </dl>
      </div>
    </aside>
  )
}
