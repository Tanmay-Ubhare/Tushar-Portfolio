import React, { useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';

export const ProjectsSection: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  return (
    <section id="projects" className="section-band" aria-label="Projects">
      <div className="section-header interactive-surface">
        <div>
          <div className="section-kicker">04 · Projects</div>
          <h2 className="section-title">Selected Work</h2>
        </div>
        <p className="section-lead">
          On-premises financial automation and legal workflow systems engineered for strict validation and real-time sync.
        </p>
      </div>

      <div className="projects-grid interactive-surface">
        {PROJECTS.map((project, idx) => (
          <article key={project.id} className="glass-card project-card">
            <div>
              <div className="project-period">
                0{idx + 1} · {project.period}
              </div>
              <h3 className="project-title">{project.title}</h3>
              <div className="project-sponsor">{project.sponsor}</div>
              <p className="project-summary">{project.summary}</p>

              <div className="metrics-strip">
                {project.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="metric-label">{m.label}</div>
                    <div className="metric-value">{m.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="chip-row" style={{ marginBottom: 18 }}>
                {project.stack.slice(0, 6).map((tech) => (
                  <span key={tech} className="chip">
                    {tech}
                  </span>
                ))}
              </div>

              <button
                type="button"
                className="ghost-action-btn"
                onClick={() => setSelectedProject(project)}
              >
                <span>Architecture &amp; Details</span>
                <ArrowUpRight size={15} />
              </button>
            </div>
          </article>
        ))}
      </div>

      {selectedProject && (
        <div
          className="drawer-backdrop interactive-surface"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedProject.title} Architecture`}
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="glass-card-strong drawer-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <div>
                <div className="section-kicker" style={{ marginBottom: 4 }}>
                  {selectedProject.period}
                </div>
                <h3 className="drawer-title">{selectedProject.title}</h3>
                <div className="project-sponsor">{selectedProject.sponsor}</div>
              </div>
              <button
                type="button"
                className="util-btn drawer-close"
                onClick={() => setSelectedProject(null)}
                aria-label="Close architecture drawer"
              >
                <X size={16} />
              </button>
            </div>

            <p className="drawer-overview">{selectedProject.architecture.overview}</p>

            <div className="section-kicker" style={{ marginBottom: 10 }}>
              Deliverables
            </div>
            <ul className="exp-list" style={{ marginBottom: 20 }}>
              {selectedProject.highlights.map((h) => (
                <li key={h} style={{ fontSize: '0.84rem' }}>
                  {h}
                </li>
              ))}
            </ul>

            <div className="section-kicker" style={{ marginBottom: 6 }}>
              Pipeline
            </div>
            {selectedProject.architecture.nodes.map((node) => (
              <div key={node.stage} className="hairline-row">
                <div className="node-head">
                  <span>{node.stage}</span>
                  <span>{node.component}</span>
                </div>
                <div className="hairline-sub">{node.detail}</div>
              </div>
            ))}

            <div className="section-kicker" style={{ marginTop: 20, marginBottom: 8 }}>
              Stack
            </div>
            <div className="chip-row" style={{ marginBottom: 20 }}>
              {selectedProject.stack.map((tech) => (
                <span key={tech} className="chip">
                  {tech}
                </span>
              ))}
            </div>

            <div className="section-kicker" style={{ marginBottom: 8 }}>
              Runtime Spec
            </div>
            <pre className="cli-box">{selectedProject.architecture.cliSnippet}</pre>
          </div>
        </div>
      )}
    </section>
  );
};
