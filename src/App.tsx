import React, { useCallback, useEffect, useRef, useState } from 'react';
import { lakeAudio } from './audio/lakeAudio';
import { AboutSection } from './components/AboutSection';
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
  const [audioOn, setAudioOn] = useState(false);
  const [isLightTheme, setIsLightTheme] = useState(false);
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [grainLabel, setGrainLabel] = useState('120,000 GRAINS');
  const [webglActive, setWebglActive] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isLightTheme ? 'light' : 'dark');
  }, [isLightTheme]);

  // Only trigger React state update when the active viewpoint section actually changes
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

  const navigateToSection = useCallback((id: SectionId) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleStep = useCallback(
    (delta: -1 | 1) => {
      const next = Math.min(Math.max(activeIndex + delta, 0), VIEWPOINTS.length - 1);
      navigateToSection(VIEWPOINTS[next].id);
    },
    [activeIndex, navigateToSection]
  );

  const handleToggleAudio = useCallback(() => {
    const nextState = lakeAudio.toggle();
    setAudioOn(nextState);
  }, []);

  const handleTierDetected = useCallback((label: string) => {
    setGrainLabel(label);
  }, []);

  return (
    <>
      <LakeCanvas
        activeSectionIndex={activeIndex}
        isLightTheme={isLightTheme}
        onTierDetected={handleTierDetected}
        onWebglStatus={setWebglActive}
      />

      <div className="app-shell">
        <HudChrome
          activeIndex={activeIndex}
          onNavigate={navigateToSection}
          onStep={handleStep}
          audioOn={audioOn}
          onToggleAudio={handleToggleAudio}
          isLightTheme={isLightTheme}
          onToggleTheme={() => setIsLightTheme((prev) => !prev)}
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
          grainLabel={grainLabel}
        />

        <main>
          <HeroSection
            onNavigate={navigateToSection}
            lang={lang}
            webglActive={webglActive}
          />
          <AboutSection />
          <ExperienceSection />
          <ProjectsSection />
          <SkillsSection />
          <ContactSection />
        </main>
      </div>
    </>
  );
};

export default App;
