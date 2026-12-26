import React, { useState } from 'react';
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Check, Maximize2 } from 'lucide-react';
import { BEACON_NODES, PROFILE, SectionId } from '../data/portfolioData';
import { HeroCarouselArtwork } from './HeroCarouselArtwork';

interface HeroSectionProps {
  onNavigate: (id: SectionId, track?: 'ai' | 'network') => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);

  const total = BEACON_NODES.length;
  const activeSlide = BEACON_NODES[slideIdx];
  const prevIdx = (slideIdx - 1 + total) % total;
  const nextIdx = (slideIdx + 1) % total;

  const copyValue = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(field);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      // Ignore clipboard failure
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
            <button
              type="button"
              onClick={() => void copyValue(PROFILE.email, 'email')}
              title={`Copy ${PROFILE.email}`}
            >
              <span>{copied === 'email' ? 'Email Copied' : 'Email'}</span>
              {copied === 'email' ? <Check size={13} /> : <ArrowRight size={13} />}
            </button>

            <button
              type="button"
              onClick={() => void copyValue(PROFILE.phone, 'phone')}
              title={`Copy ${PROFILE.phone}`}
            >
              <span>{copied === 'phone' ? 'Phone Copied' : 'Phone'}</span>
              {copied === 'phone' ? <Check size={13} /> : <ArrowUpRight size={13} />}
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
      <div className="hero-carousel-wrap interactive-surface" aria-label="Featured Systems Showcase">
        <div className="carousel-stage">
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
            onClick={() => onNavigate(activeSlide.targetSection, activeSlide.experienceTrack)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onNavigate(activeSlide.targetSection, activeSlide.experienceTrack);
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
            onClick={() => onNavigate(activeSlide.targetSection, activeSlide.experienceTrack)}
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
