import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ZONES } from '../lib/zones'
import { scrollToTarget } from '../lib/scroll'
import { soundStore, toggleAudio } from '../lib/audio'

export default function Nav({ onSources }) {
  const [open, setOpen] = useState(false)
  const sound = useSyncExternalStore(soundStore.subscribe, soundStore.get)
  const toggleBtn = useRef(null)
  const menu = useRef(null)

  // Escape closes the menu; focus moves into it on open and back on close.
  useEffect(() => {
    if (!open) return
    menu.current.querySelector('button')?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleBtn.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (target) => {
    setOpen(false)
    scrollToTarget(target, { duration: 3 })
  }

  return (
    <>
      <a className="skip" href="#sunlight" onClick={(e) => (e.preventDefault(), go('#sunlight'))}>
        Skip to the first zone
      </a>
      <header className="nav">
        <button className="nav__logo" onClick={() => go(0)} data-cursor="Surface" aria-label="Tidal, back to the surface">
          Tidal
        </button>
        <nav className="nav__links" aria-label="Site">
          <button onClick={toggleAudio} aria-pressed={sound} data-cursor={sound ? 'Mute' : 'Listen'}>
            <span className={`eq ${sound ? 'is-on' : ''}`} aria-hidden="true">
              <i /><i /><i /><i />
            </span>
            Sound {sound ? 'on' : 'off'}
          </button>
          <button
            ref={toggleBtn}
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="zone-menu"
            data-cursor={open ? 'Close' : 'Open'}
          >
            {open ? 'Close' : 'Zones'}
          </button>
        </nav>
      </header>

      <div id="zone-menu" ref={menu} className={`menu ${open ? 'is-open' : ''}`} inert={!open}>
        <ol>
          {ZONES.map((z) => (
            <li key={z.id}>
              <button onClick={() => go(`#${z.id}`)} data-cursor="Dive">
                <span className="menu__num">{z.index}</span>
                <span className="menu__name">{z.name}</span>
                <span className="menu__animal">{z.creature}</span>
                <span className="menu__depth">
                  {z.from.toLocaleString('en-US')}–{z.to.toLocaleString('en-US')} m
                </span>
              </button>
            </li>
          ))}
        </ol>
        <button
          className="menu__sources"
          onClick={() => {
            setOpen(false)
            onSources()
          }}
        >
          Sources &amp; credits
        </button>
      </div>
    </>
  )
}
