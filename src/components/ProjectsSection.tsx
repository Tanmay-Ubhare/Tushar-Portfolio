import React, { useState } from 'react';
import { ArrowUpRight, Layers, Shield, X } from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';

export const ProjectsSection: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  return (
    <section id="projects" className="section-band" aria-label="Projects">
      <div className="section-header interactive-surface">
        <div>
          <div className="section-kicker">04 · PROJECTS</div>
          <h2 className="section-title">Selected Builds</h2>
        </div>
        <p className="section-lead">
          On-premises financial automation and legal practice platforms engineered for deterministic validation and real-time sync.
        </p>
      </div>

      <div className="projects-grid interactive-surface">
        {PROJECTS.map((project, idx) => (
          <article key={project.id} className="glass-card project-card">
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  color: 'var(--gold)',
                }}
              >
                <span>0{idx + 1} · {project.period}</span>
              </div>

              <h3 className="project-title">{project.title}</h3>
              <div className="project-sponsor">{project.sponsor}</div>
              <p
                style={{
                  fontSize: '0.88rem',
                  lineHeight: 1.58,
                  color: 'var(--text-secondary)',
                  margin: '12px 0 16px',
                }}
              >
                {project.summary}
              </p>

              <div className="metrics-row">
                {project.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="metric-label">{m.label}</div>
                    <div className="metric-value">{m.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="chip-row" style={{ marginBottom: 16 }}>
                {project.stack.map((tech) => (
                  <span key={tech} className="chip">
                    {tech}
                  </span>
                ))}
              </div>

              <button
                type="button"
                className="cta-primary"
                onClick={() => setSelectedProject(project)}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <Layers size={15} />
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
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 12,
                paddingBottom: 16,
                borderBottom: '1px solid var(--divider)',
                marginBottom: 18,
              }}
            >
              <div>
                <div className="section-kicker" style={{ marginBottom: 4 }}>
                  {selectedProject.period}
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '2rem',
                    fontWeight: 600,
                    margin: 0,
                  }}
                >
                  {selectedProject.title}
                </h3>
                <div style={{ fontSize: '0.84rem', color: 'var(--gold)', marginTop: 4 }}>
                  {selectedProject.sponsor}
                </div>
              </div>
              <button
                type="button"
                className="util-btn"
                onClick={() => setSelectedProject(null)}
                aria-label="Close architecture drawer"
                style={{
                  border: '1px solid var(--glass-border)',
                  width: 36,
                  height: 36,
                }}
              >
                <X size={16} />
              </button>
            </div>

            <p
              style={{
                fontSize: '0.88rem',
                lineHeight: 1.6,
                color: 'var(--text-secondary)',
                margin: '0 0 18px',
              }}
            >
              {selectedProject.architecture.overview}
            </p>

            <div className="section-kicker" style={{ marginBottom: 10 }}>
              KEY DELIVERABLES
            </div>
            <ul className="exp-list" style={{ marginBottom: 18 }}>
              {selectedProject.highlights.map((h) => (
                <li key={h} style={{ fontSize: '0.84rem' }}>
                  {h}
                </li>
              ))}
            </ul>

            <div className="section-kicker" style={{ marginBottom: 10 }}>
              DATA-FLOW PIPELINE
            </div>
            {selectedProject.architecture.nodes.map((node) => (
              <div key={node.stage} className="arch-node">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.7rem',
                    color: 'var(--gold)',
                    marginBottom: 4,
                  }}
                >
                  <span>{node.stage}</span>
                  <span>{node.component}</span>
                </div>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {node.detail}
                </div>
              </div>
            ))}

            <div className="section-kicker" style={{ marginTop: 18, marginBottom: 10 }}>
              <Shield size={13} />
              <span>RELIABILITY GUARANTEES</span>
            </div>
            <ul className="exp-list" style={{ marginBottom: 18 }}>
              {selectedProject.architecture.guarantees.map((g) => (
                <li key={g} style={{ fontSize: '0.84rem' }}>
                  {g}
                </li>
              ))}
            </ul>

            <div className="section-kicker" style={{ marginBottom: 8 }}>
              RUNTIME SPEC
            </div>
            <pre className="cli-box">{selectedProject.architecture.cliSnippet}</pre>
          </div>
        </div>
      )}
    </section>
  );
};
