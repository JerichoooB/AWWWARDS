import { useEffect, useRef, useSyncExternalStore } from 'react'
import { gsap } from 'gsap'
import { pointer, isTouch, foundStore, showToast } from '../lib/store'
import { HIDDEN } from '../lib/zones'

// Small drawings of the hidden animals. viewBox 0 0 120 80.
const ART = {
  vampire: (
    <>
      <ellipse cx="42" cy="16" rx="9" ry="5" fill="#7a1a28" />
      <ellipse cx="78" cy="16" rx="9" ry="5" fill="#7a1a28" />
      <path d="M60 8 C 80 8 92 24 92 40 C 92 52 104 62 112 70 C 96 66 88 72 76 66 C 70 74 66 76 60 70 C 54 76 50 74 44 66 C 32 72 24 66 8 70 C 16 62 28 52 28 40 C 28 24 40 8 60 8 Z" fill="#5c1220" stroke="#b03a4c" strokeWidth=".8" />
      <circle cx="50" cy="36" r="5" fill="#8fe3ff" />
      <circle cx="70" cy="36" r="5" fill="#8fe3ff" />
      <circle cx="50" cy="36" r="2" fill="#05202c" />
      <circle cx="70" cy="36" r="2" fill="#05202c" />
    </>
  ),
  gulper: (
    <>
      <path d="M56 34 C 76 36 92 44 114 58" fill="none" stroke="#56636e" strokeWidth="5" strokeLinecap="round" />
      <path d="M80 44 C 96 52 106 60 116 70" fill="none" stroke="#56636e" strokeWidth="2" />
      <circle cx="116" cy="70" r="3" fill="#ff7aa8" />
      <path d="M8 26 Q 34 6 60 30 Q 38 62 8 56 Q 18 42 8 26 Z" fill="#3c4650" stroke="#9fb0bc" strokeWidth="1.2" />
      <path d="M12 30 Q 32 18 52 32 Q 34 50 12 50 Z" fill="#070809" />
      <circle cx="52" cy="26" r="2" fill="#c7d2d8" />
    </>
  ),
  seapig: (
    <>
      <path d="M36 36 L 30 14 M46 33 L 45 12 M56 32 L 60 14" stroke="#f3b6c0" strokeWidth="3" strokeLinecap="round" />
      <path d="M18 52 C 18 30 102 28 104 50 C 104 62 18 64 18 52 Z" fill="#f2aebb" opacity=".88" />
      {[28, 40, 52, 64, 76, 88].map((x) => (
        <path key={x} d={`M${x} 58 l ${(x % 3) - 1} 10`} stroke="#e796a6" strokeWidth="4" strokeLinecap="round" />
      ))}
      <circle cx="28" cy="46" r="2" fill="#8a3b4a" />
    </>
  ),
  tripod: (
    <>
      <path d="M50 44 L 44 78 M62 44 L 68 78 M96 41 L 106 78" stroke="#c9d3d8" strokeWidth="1.4" />
      <path d="M40 36 L 6 18 M42 37 L 10 30" stroke="#c9d3d8" strokeWidth="1" />
      <path d="M30 40 C 50 30 80 30 100 38 C 85 44 55 46 30 40 Z" fill="#9aa6ad" stroke="#dbe4e8" strokeWidth=".8" />
      <path d="M98 38 L 114 28 L 112 48 Z" fill="#8a959c" />
      <circle cx="38" cy="38" r="1.6" fill="#1a1f24" />
    </>
  ),
  amphipod: (
    <>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = Math.PI * (0.95 - i * 0.12)
        const x = 60 + Math.cos(a) * 34
        const y = 50 - Math.sin(a) * 26
        return <ellipse key={i} cx={x} cy={y} rx="9" ry="12" fill="#f4e3d8" stroke="#c9a896" strokeWidth=".8" transform={`rotate(${-i * 14 + 10} ${x} ${y})`} />
      })}
      <path d="M30 48 Q 10 30 6 10 M32 44 Q 18 26 20 8" stroke="#f4e3d8" strokeWidth="1" fill="none" />
      <path d="M44 62 l -4 12 M56 66 l -2 12 M68 66 l 2 12 M80 62 l 4 12" stroke="#e8cfc0" strokeWidth="1.4" />
      <circle cx="31" cy="46" r="2" fill="#2a1c1c" />
    </>
  ),
}

const TORCH_RADIUS = 210

export default function HiddenCreature({ id }) {
  const info = HIDDEN.find((h) => h.id === id)
  const ref = useRef(null)
  const found = useSyncExternalStore(foundStore.subscribe, foundStore.get)
  const isFound = found.includes(id)

  useEffect(() => {
    const el = ref.current
    const touch = isTouch()
    let vis = 0
    const tick = () => {
      const r = el.getBoundingClientRect()
      if (r.bottom < -100 || r.top > window.innerHeight + 100) return
      let target
      if (el.classList.contains('is-found')) target = 1
      else if (touch) target = 0.45
      else {
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        const d = Math.hypot(pointer.x - cx, pointer.y - cy)
        target = pointer.active ? Math.max(0, Math.min(1, 1 - (d - 40) / TORCH_RADIUS)) : 0
        if (document.activeElement === el) target = 1
      }
      vis += (target - vis) * 0.15
      el.style.setProperty('--vis', vis.toFixed(3))
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  const onFind = () => {
    if (!isFound) {
      foundStore.set((f) => [...f, id])
      gsap.fromTo(ref.current, { scale: 1.35 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.45)' })
    }
    const total = foundStore.get().length
    showToast({
      title: info.name,
      latin: info.latin,
      body: info.fact,
      kind: 'found',
      count: `${total} of ${HIDDEN.length} hidden animals found`,
      done: total === HIDDEN.length,
    })
  }

  return (
    <button
      ref={ref}
      className={`hidden-creature ${isFound ? 'is-found' : ''}`}
      style={{ left: `${info.at[0]}%`, top: `${info.at[1] * 100}%` }}
      onClick={onFind}
      data-cursor={isFound ? info.name : 'Found one!'}
      aria-label={isFound ? `${info.name}, found` : 'Something is hiding here'}
    >
      <svg viewBox="0 0 120 80" aria-hidden="true">
        {ART[id]}
      </svg>
      <span className="hidden-creature__glint" aria-hidden="true" />
    </button>
  )
}
