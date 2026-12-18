// Tiny mutable stores read every frame by canvas/DOM code without
// re-rendering React.

export const depth = { value: 0, velocity: 0 }

export const pointer = {
  x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
  y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
  active: false,
  label: '',
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const isTouch = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
    },
    { passive: true },
  )
  document.addEventListener('pointerleave', () => (pointer.active = false))
}

// Minimal subscribable store, for use with React's useSyncExternalStore.
export function createStore(initial) {
  let state = initial
  const listeners = new Set()
  return {
    get: () => state,
    set: (next) => {
      state = typeof next === 'function' ? next(state) : next
      listeners.forEach((l) => l())
    },
    subscribe: (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
  }
}

// Hidden animals the visitor has found with the torch.
export const foundStore = createStore([])

// Short messages at the bottom of the screen: { id, title, body, kind }.
export const toastStore = createStore(null)
let toastTimer
export function showToast(toast, ms = 6500) {
  clearTimeout(toastTimer)
  toastStore.set({ id: Date.now(), ...toast })
  if (ms) toastTimer = setTimeout(() => toastStore.set(null), ms)
}
export function hideToast() {
  clearTimeout(toastTimer)
  toastStore.set(null)
}
