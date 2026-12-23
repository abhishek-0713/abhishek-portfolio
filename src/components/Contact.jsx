import Section from './Section.jsx';
import CopyButton from './CopyButton.jsx';
import { profile } from '../data/profile.js';

export default function Contact() {
  return (
    <>
      <Section id="contact" ground="yellow" stage={{ model: 'contact' }}>
        <h2>Have something messy that needs structure?</h2>
        <p className="lead">I am always glad to talk about agentic AI, prompt engineering and forward deployed engineering.</p>
        <p className="mail"><a href={`mailto:${profile.email}`}>{profile.email}</a></p>
        <div className="actions">
          <CopyButton text={profile.email}>Copy email</CopyButton>
          <a className="btn line" href={profile.linkedin}>LinkedIn</a>
          <a className="btn line" href={profile.github}>GitHub</a>
          {profile.resume && <a className="btn line" href={profile.resume}>Resume</a>}
        </div>
      </Section>
      <footer>
        <p>{profile.name}, {profile.location}</p>
        <p>Built with React and Three.js. The same 256 blocks build every model.</p>
      </footer>
    </>
  );
}
