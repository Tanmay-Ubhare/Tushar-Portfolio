import React, { useState } from 'react';
import { CERTIFICATIONS, EDUCATION, SKILL_GROUPS, SkillCategory } from '../data/portfolioData';

const FILTERS: Array<{ id: SkillCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'languages', label: 'Languages' },
  { id: 'frameworks', label: 'Frameworks' },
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
    <section id="skills" className="section-band" aria-label="Skills, Certifications, and Education">
      <div className="section-header interactive-surface">
        <div>
          <span className="index-label">04 / Capabilities</span>
          <h2 className="section-title">Skills &amp; Credentials</h2>
        </div>

        <div className="tab-row" role="tablist" aria-label="Skill category filter">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`tab-link ${filter === f.id ? 'active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="editorial-sheet interactive-surface" style={{ padding: '10px 34px 26px' }}>
        {visibleGroups.map((group) => (
          <div key={group.category} className="spec-table-row">
            <div>
              <div className="spec-row-title">{group.title}</div>
              <div className="hairline-sub">{group.subtitle}</div>
            </div>
            <div className="spec-row-items">
              {group.items.join('  ·  ')}
            </div>
          </div>
        ))}

        <div className="credentials-split">
          <div>
            <div className="side-heading" style={{ marginTop: 24 }}>Certifications</div>
            {CERTIFICATIONS.map((cert) => (
              <div key={cert.title} className="hairline-row">
                <div className="edu-top">
                  <span className="spec-title">{cert.title}</span>
                  <span className="edu-score">{cert.highlight}</span>
                </div>
                <div className="hairline-sub">{cert.issuer}</div>
              </div>
            ))}
          </div>

          <div>
            <div className="side-heading" style={{ marginTop: 24 }}>Education</div>
            {EDUCATION.map((edu) => (
              <div key={edu.institution} className="hairline-row">
                <div className="edu-top">
                  <span className="spec-title">{edu.institution}</span>
                  <span className="edu-score">{edu.score}</span>
                </div>
                <div className="edu-sub">
                  <span>{edu.degree}</span>
                  <span>{edu.period}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
