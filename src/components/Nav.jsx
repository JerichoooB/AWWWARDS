import { useState } from 'react'
import { ZONES } from '../lib/zones'
import { scrollToTarget } from '../lib/scroll'
import { startAudio, stopAudio } from '../lib/audio'

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [sound, setSound] = useState(false)

  const toggleSound = () => {
    if (sound) stopAudio()
    else startAudio()
    setSound(!sound)
  }

  const go = (target) => {
    setOpen(false)
    scrollToTarget(target, { duration: 3 })
  }

  return (
    <>
      <header className="nav">
        <button className="nav__logo" onClick={() => go(0)} data-cursor="Surface">
          Tidal
        </button>
        <nav className="nav__links">
          <button onClick={toggleSound} aria-pressed={sound} data-cursor={sound ? 'Mute' : 'Listen'}>
            <span className={`eq ${sound ? 'is-on' : ''}`} aria-hidden="true">
              <i /><i /><i /><i />
            </span>
            Sound {sound ? 'on' : 'off'}
          </button>
          <button onClick={() => setOpen(!open)} aria-expanded={open} data-cursor={open ? 'Close' : 'Open'}>
            {open ? 'Close' : 'Zones'}
          </button>
        </nav>
      </header>

      <div className={`menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <ol>
          {ZONES.map((z) => (
            <li key={z.id}>
              <button onClick={() => go(`#${z.id}`)} tabIndex={open ? 0 : -1} data-cursor="Dive">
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
      </div>
    </>
  )
}
