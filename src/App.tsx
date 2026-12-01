import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Scene3D from './components/Scene3D';
import IntroExperience from './components/IntroExperience';
import SideNav, { NAV_ITEMS } from './components/SideNav';
import CustomCursor from './components/CustomCursor';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import ServicesSection from './components/ServicesSection';
import WorkSection from './components/WorkSection';
import ExpertiseSection from './components/ExpertiseSection';
import ProcessSection from './components/ProcessSection';
import JournalSection from './components/JournalSection';
import ContactSection from './components/ContactSection';
import ProjectModal from './components/ProjectModal';
import type { ProjectItem } from './data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [entered, setEntered] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [prefilledTopic, setPrefilledTopic] = useState<string | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const heroScrollProgressRef = useRef(0);

  // Lock page scroll only while Intro overlay is open (user can click Enter or press Enter/Esc)
  useEffect(() => {
    if (!entered) {
      document.body.style.overflow = 'hidden';
      window.scrollTo(0, 0);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [entered]);

  // Synchronize Lenis smooth scrolling cleanly with GSAP ScrollTrigger
  useEffect(() => {
    if (!entered) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger once DOM layout stabilizes
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 180);

    return () => {
      window.clearTimeout(refreshTimer);
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [entered]);

  // Pause Lenis scroll when a modal is open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (selectedProject) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [selectedProject]);

  // Track active navigation section & global scroll progress
  useEffect(() => {
    const updateScrollTracking = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? scrollY / docHeight : 0;
      setScrollProgress(progress);

      // Feed hero scroll fraction (0..1 across first 1.2 viewports) to 3D sculpture
      heroScrollProgressRef.current = Math.min(1, Math.max(0, scrollY / (window.innerHeight * 1.2)));

      const offset = window.innerHeight * 0.35;
      let currentId = 'home';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offset) {
            currentId = item.id;
          }
        }
      }
      setActiveSection(currentId);
    };

    window.addEventListener('scroll', updateScrollTracking, { passive: true });
    updateScrollTracking();
    return () => window.removeEventListener('scroll', updateScrollTracking);
  }, [entered]);

  const handleNavigate = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.15 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleBackToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleInquireTopic = useCallback(
    (topic: string) => {
      setPrefilledTopic(topic);
      handleNavigate('contact');
    },
    [handleNavigate]
  );

  return (
    <div className="relative min-h-screen bg-[#080808] text-[#F5F5F5]">
      <CustomCursor />

      {/* Persistent Interactive 3D Backdrop behind Intro & Hero */}
      <div
        className={`fixed inset-0 z-0 transition-opacity duration-700 ${
          scrollProgress > 0.24 && entered ? 'opacity-15' : 'opacity-100'
        }`}
      >
        <Scene3D mode={entered ? 'hero' : 'intro'} scrollProgressRef={heroScrollProgressRef} />
      </div>

      {/* Opening Full-Screen Cinematic Entrance */}
      {!entered && <IntroExperience onEnter={() => setEntered(true)} />}

      {/* Fixed Vertical Left Side Navigation & Mobile Header */}
      <SideNav
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        onNavigate={handleNavigate}
        visible={entered}
      />

      {/* Main Scrollable Storytelling Experience */}
      <main
        className={`relative z-10 md:pl-20 lg:pl-24 transition-opacity duration-500 ${
          entered ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <HeroSection entered={entered} onNavigate={handleNavigate} />
        <AboutSection />
        <ServicesSection onInquireService={handleInquireTopic} />
        <WorkSection onSelectProject={setSelectedProject} />
        <ExpertiseSection />
        <ProcessSection />
        <JournalSection />
        <ContactSection prefilledTopic={prefilledTopic} onBackToTop={handleBackToTop} />
      </main>

      {/* Project Detail Lightbox Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onInquireProject={handleInquireTopic}
      />
    </div>
  );
}
