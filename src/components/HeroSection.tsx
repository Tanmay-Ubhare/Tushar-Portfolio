import React, { useState } from 'react';
import { ArrowDown, Check, Mail, MapPin, Phone } from 'lucide-react';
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
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const copyValue = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <section id="home" className="hero-band" aria-label="Hero">
      <div className="hero-left interactive-surface">
        <div className="hero-particle-spacer">
          <h1
            className={`hero-accessible-title ${!webglActive ? 'fallback-visible' : ''}`}
            aria-label={PROFILE.name}
          >
            {PROFILE.name}
          </h1>
        </div>

        <p className="hero-subtitle">
          {lang === 'hi' ? PROFILE.roleSubtitleHi : PROFILE.roleSubtitle}
        </p>

        <div className="hero-actions">
          <button
            type="button"
            className="cta-primary"
            onClick={() => onNavigate('projects')}
          >
            <span>{lang === 'hi' ? 'प्रोजेक्ट्स देखें' : 'Explore Projects'}</span>
            <ArrowDown size={15} />
          </button>

          <div className="glass-pill contact-strip">
            <button
              type="button"
              onClick={() => void copyValue(PROFILE.phone, 'phone')}
              title="Copy phone number"
            >
              {copiedField === 'phone' ? <Check size={13} color="var(--gold)" /> : <Phone size={13} />}
              <span>{PROFILE.phone}</span>
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => void copyValue(PROFILE.email, 'email')}
              title="Copy email address"
            >
              {copiedField === 'email' ? <Check size={13} color="var(--gold)" /> : <Mail size={13} />}
              <span>{PROFILE.email}</span>
            </button>
            <span aria-hidden="true">·</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={13} />
              {PROFILE.location}
            </span>
          </div>
        </div>
      </div>

      {/* Floating Spotlight Card (Right) */}
      <aside className="glass-card spotlight-card interactive-surface" aria-label="Spotlight Experience">
        <div className="spotlight-wave-mesh" aria-hidden="true" />
        <svg
          className="spotlight-svg-wave"
          viewBox="0 0 400 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,62 C75,24 145,98 225,58 C305,18 350,80 400,48"
            fill="none"
            stroke="rgba(246, 211, 138, 0.52)"
            strokeWidth="1.15"
          />
          <path
            d="M0,80 C95,42 165,108 245,70 C320,36 365,86 400,66"
            fill="none"
            stroke="rgba(255, 255, 255, 0.24)"
            strokeWidth="0.85"
          />
        </svg>

        <div className="spotlight-badge">
          <span className="telemetry-dot" aria-hidden="true" />
          <span>{PROFILE.spotlight.period}</span>
        </div>

        <h2 className="spotlight-title">{PROFILE.spotlight.title}</h2>
        <p className="spotlight-copy">{PROFILE.spotlight.summary}</p>

        <div className="chip-row">
          {PROFILE.spotlight.chips.map((chip) => (
            <span key={chip} className="chip">
              {chip}
            </span>
          ))}
        </div>
      </aside>
    </section>
  );
};
