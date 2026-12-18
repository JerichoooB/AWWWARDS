import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Pause a creature's looping animations while its section is off screen, so
// only what you can see is animating. Scroll-driven tweens are left alone,
// and so are animations marked { data: 'manual' } (played on demand).
export function pauseOffscreen(ctx, el) {
  const section = el.closest('section') || el
  const set = (active) =>
    ctx.getTweens().forEach((t) => {
      if (t.scrollTrigger || t.data === 'manual' || t.parent?.data === 'manual') return
      active ? t.resume() : t.pause()
    })
  const st = ScrollTrigger.create({
    trigger: section,
    start: 'top bottom+=200',
    end: 'bottom top-=200',
    onToggle: (self) => set(self.isActive),
  })
  if (!st.isActive) set(false)
  return () => st.kill()
}
