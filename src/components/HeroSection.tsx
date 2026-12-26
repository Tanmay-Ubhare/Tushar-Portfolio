import React, { useState } from 'react';
import { ArrowDown, Check } from 'lucide-react';
import { PROFILE, SectionId } from '../data/portfolioData';

interface HeroSectionProps {
  onNavigate: (id: SectionId) => void;
  webglActive: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  webglActive,
}) => {
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);

  const copyValue = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(field);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <section id="home" className="hero-band" aria-label="Hero">
      <div className="hero-left interactive-surface">
        <h1
          className={`hero-accessible-title ${!webglActive ? 'fallback-visible' : ''}`}
          aria-label={PROFILE.name}
        >
          {PROFILE.name}
        </h1>

        <p className="hero-subtitle">
          Information Technology undergraduate at Terna Engineering College (B.E. IT · 8.8 CGPA) building on-premises LLM pipelines, FastAPI backends, and resilient campus networks.
        </p>

        <div className="hero-spotlight-line">
          <span className="hero-spotlight-label">Recent</span>
          <span>
            AI Product Intern at RLFB Pvt. Ltd. (Jan–Feb 2026) — OpenCV, Gemini API &amp; homography staging
          </span>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="cta-primary"
            onClick={() => onNavigate('projects')}
          >
            <span>Explore Work</span>
            <ArrowDown size={14} />
          </button>

          <div className="hero-inline-links">
            <button
              type="button"
              onClick={() => void copyValue(PROFILE.phone, 'phone')}
              title="Copy phone"
            >
              {copied === 'phone' ? <Check size={12} /> : null}
              <span>{copied === 'phone' ? 'Copied' : PROFILE.phone}</span>
            </button>
            <span className="hero-sep">·</span>
            <button
              type="button"
              onClick={() => void copyValue(PROFILE.email, 'email')}
              title="Copy email"
            >
              {copied === 'email' ? <Check size={12} /> : null}
              <span>{copied === 'email' ? 'Copied' : PROFILE.email}</span>
            </button>
            <span className="hero-sep">·</span>
            <span>{PROFILE.location}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
