import { useEffect, useRef } from 'react'
import { SOURCES, ZONES, FOOTAGE } from '../lib/zones'

// Sources and credits, shown in a native <dialog> (which handles focus and
// the Escape key on its own).
export default function Sources({ open, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const d = ref.current
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="sources"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="sources-title"
    >
      <div className="sources__inner">
        <button className="sources__close" onClick={onClose} aria-label="Close sources">
          Close ×
        </button>
        <h2 id="sources-title">Sources &amp; credits</h2>
        <p className="sources__intro">
          Every figure on this site comes from published research or a scientific body. Depths and temperatures are
          typical values; the ocean varies.
        </p>
        <ul className="sources__list">
          {SOURCES.map(([what, who]) => (
            <li key={what}>
              <span>{what}</span>
              <span>{who}</span>
            </li>
          ))}
        </ul>
        <h3>Watch the real animals</h3>
        <ul className="sources__footage">
          {ZONES.map((z) => (
            <li key={z.id}>
              <a href={FOOTAGE[z.id]} target="_blank" rel="noreferrer">
                {z.creature} ↗
              </a>
            </li>
          ))}
        </ul>
        <p className="sources__credit">
          Design, illustration and code: Tidal. Every animal is drawn by hand in SVG; the water is a WebGL shader; the
          sound is generated live in your browser.
        </p>
      </div>
    </dialog>
  )
}
