import React from 'react';
import { EDUCATION } from '../data/portfolioData';

export const AboutSection: React.FC = () => {
  const primaryEdu = EDUCATION[0];

  return (
    <section id="about" className="section-band section-compact" aria-label="About Tushar Suryawanshi">
      <div className="glass-card about-strip interactive-surface">
        <div>
          <div className="section-kicker">02 · About</div>
          <h2 className="section-title" style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.35rem)', marginBottom: 12 }}>
            Software Precision &amp; Network Architecture
          </h2>
          <p className="section-lead" style={{ maxWidth: 620 }}>
            Undergraduate engineer at {primaryEdu.institution} ({primaryEdu.degree}, {primaryEdu.score}) focused on on-premises LLM document extraction (Ollama, LayoutLMv3, Pydantic), computer-vision staging (OpenCV, Gemini API), and 3-tier VLAN infrastructure.
          </p>
        </div>

        <div className="about-stats">
          <div className="about-stat">
            <span className="metric-label">Degree</span>
            <strong className="about-stat-val">B.E. IT · {primaryEdu.score}</strong>
          </div>
          <div className="about-stat">
            <span className="metric-label">Class Of</span>
            <strong className="about-stat-val">{primaryEdu.period}</strong>
          </div>
          <div className="about-stat">
            <span className="metric-label">Core Focus</span>
            <strong className="about-stat-val">LLM Pipelines · FastAPI · NetOps</strong>
          </div>
        </div>
      </div>
    </section>
  );
};
