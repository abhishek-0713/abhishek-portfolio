import { useEffect, useState } from 'react';

/** Copies text and confirms it, also to screen readers. */
export default function CopyButton({ text, children, className = 'btn' }) {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  async function copy() {
    try { await navigator.clipboard.writeText(text); setMessage('Copied'); }
    catch { setMessage('Copying is blocked here'); }
  }
  return (
    <button type="button" className={className} onClick={copy}>
      <span aria-live="polite">{message || children}</span>
    </button>
  );
}
