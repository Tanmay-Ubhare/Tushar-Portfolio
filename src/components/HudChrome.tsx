import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Linkedin,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PROFILE, SectionId, VIEWPOINTS } from '../data/portfolioData';

interface HudChromeProps {
  activeIndex: number;
  onNavigate: (id: SectionId) => void;
  onStep: (delta: -1 | 1) => void;
  audioOn: boolean;
  onToggleAudio: () => void;
  isLightTheme: boolean;
  onToggleTheme: () => void;
  lang: 'en' | 'hi';
  onToggleLang: () => void;
  grainLabel: string;
}

export const HudChrome: React.FC<HudChromeProps> = ({
  activeIndex,
  onNavigate,
  onStep,
  audioOn,
  onToggleAudio,
  isLightTheme,
  onToggleTheme,
  lang,
  onToggleLang,
  grainLabel,
}) => {
  const currentView = VIEWPOINTS[activeIndex] ?? VIEWPOINTS[0];
  const totalLabel = String(VIEWPOINTS.length).padStart(2, '0');

  return (
    <>
      <header className="hud-top" aria-label="Primary HUD Navigation">
        {/* Left Monogram + Name */}
        <a
          href="#home"
          className="glass-pill brand-pill"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
        >
          <span className="brand-monogram" aria-hidden="true">
            {PROFILE.monogram}
          </span>
          <span>{PROFILE.shortName}</span>
        </a>

        {/* Center Nav Pills */}
        <nav className="glass-pill nav-pills" aria-label="Portfolio sections">
          {VIEWPOINTS.map((vp, idx) => (
            <button
              key={vp.id}
              type="button"
              className={`nav-pill-btn ${idx === activeIndex ? 'active' : ''}`}
              onClick={() => onNavigate(vp.id)}
              aria-current={idx === activeIndex ? 'page' : undefined}
            >
              {lang === 'hi' ? vp.navLabelHi : vp.navLabel}
            </button>
          ))}
        </nav>

        {/* Right Utility Capsule */}
        <div className="glass-pill utility-capsule" role="toolbar" aria-label="Scene utilities">
          <button
            type="button"
            className={`util-btn ${audioOn ? 'is-on' : ''}`}
            onClick={onToggleAudio}
            title={audioOn ? 'Mute ambient lake audio' : 'Play ambient lake audio'}
            aria-label={audioOn ? 'Mute ambient lake audio' : 'Play ambient lake audio'}
          >
            {audioOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>

          <button
            type="button"
            className="util-btn"
            onClick={onToggleTheme}
            title={isLightTheme ? 'Switch to Twilight Dark' : 'Switch to Misty Dawn'}
            aria-label={isLightTheme ? 'Switch to Twilight Dark' : 'Switch to Misty Dawn'}
          >
            {isLightTheme ? <Moon size={14} /> : <Sun size={14} />}
          </button>

          <button
            type="button"
            className={`util-btn ${lang === 'hi' ? 'is-on' : ''}`}
            onClick={onToggleLang}
            title="Toggle English / Hindi labels"
            aria-label="Toggle language"
          >
            {lang === 'en' ? 'EN' : 'HI'}
          </button>

          <span className="util-sep" aria-hidden="true" />

          <button
            type="button"
            className="util-btn"
            onClick={() => onStep(-1)}
            disabled={activeIndex === 0}
            style={{ opacity: activeIndex === 0 ? 0.38 : 1 }}
            title="Previous viewpoint"
            aria-label="Previous viewpoint"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            className="util-btn"
            onClick={() => onStep(1)}
            disabled={activeIndex === VIEWPOINTS.length - 1}
            style={{ opacity: activeIndex === VIEWPOINTS.length - 1 ? 0.38 : 1 }}
            title="Next viewpoint"
            aria-label="Next viewpoint"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </header>

      <footer className="hud-bottom">
        <div className="glass-pill telemetry-pill" aria-live="polite">
          <span className="telemetry-dot" aria-hidden="true" />
          <span className="slide-counter">
            {currentView.indexLabel} / {totalLabel}
          </span>
          <span className="telemetry-detail">
            {currentView.coords} · {currentView.telemetry} · {grainLabel}
          </span>
        </div>

        <a
          href={PROFILE.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-pill linkedin-pill"
        >
          <Linkedin size={14} />
          <span>{PROFILE.linkedinLabel}</span>
        </a>
      </footer>
    </>
  );
};
