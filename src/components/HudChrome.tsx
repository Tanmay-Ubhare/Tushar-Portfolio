import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE, SectionId, VIEWPOINTS } from '../data/portfolioData';

interface HudChromeProps {
  activeIndex: number;
  onNavigate: (id: SectionId) => void;
  grainLabel: string;
}

export const HudChrome: React.FC<HudChromeProps> = ({
  activeIndex,
  onNavigate,
  grainLabel,
}) => {
  const currentView = VIEWPOINTS[activeIndex] ?? VIEWPOINTS[0];
  const totalLabel = String(VIEWPOINTS.length).padStart(2, '0');
  const navLinks = VIEWPOINTS.filter((vp) => vp.id !== 'contact');

  return (
    <>
      <header className="hud-top" aria-label="Primary Navigation">
        <nav className="top-nav-flat" aria-label="Portfolio sections">
          {navLinks.map((vp) => {
            const idx = VIEWPOINTS.findIndex((item) => item.id === vp.id);
            return (
              <button
                key={vp.id}
                type="button"
                className={`top-nav-link ${idx === activeIndex ? 'active' : ''}`}
                onClick={() => onNavigate(vp.id)}
                aria-current={idx === activeIndex ? 'page' : undefined}
              >
                {vp.navLabel}
              </button>
            );
          })}
          <button
            type="button"
            className={`top-nav-cta ${activeIndex === VIEWPOINTS.length - 1 ? 'active' : ''}`}
            onClick={() => onNavigate('contact')}
          >
            <span>Contact</span>
            <ArrowUpRight size={13} />
          </button>
        </nav>
      </header>

      <footer className="hud-bottom">
        <div className="hud-bottom-meta" aria-live="polite">
          <span className="slide-counter">
            {currentView.indexLabel} / {totalLabel}
          </span>
          <span className="hud-dot" aria-hidden="true">·</span>
          <span className="telemetry-detail">
            {currentView.coords} · {grainLabel.toLowerCase()}
          </span>
        </div>

        <a
          href={PROFILE.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hud-linkedin-link"
        >
          <span>{PROFILE.linkedinLabel}</span>
          <ArrowUpRight size={13} />
        </a>
      </footer>
    </>
  );
};
