import Section from './Section.jsx';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { skillGroups } from '../data/skills.js';
import { css } from '../three/palette.js';

const labels = skillGroups.map(g => g.short);

export default function Skills() {
  const { state, dispatch, set } = usePortfolio();
  const lit = state.modelSkill || state.textSkill;
  return (
    <Section id="skills" ground="white" stage={{ model: 'skills', labels, hint: 'Point at a floor, or tap it, to see the skill' }}>
      <h2>One tower per discipline, one floor per skill</h2>
      {skillGroups.map((group, g) => (
        <div className="group" key={group.name} style={{ '--c': css(group.colour) }}>
          <h3>
            <button type="button" aria-pressed={state.group === g} onClick={() => dispatch({ type: 'toggleGroup', value: g })}>{group.name}</button>
          </h3>
          <ul>
            {group.items.map((item, i) => (
              <li key={item} className={lit && lit[0] === g && lit[1] === i ? 'on' : undefined}
                onPointerEnter={() => set('textSkill', [g, i])} onPointerLeave={() => set('textSkill', null)}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </Section>
  );
}
