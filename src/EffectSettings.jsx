const PREF_KEY = 'bubble-wrap:effects:v1'
const DEFAULTS = { muted: false, particles: true }

export function loadEffectSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREF_KEY) || 'null')
    if (saved && typeof saved === 'object') {
      return {
        muted: saved.muted === true,
        particles: saved.particles !== false,
      }
    }
  } catch { /* this device may block storage; defaults still work */ }
  return { ...DEFAULTS }
}

export function saveEffectSettings(settings) {
  try { localStorage.setItem(PREF_KEY, JSON.stringify(settings)) } catch { /* session-only */ }
}

export default function EffectSettings({ muted, particles, onToggleMute, onToggleParticles }) {
  return (
    <details className="effect-settings" onKeyDown={(event) => {
      if (event.key === 'Escape') {
        event.currentTarget.open = false
        event.currentTarget.querySelector('summary')?.focus()
      }
    }}>
      <summary className="button ghost" aria-label="Game settings">⚙︎</summary>
      <div className="effect-options">
        <strong>Game effects</strong>
        <button type="button" className="button ghost" aria-pressed={!muted} onClick={onToggleMute}>
          Sound {muted ? 'off' : 'on'}
        </button>
        <button type="button" className="button ghost" aria-pressed={particles} onClick={onToggleParticles}>
          Particles {particles ? 'on' : 'off'}
        </button>
      </div>
    </details>
  )
}
