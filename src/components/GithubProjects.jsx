import { githubProjects } from '../data/projects.js';

export default function GithubProjects() {
  return (
    <section className="white more" aria-labelledby="github-title">
      <div className="wrap">
        <h2 id="github-title">Code you can read on GitHub</h2>
        {githubProjects.map(p => (
          <a key={p.name} href={p.url}><b>{p.name}</b><span>{p.text}</span><small>{p.stack}</small></a>
        ))}
      </div>
    </section>
  );
}
