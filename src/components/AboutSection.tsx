import React from 'react';
import { EDUCATION } from '../data/portfolioData';

export const AboutSection: React.FC = () => {
  const primaryEdu = EDUCATION[0];

  return (
    <section id="about" className="section-band section-compact" aria-label="About Tushar Suryawanshi">
      <div className="glass-card about-strip interactive-surface">
        <div className="about-main">
          <div className="section-kicker">02 · ABOUT</div>
          <h2 className="section-title" style={{ fontSize: 'clamp(1.85rem, 3.1vw, 2.55rem)', marginBottom: 12 }}>
            AI Pipelines, Full-Stack Systems &amp; Campus Networks
          </h2>
          <p className="section-lead" style={{ maxWidth: 660 }}>
            Undergraduate engineer at {primaryEdu.institution} ({primaryEdu.degree}, {primaryEdu.score}) focused on deterministic local-LLM document automation (Ollama, LayoutLMv3, Pydantic), computer-vision staging (OpenCV, Gemini API), and 3-tier VLAN network design.
          </p>
        </div>

        <div className="about-stats">
          <div className="about-stat">
            <span className="metric-label">DEGREE</span>
            <strong className="about-stat-val">B.E. IT · {primaryEdu.score}</strong>
          </div>
          <div className="about-stat">
            <span className="metric-label">GRADUATION</span>
            <strong className="about-stat-val">{primaryEdu.period}</strong>
          </div>
          <div className="about-stat">
            <span className="metric-label">FOCUS</span>
            <strong className="about-stat-val">LLM / FastAPI / NetOps</strong>
          </div>
        </div>
      </div>
    </section>
  );
};
