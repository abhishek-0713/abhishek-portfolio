import Section from './Section.jsx';
import { profile } from '../data/profile.js';

export default function Hero() {
  return (
    <Section id="home" ground="yellow" stage={{ model: 'home', hint: 'Drag any model to turn it' }}>
      <h1>{profile.name}</h1>
      <p className="lead">{profile.lead}</p>
      <p className="actions">
        <a className="btn" href="#ai">See how I use AI</a>
        <a className="btn line" href="#projects">View projects</a>
      </p>
    </Section>
  );
}
