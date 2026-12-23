import { useState } from 'react';
import { answer, REPORT, RULES, validate } from '../lib/promptLab.js';

/** Switch prompt rules on and off and see what changes in the answer. */
export default function PromptLab() {
  const [rules, setRules] = useState({ schema: true, precision: false, nulls: false });
  const out = answer(rules);
  const checks = validate(out);
  const passed = checks.filter(c => c.ok).length;

  return (
    <section className="ink lab" aria-labelledby="lab-title">
      <div className="wrap">
        <div className="lab-head">
          <h2 id="lab-title">Three short rules decide whether you can trust the answer</h2>
          <p>These are the kinds of rules I wrote for Spectro-AI. Switch them on and off to see what each one prevents. This is an illustration with a made-up report, not a live model.</p>
        </div>
        <div className="lab-grid">
          <div>
            <h3>The report</h3>
            <pre>{REPORT}</pre>
          </div>
          <div>
            <h3>The prompt</h3>
            {RULES.map(r => (
              <button key={r.id} type="button" role="switch" aria-checked={rules[r.id]} className="rule"
                onClick={() => setRules({ ...rules, [r.id]: !rules[r.id] })}>
                <span className="knob" aria-hidden="true" />
                <span><b>{r.name}</b>{r.prompt}</span>
              </button>
            ))}
          </div>
          <div>
            <h3>The answer</h3>
            <pre>{JSON.stringify(out, null, 2)}</pre>
            <div aria-live="polite">
              <p className="score">{passed} of 3 checks pass</p>
              <ul className="checks">
                {checks.map((c, i) => <li key={RULES[i].id} className={c.ok ? 'ok' : 'bad'}><b>{c.ok ? 'Pass' : 'Fail'}</b>{c.text}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
