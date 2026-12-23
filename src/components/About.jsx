import Section from './Section.jsx';
import { about } from '../data/profile.js';

export default function About() {
  return (
    <Section id="about" ground="white" flip stage={{ model: 'about' }}>
      <h2>{about.title}</h2>
      {about.text.map(t => <p key={t}>{t}</p>)}
      <dl>
        {about.facts.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}
      </dl>
    </Section>
  );
}
