import React, { useState } from 'react';
import { ArrowDown, Check } from 'lucide-react';
import { PROFILE, SectionId } from '../data/portfolioData';

interface HeroSectionProps {
  onNavigate: (id: SectionId) => void;
  lang: 'en' | 'hi';
  webglActive: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  lang,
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
          {lang === 'hi'
            ? PROFILE.roleSubtitleHi
            : 'Information Technology undergraduate at Terna Engineering College (CGPA 8.8) — building local LLM document pipelines, FastAPI backends, and resilient networks.'}
        </p>

        <div className="hero-actions">
          <button
            type="button"
            className="cta-primary"
            onClick={() => onNavigate('projects')}
          >
            <span>{lang === 'hi' ? 'प्रोजेक्ट्स देखें' : 'Explore Work'}</span>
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

      {/* Compact Lower-Right Spotlight Card */}
      <aside className="glass-card spotlight-card interactive-surface" aria-label="Recent Internship">
        <div className="spotlight-meta">
          <span>RLFB Pvt. Ltd.</span>
          <span>Jan–Feb 2026</span>
        </div>
        <h2 className="spotlight-title">AI Product Intern</h2>
        <p className="spotlight-copy">
          Visual staging engine in Python, OpenCV &amp; Gemini API with homography alignment and occlusion-aware masking.
        </p>
        <div className="spotlight-tags">
          <span>OpenCV</span>
          <span>Gemini API</span>
          <span>FastAPI</span>
          <span>Ollama</span>
        </div>
      </aside>
    </section>
  );
};
