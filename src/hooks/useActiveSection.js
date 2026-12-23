import { useEffect, useState } from 'react';

/** The id of the section that crosses the middle of the screen. */
export function useActiveSection(ids) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const watcher = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) setActive(e.target.id);
        else setActive(now => (now === e.target.id ? '' : now));
      }
    }, { rootMargin: '-50% 0px -49.9% 0px' });
    ids.forEach(id => watcher.observe(document.getElementById(id)));
    return () => watcher.disconnect();
  }, [ids]);
  return active;
}
