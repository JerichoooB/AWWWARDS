import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { pointer, isTouch } from '../lib/store'

// A small dot that sits exactly on the pointer, plus a ring that glides after
// it. The dot is moved straight from the pointer event (no frame of lag); the
// ring uses a short time-based tween, so it feels the same at 60 Hz or 144 Hz.
// The ring grows and shows a label over anything with a data-cursor attribute.
export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const label = useRef(null)

  useEffect(() => {
    if (isTouch()) return
    document.documentElement.classList.add('has-cursor')

    gsap.set([dot.current, ring.current], { x: pointer.x, y: pointer.y, force3D: true })
    const dotX = gsap.quickSetter(dot.current, 'x', 'px')
    const dotY = gsap.quickSetter(dot.current, 'y', 'px')
    const ringX = gsap.quickTo(ring.current, 'x', { duration: 0.16, ease: 'power3.out' })
    const ringY = gsap.quickTo(ring.current, 'y', { duration: 0.16, ease: 'power3.out' })

    const move = (e) => {
      dotX(e.clientX)
      dotY(e.clientY)
      ringX(e.clientX)
      ringY(e.clientY)
    }
    // pointerrawupdate fires as soon as the hardware reports movement
    // (Chromium); fall back to pointermove elsewhere.
    const moveEvent = 'onpointerrawupdate' in window ? 'pointerrawupdate' : 'pointermove'
    window.addEventListener(moveEvent, move, { passive: true })

    const over = (e) => {
      const el = e.target?.closest?.('[data-cursor]')
      const text = el?.dataset.cursor || ''
      label.current.textContent = text
      ring.current.classList.toggle('is-label', !!text)
    }
    const down = () => ring.current.classList.add('is-down')
    const up = () => {
      ring.current.classList.remove('is-down')
      // Toggle buttons change their label on click; refresh it.
      setTimeout(() => over({ target: document.elementFromPoint(pointer.x, pointer.y) }), 60)
    }
    const hide = () => document.documentElement.classList.add('cursor-hidden')
    const show = () => document.documentElement.classList.remove('cursor-hidden')
    window.addEventListener('pointerover', over)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', hide)
    document.addEventListener('pointerenter', show)
    return () => {
      window.removeEventListener(moveEvent, move)
      window.removeEventListener('pointerover', over)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('pointerleave', hide)
      document.removeEventListener('pointerenter', show)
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
