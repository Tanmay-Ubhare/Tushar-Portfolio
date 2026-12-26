import React, { useState } from 'react';
import { Award } from 'lucide-react';
import { CERTIFICATIONS, SKILL_GROUPS, SkillCategory } from '../data/portfolioData';

const FILTERS: Array<{ id: SkillCategory; label: string }> = [
  { id: 'all', label: 'All Capabilities' },
  { id: 'languages', label: 'Languages' },
  { id: 'frameworks', label: 'Frameworks & Libs' },
  { id: 'devops', label: 'DB & DevOps' },
  { id: 'networking', label: 'Networking' },
  { id: 'core', label: 'Core CS' },
];

export const SkillsSection: React.FC = () => {
  const [filter, setFilter] = useState<SkillCategory>('all');

  const visibleGroups =
    filter === 'all'
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.category === filter);

  return (
    <section id="skills" className="section-band" aria-label="Skills and Certifications">
      <div className="section-header interactive-surface">
        <div>
          <div className="section-kicker">05 · Skills &amp; Certifications</div>
          <h2 className="section-title">Technical Matrix</h2>
        </div>
        <p className="section-lead">
          Filter across full-stack frameworks, local AI tooling, DevOps pipelines, and Cisco/TCP-IP network engineering.
        </p>
      </div>

      <div className="filter-bar interactive-surface" role="tablist" aria-label="Skill category filter">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            className={`filter-pill ${filter === f.id ? 'active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="skills-grid interactive-surface">
        {visibleGroups.map((group) => (
          <article key={group.category} className="glass-card skill-card">
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.5rem',
                fontWeight: 600,
                margin: '0 0 4px',
              }}
            >
              {group.title}
            </h3>
            <p
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                margin: '0 0 14px',
              }}
            >
              {group.subtitle}
            </p>
            <div className="chip-row">
              {group.items.map((item) => (
                <span key={item} className="chip">
                  {item}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="certs-row interactive-surface">
        {CERTIFICATIONS.map((cert) => (
          <article
            key={cert.title}
            className="glass-card"
            style={{
              padding: '20px 24px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 14,
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                display: 'grid',
                placeItems: 'center',
                background: 'var(--gold-soft)',
                border: '1px solid rgba(246, 211, 138, 0.3)',
                flexShrink: 0,
              }}
            >
              <Award size={18} color="var(--gold)" />
            </div>
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.68rem',
                  color: 'var(--gold)',
                  letterSpacing: '0.08em',
                  marginBottom: 4,
                }}
              >
                {cert.highlight}
              </div>
              <h4
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.3rem',
                  fontWeight: 600,
                  margin: '0 0 3px',
                }}
              >
                {cert.title}
              </h4>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {cert.issuer}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
