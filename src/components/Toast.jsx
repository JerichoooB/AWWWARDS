import { useSyncExternalStore } from 'react'
import { toastStore, hideToast } from '../lib/store'
import { startAudio } from '../lib/audio'

// One message at a time at the bottom of the screen: a found animal, a copied
// link, or the invitation to turn the sound on.
export default function Toast() {
  const t = useSyncExternalStore(toastStore.subscribe, toastStore.get)
  return (
    <div className={`toast ${t ? 'is-visible' : ''} ${t?.kind ? `toast--${t.kind}` : ''}`} role="status" aria-live="polite">
      {t && (
        <div className="toast__inner" key={t.id}>
          {t.count && <p className="toast__count">{t.count}</p>}
          <p className="toast__title">
            {t.title} {t.latin && <i>{t.latin}</i>}
          </p>
          {t.body && <p className="toast__body">{t.body}</p>}
          {t.done && <p className="toast__done">You found every hidden animal. Nicely done, explorer.</p>}
          {t.kind === 'sound' ? (
            <div className="toast__actions">
              <button
                className="toast__primary"
                onClick={() => {
                  startAudio()
                  hideToast()
                }}
              >
                Turn on sound
              </button>
              <button onClick={hideToast}>No thanks</button>
            </div>
          ) : (
            <button className="toast__close" onClick={hideToast} aria-label="Close message">
              ×
            </button>
          )}
        </div>
      )}
    </div>
  )
}
