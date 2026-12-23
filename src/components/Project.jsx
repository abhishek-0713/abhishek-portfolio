import Section from './Section.jsx';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { profile } from '../data/profile.js';

export default function Project({ project: p, flip }) {
  const { state, set } = usePortfolio();
  const subject = encodeURIComponent(`Your project: ${p.title}`);
  return (
    <Section id={p.id} ground={p.ground} flip={flip} labelledBy={`${p.id}-title`} stage={{ model: p.model, labels: p.labels }}>
      <h2 id={`${p.id}-title`}>{p.title}</h2>
      <p className="role">{p.role}</p>
      <p>{p.text}</p>
      {p.figure && <p className="big"><strong>{p.figure[0]}</strong> {p.figure[1]}</p>}
      {p.points && <ul className="points">{p.points.map(t => <li key={t}>{t}</li>)}</ul>}
      {p.routes && (
        <div className="routes" role="group" aria-label="Send reports along a route in the 3D model">
          {p.routes.map(([name, text], i) => (
            <button key={name} type="button" aria-pressed={state.route === i} onClick={() => set('route', i)}><b>{name}</b>{text}</button>
          ))}
        </div>
      )}
      <p className="stack">{p.stack}</p>
      <p className="ask"><a href={`mailto:${profile.email}?subject=${subject}`}>Ask me about this project</a></p>
    </Section>
  );
}
