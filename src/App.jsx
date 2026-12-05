import { useCallback, useEffect, useRef, useState } from 'react';
import { createExperience } from './scene/experience.js';
import Overlay from './ui/Overlay.jsx';
import { VIEWPOINTS, DEFAULT_VIEW, getViewpoint } from './viewpoints.js';

const isDark = () => document.documentElement.dataset.theme === 'dark';
const hashView = () => {
  const id = decodeURIComponent(window.location.hash.replace('#', ''));
  return getViewpoint(id) ? id : null;
};

/** Monte la scène 3D plein écran et la surcouche. */
export default function App() {
  const hostRef = useRef(null);
  const expRef = useRef(null);
  const [view, setView] = useState(() => hashView() || DEFAULT_VIEW);
  const [night, setNight] = useState(isDark);
  const [touring, setTouring] = useState(false);

  useEffect(() => {
    const exp = createExperience(hostRef.current, {
      night: isDark(),
      view: hashView() || DEFAULT_VIEW,
      onTourChange: setTouring,
    });
    expRef.current = exp;

    const onHash = () => {
      const id = hashView();
      if (id) {
        setView(id);
        exp.goTo(id, true);
      }
    };
    const onKey = (e) => {
      if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      const i = ['1', '2', '3', '4'].indexOf(e.key);
      if (i >= 0 && VIEWPOINTS[i]) selectView(VIEWPOINTS[i].id);
      if (e.key === 'n' || e.key === 'N') setNight((n) => !n);
    };
    const observer = new MutationObserver(() => setNight(isDark()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('hashchange', onHash);
    window.addEventListener('keydown', onKey);
    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('keydown', onKey);
      exp.dispose();
      expRef.current = null;
    };
  }, []);

  useEffect(() => {
    expRef.current?.setNight(night);
  }, [night]);

  const selectView = useCallback((id) => {
    setView(id);
    if (hashView() === id) expRef.current?.goTo(id, true);
    else window.location.hash = id;
  }, []);

  return (
    <div className="scene-root" ref={hostRef}>
      <Overlay
        view={view}
        onView={selectView}
        night={night}
        onToggleNight={() => setNight((n) => !n)}
        touring={touring}
        onToggleTour={() => expRef.current?.toggleTour()}
      />
    </div>
  );
}
