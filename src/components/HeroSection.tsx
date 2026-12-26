import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  FileText,
  Maximize2,
} from 'lucide-react';
import { BEACON_NODES, PROFILE, RESUMES, SectionId } from '../data/portfolioData';
import { HeroCarouselArtwork } from './HeroCarouselArtwork';

interface HeroSectionProps {
  onNavigate: (id: SectionId, track?: 'ai' | 'network', projectId?: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [copied, setCopied] = useState<'email' | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const resumeMenuRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const total = BEACON_NODES.length;
  const activeSlide = BEACON_NODES[slideIdx];
  const prevIdx = (slideIdx - 1 + total) % total;
  const nextIdx = (slideIdx + 1) % total;

  useEffect(() => {
    if (!resumeOpen) return;
    const onDown = (e: MouseEvent) => {
      if (resumeMenuRef.current && !resumeMenuRef.current.contains(e.target as Node)) {
        setResumeOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setResumeOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [resumeOpen]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied('email');
      setTimeout(() => setCopied(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const openActiveSlide = () => {
    onNavigate(activeSlide.targetSection, activeSlide.experienceTrack, activeSlide.projectId);
  };

  const onCarouselKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSlideIdx(prevIdx);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSlideIdx(nextIdx);
    }
  };

  return (
    <section id="home" className="hero-band" aria-label="Hero">
      {/* Left Column: Bold Editorial Display */}
      <div className="hero-left interactive-surface">
        <div className="hero-kicker">
          <span className="hero-slashes" aria-hidden="true">///</span>
          <span>AI, FULL-STACK &amp; NETWORK ENGINEER</span>
        </div>

        <h1 className="hero-display-name">
          <span className="name-line-top">TUSHAR</span>
          <span className="name-line-bottom">SURYAWANSHI</span>
        </h1>

        <p className="hero-subtitle">
          Building on-premises LLM document pipelines, full-stack applications, and resilient campus networks.
        </p>

        <div className="hero-actions">
          <button
            type="button"
            className="hero-primary-btn"
            onClick={() => onNavigate('projects')}
          >
            <span>Explore Work</span>
            <ArrowDownRight size={15} />
          </button>

          <div className="hero-inline-links">
            <div className="resume-anchor" ref={resumeMenuRef}>
              <button
                type="button"
                onClick={() => setResumeOpen((v) => !v)}
                aria-expanded={resumeOpen}
                aria-haspopup="menu"
              >
                <span>Résumé</span>
                <ArrowRight size={13} />
              </button>

              {resumeOpen && (
                <div className="resume-popover" role="menu" aria-label="Select Resume Track">
                  {RESUMES.map((item) => (
                    <a
                      key={item.id}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="resume-item"
                      role="menuitem"
                      onClick={() => setResumeOpen(false)}
                    >
                      <FileText size={13} />
                      <span>{item.label}</span>
                      <ArrowUpRight size={12} />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => void copyEmail()}
              title={`Copy ${PROFILE.email}`}
            >
              <span>{copied === 'email' ? 'Copied' : 'Email'}</span>
              {copied === 'email' ? <Check size={13} /> : <ArrowUpRight size={13} />}
            </button>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>LinkedIn</span>
              <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>

      {/* Right Column: 3D Perspective Project Showcase Carousel */}
      <div
        className="hero-carousel-wrap interactive-surface"
        aria-label="Featured Systems Showcase"
        onKeyDown={onCarouselKeyDown}
      >
        <div
          className="carousel-stage"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
            if (dx > 40) setSlideIdx(prevIdx);
            else if (dx < -40) setSlideIdx(nextIdx);
            touchStartX.current = null;
          }}
        >
          {/* Left Flank Card */}
          <button
            type="button"
            className="carousel-card is-left"
            onClick={() => setSlideIdx(prevIdx)}
            aria-label={`Previous: ${BEACON_NODES[prevIdx].title}`}
          >
            <HeroCarouselArtwork nodeId={BEACON_NODES[prevIdx].id} />
          </button>

          {/* Active Center Card */}
          <div
            className="carousel-card is-center"
            onClick={openActiveSlide}
            role="button"
            tabIndex={0}
            aria-label={`Open ${activeSlide.title}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openActiveSlide();
              }
            }}
          >
            <HeroCarouselArtwork nodeId={activeSlide.id} />
            <span className="carousel-expand-badge" aria-hidden="true">
              <Maximize2 size={13} />
            </span>
          </div>

          {/* Right Flank Card */}
          <button
            type="button"
            className="carousel-card is-right"
            onClick={() => setSlideIdx(nextIdx)}
            aria-label={`Next: ${BEACON_NODES[nextIdx].title}`}
          >
            <HeroCarouselArtwork nodeId={BEACON_NODES[nextIdx].id} />
          </button>
        </div>

        {/* Carousel Controls Bar */}
        <div className="carousel-controls">
          <button
            type="button"
            className="carousel-arrow-btn"
            onClick={() => setSlideIdx(prevIdx)}
            aria-label="Previous featured project"
          >
            <ArrowLeft size={16} />
          </button>

          <button
            type="button"
            className="carousel-caption-btn"
            onClick={openActiveSlide}
          >
            <span className="carousel-count">
              {activeSlide.index} / 0{total}
            </span>
            <span className="carousel-title">{activeSlide.title}</span>
            <ArrowDownRight size={14} />
          </button>

          <button
            type="button"
            className="carousel-arrow-btn"
            onClick={() => setSlideIdx(nextIdx)}
            aria-label="Next featured project"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
};
