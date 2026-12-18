import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { pointer, isTouch } from '../lib/store'

// A small dot plus a lagging ring that grows and shows a label over anything
// with a data-cursor attribute.
export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const label = useRef(null)

  useEffect(() => {
    if (isTouch()) return
    document.documentElement.classList.add('has-cursor')
    const pos = { x: pointer.x, y: pointer.y }
    const tick = () => {
      pos.x += (pointer.x - pos.x) * 0.18
      pos.y += (pointer.y - pos.y) * 0.18
      dot.current.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`
      ring.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
    }
    gsap.ticker.add(tick)

    const over = (e) => {
      const el = e.target.closest?.('[data-cursor]')
      const text = el?.dataset.cursor || ''
      label.current.textContent = text
      ring.current.classList.toggle('is-label', !!text)
    }
    const down = () => ring.current.classList.add('is-down')
    const up = () => {
      ring.current.classList.remove('is-down')
      setTimeout(() => over({ target: document.elementFromPoint(pointer.x, pointer.y) }), 60)
    }
    window.addEventListener('pointerover', over)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('pointerover', over)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  return (
    <div className="cursor" aria-hidden="true">
      <div className="cursor__dot" ref={dot} />
      <div className="cursor__ring" ref={ring}>
        <span ref={label} />
      </div>
    </div>
  )
}
