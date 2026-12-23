import Section from './Section.jsx';
import { roles } from '../data/experience.js';
import { css } from '../three/palette.js';

export default function Experience() {
  return (
    <Section id="experience" ground="white" flip stage={{ model: 'experience', hint: 'Every step is one month of work' }}>
      <h2>One step for every month so far</h2>
      <ol>
        {roles.map(r => (
          <li key={r.from} style={{ '--c': css(r.colour) }}>
            <h3>{r.title}</h3>
            <p className="role">{r.place}, {r.dates}</p>
            <p>{r.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
