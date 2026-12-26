import React, { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';

interface ProjectsSectionProps {
  selectedProjectId: string | null;
  onSelectProjectId: (id: string | null) => void;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  selectedProjectId,
  onSelectProjectId,
}) => {
  const selectedProject: ProjectItem | null =
    PROJECTS.find((p) => p.id === selectedProjectId) ?? null;

  useEffect(() => {
    if (!selectedProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSelectProjectId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject, onSelectProjectId]);

  return (
    <section id="projects" className="section-band" aria-label="Projects">
      <div className="section-header interactive-surface">
        <div>
          <span className="index-label">03 / Projects</span>
          <h2 className="section-title">Selected Work</h2>
        </div>
        <p className="section-lead">
          On-premises financial automation and legal workflow platforms built for strict validation and real-time sync.
        </p>
      </div>

      <div className="editorial-sheet interactive-surface">
        {PROJECTS.map((project, idx) => (
          <article key={project.id} className="project-row">
            <div className="project-row-left">
              <div className="exp-meta-top" style={{ marginBottom: 8 }}>
                <span>0{idx + 1} · {project.sponsor}</span>
                <span>{project.period}</span>
              </div>
              <h3 className="project-title">{project.title}</h3>
              <p className="project-summary">{project.summary}</p>
              <div className="mono-stack-line">
                {project.stack.join('  ·  ')}
              </div>
            </div>

            <div className="project-row-right">
              <div className="project-metrics-list">
                {project.metrics.map((m) => (
                  <div key={m.label} className="project-metric-pair">
                    <span className="spec-label">{m.label}</span>
                    <span className="spec-title">{m.value}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="editorial-btn"
                onClick={() => onSelectProjectId(project.id)}
              >
                <span>Inspect Architecture</span>
                <ArrowUpRight size={14} />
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
          onClick={() => onSelectProjectId(null)}
        >
          <div
            className="glass-card-strong drawer-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <div>
                <span className="index-label">{selectedProject.period}</span>
                <h3 className="drawer-title">{selectedProject.title}</h3>
                <div className="drawer-sponsor">{selectedProject.sponsor}</div>
              </div>
              <button
                type="button"
                className="drawer-close"
                onClick={() => onSelectProjectId(null)}
                aria-label="Close architecture drawer"
              >
                <X size={16} />
              </button>
            </div>

            <p className="drawer-overview">{selectedProject.architecture.overview}</p>

            <div className="side-heading">Deliverables</div>
            <ul className="exp-list" style={{ marginBottom: 24 }}>
              {selectedProject.highlights.map((h) => (
                <li key={h} style={{ fontSize: '0.84rem' }}>
                  {h}
                </li>
              ))}
            </ul>

            <div className="side-heading">Pipeline Stages</div>
            <div style={{ marginBottom: 24 }}>
              {selectedProject.architecture.nodes.map((node) => (
                <div key={node.stage} className="hairline-row">
                  <div className="node-head">
                    <span>{node.stage}</span>
                    <span>{node.component}</span>
                  </div>
                  <div className="hairline-sub">{node.detail}</div>
                </div>
              ))}
            </div>

            <div className="side-heading">Runtime Spec</div>
            <pre className="cli-box">{selectedProject.architecture.cliSnippet}</pre>
          </div>
        </div>
      )}
    </section>
  );
};
