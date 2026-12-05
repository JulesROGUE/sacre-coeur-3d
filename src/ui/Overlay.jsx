import './overlay.css';
import { VIEWPOINTS } from '../viewpoints.js';
import { FACTS } from '../model/dimensions.js';

const icons = {
  sun: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x="11" y="1.5" width="2" height="4" rx="1" transform={`rotate(${a} 12 12)`} />
      ))}
    </svg>
  ),
  moon: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15.5 3.2a8.8 8.8 0 1 0 5.3 13.4A7.4 7.4 0 0 1 15.5 3.2z" />
    </svg>
  ),
  play: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5.5v13l10.5-6.5z" />
    </svg>
  ),
  stop: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
    </svg>
  ),
};

/** Surcouche : fiche du monument, barre de commandes, aide. */
export default function Overlay({ view, onView, night, onToggleNight, touring, onToggleTour }) {
  return (
    <div className={`hud${night ? ' hud--night' : ''}`}>
      <section className="hud-card" aria-label="Fiche du monument">
        <p className="hud-kicker">Montmartre · Paris</p>
        <h1 className="hud-title">Basilique du Sacré-Cœur</h1>
        <p className="hud-sub">1875 – 1914 · consacrée en 1919 · arch. Paul Abadie</p>
        <dl className="hud-facts">
          {FACTS.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <nav className="hud-bar" aria-label="Commandes">
        <div className="hud-group">
          {VIEWPOINTS.map((v, i) => (
            <button
              key={v.id}
              type="button"
              className={v.id === view ? 'is-active' : ''}
              onClick={() => onView(v.id)}
              title={`${v.hint} (touche ${i + 1})`}
            >
              <span className="hud-key">{i + 1}</span>
              {v.label}
            </button>
          ))}
        </div>
        <span className="hud-sep" />
        <button type="button" onClick={onToggleNight} title="Changer d'ambiance">
          {night ? icons.sun : icons.moon}
          {night ? 'Jour' : 'Nuit'}
        </button>
        <button type="button" className={touring ? 'is-active' : ''} onClick={onToggleTour} title="Rotation lente autour du monument">
          {touring ? icons.stop : icons.play}
          {touring ? 'Arrêter' : 'Visite'}
        </button>
      </nav>

      <p className="hud-help">Glisser : tourner · Molette : zoomer · Clic droit : déplacer</p>
    </div>
  );
}
