import { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { useActiveSection } from '../hooks/useActiveSection.js';
import { profile, sections } from '../data/profile.js';

const ids = sections.map(([id]) => id);

export default function Header() {
  const { state, dispatch } = usePortfolio();
  const active = useActiveSection(ids);
  const [open, setOpen] = useState(false);           // phone menu
  const menuButton = useRef(null);

  // Escape closes the menu and returns focus to its button.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => { if (e.key === 'Escape') { setOpen(false); menuButton.current.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header>
      <a className="brand" href="#home">{profile.name}</a>
      <nav id="menu" className={open ? 'open' : ''} aria-label="Sections">
        {sections.map(([id, name]) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={() => setOpen(false)}>{name}</a>
        ))}
      </nav>
      <button type="button" className="motion" onClick={() => dispatch({ type: 'toggleMotion' })}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d={state.motion ? 'M3 2h4v12H3zM9 2h4v12H9z' : 'M3 1l11 7-11 7z'} fill="currentColor" />
        </svg>
        {state.motion ? 'Pause' : 'Play'}<span className="sr"> animations</span>
      </button>
      <button type="button" className="menu" ref={menuButton} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
    </header>
  );
}
