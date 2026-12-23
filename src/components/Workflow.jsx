import { useRef } from 'react';
import Section from './Section.jsx';
import CopyButton from './CopyButton.jsx';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { workflow } from '../data/workflow.js';

/** Three tabs. The chosen tab also changes what the 3D laptop is doing. */
export default function Workflow() {
  const { state, set } = usePortfolio();
  const tabs = useRef([]);
  const item = workflow[state.mode];

  // Arrow keys, Home and End move between tabs, as screen reader users expect.
  function onKeyDown(e) {
    const last = workflow.length - 1;
    const next = { ArrowRight: state.mode === last ? 0 : state.mode + 1, ArrowLeft: state.mode === 0 ? last : state.mode - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    set('mode', next);
    tabs.current[next].focus();
  }

  return (
    <Section id="ai" ground="yellow" flip stage={{ model: 'laptop' }}>
      <h2>I use AI to build, fix and check software</h2>
      <p>The skill is in what I ask for and what I refuse to accept. This website is one example: I wrote the brief, and Claude Code wrote the React code.</p>
      <div role="tablist" aria-label="Ways I use AI" className="tabs" onKeyDown={onKeyDown}>
        {workflow.map((w, i) => (
          <button key={w.id} type="button" role="tab" id={`tab-${w.id}`} aria-controls="workflow-panel" aria-selected={i === state.mode}
            tabIndex={i === state.mode ? 0 : -1} ref={el => { tabs.current[i] = el; }} onClick={() => set('mode', i)}>{w.tab}</button>
        ))}
      </div>
      <div role="tabpanel" id="workflow-panel" aria-labelledby={`tab-${item.id}`} className="panel" key={item.id}>
        <h3>{item.title}</h3>
        <figure>
          <figcaption>{item.label}</figcaption>
          <blockquote>{item.prompt}</blockquote>
          <CopyButton text={item.prompt} className="btn small">Copy prompt</CopyButton>
        </figure>
        <ul className="points">{item.steps.map(s => <li key={s}>{s}</li>)}</ul>
      </div>
    </Section>
  );
}
