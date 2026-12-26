import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { ExperienceSection } from './components/ExperienceSection';
import { HeroSection } from './components/HeroSection';
import { HudChrome } from './components/HudChrome';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { SectionId, VIEWPOINTS } from './data/portfolioData';
import { LakeCanvas } from './scene/LakeCanvas';

export const App: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const [experienceTrack, setExperienceTrack] = useState<'ai' | 'network'>('ai');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [grainLabel, setGrainLabel] = useState('120,000 GRAINS');

  useEffect(() => {
    let rafQueued = false;
    const evaluateSection = () => {
      rafQueued = false;
      const mid = window.scrollY + Math.max(window.innerHeight, 1) * 0.42;
      let currentIdx = 0;
      for (let i = 0; i < VIEWPOINTS.length; i++) {
        const el = document.getElementById(VIEWPOINTS[i].id);
        if (el && el.offsetTop <= mid) {
          currentIdx = i;
        }
      }
      if (currentIdx !== activeIndexRef.current) {
        activeIndexRef.current = currentIdx;
        setActiveIndex(currentIdx);
      }
    };

    const onScroll = () => {
      if (!rafQueued) {
        rafQueued = true;
        requestAnimationFrame(evaluateSection);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    evaluateSection();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navigateToSection = useCallback(
    (id: SectionId, track?: 'ai' | 'network', projectId?: string) => {
      if (track) {
        setExperienceTrack(track);
      }
      if (projectId) {
        setSelectedProjectId(projectId);
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    []
  );

  const handleTierDetected = useCallback((label: string) => {
    setGrainLabel(label);
  }, []);

  return (
    <>
      <LakeCanvas
        activeSectionIndex={activeIndex}
        onTierDetected={handleTierDetected}
      />

      <div className="app-shell">
        <HudChrome
          activeIndex={activeIndex}
          onNavigate={navigateToSection}
          grainLabel={grainLabel}
        />

        <main>
          <HeroSection onNavigate={navigateToSection} />
          <ExperienceSection
            track={experienceTrack}
            onChangeTrack={setExperienceTrack}
          />
          <ProjectsSection
            selectedProjectId={selectedProjectId}
            onSelectProjectId={setSelectedProjectId}
          />
          <SkillsSection />
          <ContactSection />
        </main>
      </div>
    </>
  );
};

export default App;
