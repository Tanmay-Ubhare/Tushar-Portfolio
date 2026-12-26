import React, { useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, RotateCw } from 'lucide-react';
import { BEACON_NODES, BeaconNode, PROFILE, SectionId } from '../data/portfolioData';

interface HeroSectionProps {
  onNavigate: (id: SectionId, track?: 'ai' | 'network') => void;
  webglActive: boolean;
  beaconIndex: number;
  onCycleBeacon: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  webglActive,
  beaconIndex,
  onCycleBeacon,
}) => {
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);
  const activeNode: BeaconNode = BEACON_NODES[beaconIndex] ?? BEACON_NODES[0];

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
          B.E. IT undergraduate (Terna Engineering College · 8.8 CGPA) crafting on-premises LLM pipelines, FastAPI backends &amp; resilient networks.
        </p>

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
              onClick={() => void copyValue(PROFILE.email, 'email')}
              title="Copy email"
            >
              {copied === 'email' ? <Check size={12} /> : null}
              <span>{copied === 'email' ? 'Copied' : PROFILE.email}</span>
            </button>
            <span className="hero-sep">·</span>
            <button
              type="button"
              onClick={() => void copyValue(PROFILE.phone, 'phone')}
              title="Copy phone"
            >
              {copied === 'phone' ? <Check size={12} /> : null}
              <span>{copied === 'phone' ? 'Copied' : PROFILE.phone}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Minimal Interactive Caption Under the 3D Orbital Beacon */}
      <aside className="beacon-readout interactive-surface" aria-label="Interactive 3D System Index">
        <div className="beacon-top">
          <span className="beacon-index">{activeNode.index} / 04 · ACTIVE NODE</span>
          <button
            type="button"
            className="beacon-cycle-btn"
            onClick={onCycleBeacon}
            title="Cycle featured system (or click 3D beacon)"
            aria-label="Cycle featured system"
          >
            <RotateCw size={12} />
            <span>Cycle</span>
          </button>
        </div>

        <button
          type="button"
          className="beacon-jump-btn"
          onClick={() => onNavigate(activeNode.targetSection, activeNode.experienceTrack)}
        >
          <div>
            <div className="beacon-title">{activeNode.title}</div>
            <div className="beacon-meta">{activeNode.meta}</div>
          </div>
          <ArrowUpRight size={15} className="beacon-arrow" />
        </button>
      </aside>
    </section>
  );
};
