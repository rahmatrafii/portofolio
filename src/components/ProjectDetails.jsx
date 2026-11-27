import ProjectTechnologies from './ProjectTechnologies.jsx';

function ProjectFacts({ items }) {
  return (
    <dl className="project-facts">
      {items.map(({ label, text }) => (
        <div key={label}><dt>{label}</dt><dd>{text}</dd></div>
      ))}
    </dl>
  );
}

export default function ProjectDetails({ project, heading: Heading = 'h2' }) {
  return (
    <>
      <section>
        <Heading>About this project</Heading>
        {project.role && <p><strong>Role</strong> · {project.role}</p>}
        {project.status && <p><strong>Status</strong> · {project.status}</p>}
        {project.audience && <p><strong>Audience</strong> · {project.audience}</p>}
        {project.story?.length ? <ProjectFacts items={project.story} /> : <p>{project.description ?? project.summary}</p>}
      </section>
      {project.technologies?.length > 0 && <section className="project-detail-technologies">
        <Heading>Technologies</Heading>
        <ProjectTechnologies technologies={project.technologies} />
      </section>}
      {project.ai?.length > 0 && <section>
        <Heading>AI workflow</Heading>
        <ProjectFacts items={project.ai} />
      </section>}
      {project.links?.length > 0 && <section>
        <Heading>Project links</Heading>
        <ul className="project-links">
          {project.links.map(({ label, href }) => <li key={label}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>)}
        </ul>
      </section>}
    </>
  );
}
