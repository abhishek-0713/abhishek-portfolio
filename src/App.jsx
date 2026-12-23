import { useEffect } from 'react';
import { usePortfolio } from './context/PortfolioContext.jsx';
import { SceneProvider } from './three/SceneProvider.jsx';
import { projects } from './data/projects.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import About from './components/About.jsx';
import Skills from './components/Skills.jsx';
import Workflow from './components/Workflow.jsx';
import PromptLab from './components/PromptLab.jsx';
import Project from './components/Project.jsx';
import GithubProjects from './components/GithubProjects.jsx';
import Experience from './components/Experience.jsx';
import Contact from './components/Contact.jsx';

export default function App() {
  const { state } = usePortfolio();
  // CSS reads this attribute to turn its own animations off.
  useEffect(() => { document.documentElement.dataset.motion = state.motion ? 'on' : 'off'; }, [state.motion]);

  // A link such as /#projects opens before React has drawn the section, so go there now.
  useEffect(() => { document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); }, []);

  return (
    <SceneProvider>
      <a className="skip" href="#about">Skip to content</a>
      <Header />
      <main>
        <Hero />
        <About />
        <Skills />
        <Workflow />
        <PromptLab />
        <div id="projects">
          {projects.map((p, i) => <Project key={p.id} project={p} flip={i % 2 === 0} />)}
          <GithubProjects />
        </div>
        <Experience />
        <Contact />
      </main>
    </SceneProvider>
  );
}
