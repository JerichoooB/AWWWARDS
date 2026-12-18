import { useEffect, useRef, useSyncExternalStore } from 'react'
import { gsap } from 'gsap'
import { depth, pointer, isTouch, prefersReducedMotion, foundStore } from '../lib/store'
import { HIDDEN } from '../lib/zones'

// Below about 600 m the page dims, except for a pool of light around the
// cursor. The torch is how you find the hidden animals.
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export default function Torch() {
  const ref = useRef(null)
  const hud = useRef(null)
  const found = useSyncExternalStore(foundStore.subscribe, foundStore.get)

  useEffect(() => {
    const touch = isTouch()
    const reduced = prefersReducedMotion()
    const pos = { x: pointer.x, y: pointer.y }
    let shown = null
    const tick = () => {
      const d = depth.value
      const amount = smooth(600, 1400, d) * (1 - smooth(10600, 10935, d))
      if (!touch && !reduced) {
        pos.x += (pointer.x - pos.x) * 0.25
        pos.y += (pointer.y - pos.y) * 0.25
        const el = ref.current
        el.style.setProperty('--tx', `${pos.x.toFixed(1)}px`)
        el.style.setProperty('--ty', `${pos.y.toFixed(1)}px`)
        el.style.opacity = amount.toFixed(3)
      }
      const show = amount > 0.2
      if (show !== shown) {
        shown = show
        hud.current.classList.toggle('is-visible', show)
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <>
      <div className="torch" ref={ref} aria-hidden="true" />
      <div className="hunt" ref={hud} role="status">
        <span className="hunt__dots" aria-hidden="true">
          {HIDDEN.map((h) => (
            <i key={h.id} className={found.includes(h.id) ? 'is-on' : ''} />
          ))}
        </span>
        <span className="hunt__long">
          {found.length === HIDDEN.length
            ? 'All hidden animals found'
            : `${found.length} of ${HIDDEN.length} hidden animals found`}
        </span>
        <span className="hunt__short">
          {found.length}/{HIDDEN.length} found
        </span>
      </div>
    </>
  )
}
