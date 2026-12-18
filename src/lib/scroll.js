import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { depth, prefersReducedMotion } from './store'
import { oceanColor, MAX_DEPTH } from './zones'
import { setAudioDepth } from './audio'

gsap.registerPlugin(ScrollTrigger)

export const scroller = { lenis: null }

// Works out the current depth from whichever [data-from][data-to] section is
// under the middle of the viewport, then paints the ocean to match.
function measureDepth() {
  const mid = window.innerHeight / 2
  const sections = document.querySelectorAll('[data-from]')
  if (!sections.length) return 0
  let d = 0
  for (const s of sections) {
    const r = s.getBoundingClientRect()
    const from = +s.dataset.from
    const to = +s.dataset.to
    if (r.bottom <= mid) {
      d = to
      continue
    }
    if (r.top <= mid) {
      const t = (mid - r.top) / r.height
      d = from + (to - from) * t
    }
    break
  }
  return Math.max(0, Math.min(MAX_DEPTH, d))
}

export function startScroll() {
  const reduced = prefersReducedMotion()
  let lenis = null
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 })
    lenis.on('scroll', ScrollTrigger.update)
    scroller.lenis = lenis
  }

  const root = document.documentElement
  let lastTheme = ''
  let lastDepth = -1

  const tick = (time) => {
    if (lenis) lenis.raf(time * 1000)
    const d = measureDepth()
    depth.velocity = d - depth.value
    depth.value = d
    if (Math.abs(d - lastDepth) > 0.05) {
      lastDepth = d
      const [r, g, b] = oceanColor(d)
      root.style.setProperty('--ocean', `rgb(${r} ${g} ${b})`)
      root.style.setProperty('--sun', Math.max(0, 1 - d / 260).toFixed(3))
      root.style.setProperty('--twilight', Math.max(0, Math.min(1, 1 - Math.abs(d - 500) / 500)).toFixed(3))
      const theme = d > 120 ? 'dark' : 'light'
      if (theme !== lastTheme) {
        lastTheme = theme
        root.dataset.theme = theme
      }
      setAudioDepth(d)
    }
  }
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    scroller.lenis = null
  }
}

export function scrollToTarget(target, opts = {}) {
  if (scroller.lenis) {
    scroller.lenis.scrollTo(target, { duration: 2.4, ...opts })
  } else {
    const y =
      typeof target === 'number'
        ? target
        : document.querySelector(target)?.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: y ?? 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
}
