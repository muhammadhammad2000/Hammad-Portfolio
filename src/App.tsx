import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import IntroExperience from './components/IntroExperience';
import SideNav, { NAV_ITEMS } from './components/SideNav';
import CustomCursor from './components/CustomCursor';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import ServicesSection from './components/ServicesSection';
import type { ProjectItem } from './data/portfolioData';
import { getDevicePerformanceProfile } from './utils/performanceProfile';

const loadScene3D = () => import('./components/Scene3D');
const loadWorkSection = () => import('./components/WorkSection');
const loadExpertiseSection = () => import('./components/ExpertiseSection');
const loadProcessSection = () => import('./components/ProcessSection');
const loadJournalSection = () => import('./components/JournalSection');
const loadContactSection = () => import('./components/ContactSection');
const loadProjectModal = () => import('./components/ProjectModal');

const Scene3D = lazy(loadScene3D);
const WorkSection = lazy(loadWorkSection);
const ExpertiseSection = lazy(loadExpertiseSection);
const ProcessSection = lazy(loadProcessSection);
const JournalSection = lazy(loadJournalSection);
const ContactSection = lazy(loadContactSection);
const ProjectModal = lazy(loadProjectModal);

gsap.registerPlugin(ScrollTrigger);

interface SectionOffset {
  id: string;
  top: number;
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [sceneDimmed, setSceneDimmed] = useState(false);
  const [sceneActive, setSceneActive] = useState(true);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [prefilledTopic, setPrefilledTopic] = useState<string | null>(null);

  const performanceProfile = useMemo(() => getDevicePerformanceProfile(), []);

  const lenisRef = useRef<Lenis | null>(null);
  const heroScrollProgressRef = useRef(0);
  const desktopProgressRef = useRef<HTMLDivElement | null>(null);
  const mobileProgressRef = useRef<HTMLDivElement | null>(null);
  const activeSectionRef = useRef('home');
  const sceneDimmedRef = useRef(false);
  const sceneActiveRef = useRef(true);
  const sectionOffsetsRef = useRef<SectionOffset[]>([]);
  const maxScrollRef = useRef(0);

  const resetScrollToTop = useCallback(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const unlockDocumentScroll = useCallback(() => {
    document.documentElement.style.overflow = '';
    document.documentElement.style.overscrollBehavior = '';
    document.body.style.overflow = '';
    document.body.style.overscrollBehavior = '';
    document.body.style.touchAction = '';
  }, []);

  // Preload deferred section chunks during idle time after initial intro paint
  // so anchor navigation and ScrollTrigger layout are ready when entering.
  useEffect(() => {
    const preloadSections = () => {
      void loadWorkSection();
      void loadExpertiseSection();
      void loadProcessSection();
      void loadJournalSection();
      void loadContactSection();
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(preloadSections, { timeout: 1200 });
      return () => {
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timerId = window.setTimeout(preloadSections, 250);
    return () => window.clearTimeout(timerId);
  }, []);

  // Prevent browser scroll restoration from jumping beneath the intro screen on reload
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      const previous = window.history.scrollRestoration;
      window.history.scrollRestoration = 'manual';
      return () => {
        window.history.scrollRestoration = previous;
      };
    }
  }, []);

  // Strict scroll lock while Intro overlay is open; cleanly unlocked and reset to top on entry
  useEffect(() => {
    if (entered) {
      unlockDocumentScroll();
      resetScrollToTop();
      return;
    }

    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    document.body.style.touchAction = 'none';
    resetScrollToTop();

    const preventScrollEvent = (e: Event) => {
      e.preventDefault();
    };

    const preventScrollKeys = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === 'Home' ||
        e.key === 'End'
      ) {
        e.preventDefault();
      }
    };

    const enforceTopPosition = () => {
      if (window.scrollY !== 0 || document.documentElement.scrollTop !== 0) {
        resetScrollToTop();
      }
    };

    window.addEventListener('wheel', preventScrollEvent, { passive: false });
    window.addEventListener('touchmove', preventScrollEvent, { passive: false });
    window.addEventListener('keydown', preventScrollKeys, { passive: false });
    window.addEventListener('scroll', enforceTopPosition, { passive: true });

    return () => {
      window.removeEventListener('wheel', preventScrollEvent);
      window.removeEventListener('touchmove', preventScrollEvent);
      window.removeEventListener('keydown', preventScrollKeys);
      window.removeEventListener('scroll', enforceTopPosition);
      unlockDocumentScroll();
    };
  }, [entered, resetScrollToTop, unlockDocumentScroll]);

  const handleEnterPortfolio = useCallback(() => {
    unlockDocumentScroll();
    resetScrollToTop();
    heroScrollProgressRef.current = 0;

    if (desktopProgressRef.current) {
      desktopProgressRef.current.style.transform = 'scaleY(0.02)';
    }
    if (mobileProgressRef.current) {
      mobileProgressRef.current.style.transform = 'scaleX(0.02)';
    }

    activeSectionRef.current = 'home';
    sceneDimmedRef.current = false;
    sceneActiveRef.current = true;
    setActiveSection('home');
    setSceneDimmed(false);
    setSceneActive(true);
    setEntered(true);

    window.requestAnimationFrame(() => {
      resetScrollToTop();
    });
  }, [resetScrollToTop, unlockDocumentScroll]);

  // Synchronize Lenis smooth scrolling cleanly with GSAP ScrollTrigger on high/balanced devices.
  // On low-tier CPUs/integrated GPUs (e.g. Intel N100 + Intel UHD), native compositor scroll
  // avoids JS wheel-hijacking stutter while preserving every GSAP ScrollTrigger animation.
  useEffect(() => {
    if (!entered) return;

    resetScrollToTop();

    if (!performanceProfile.useSmoothWheelLenis || performanceProfile.prefersReducedMotion) {
      const refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 220);
      return () => {
        window.clearTimeout(refreshTimer);
      };
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;
    lenis.scrollTo(0, { immediate: true });

    lenis.on('scroll', ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger once DOM layout and lazy chunks stabilize
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 240);

    return () => {
      window.clearTimeout(refreshTimer);
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [entered, performanceProfile, resetScrollToTop]);

  // Pause Lenis scroll when a modal is open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (selectedProject) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [selectedProject]);

  // Zero-re-render, rAF-coalesced scroll tracker with cached section offsets.
  // Updates SideNav hairline directly via GPU transforms and pauses Scene3D
  // once opaque sections fully cover the viewport.
  useEffect(() => {
    let scrollRafId = 0;

    const measureSectionOffsets = () => {
      const scrollY = window.scrollY;
      maxScrollRef.current = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );

      const offsets: SectionOffset[] = [];
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el) {
          offsets.push({
            id: item.id,
            top: el.getBoundingClientRect().top + scrollY,
          });
        }
      }
      sectionOffsetsRef.current = offsets;
    };

    const runScrollUpdate = () => {
      scrollRafId = 0;
      const scrollY = window.scrollY;
      const vh = window.innerHeight || 1;
      const maxScroll = maxScrollRef.current;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      const barScale = Math.max(0.02, progress);

      if (desktopProgressRef.current) {
        desktopProgressRef.current.style.transform = `scaleY(${barScale})`;
      }
      if (mobileProgressRef.current) {
        mobileProgressRef.current.style.transform = `scaleX(${barScale})`;
      }

      // Feed hero scroll fraction (0..1 across first 1.2 viewports) to 3D sculpture
      heroScrollProgressRef.current = Math.min(1, Math.max(0, scrollY / (vh * 1.2)));

      // Dim and pause WebGL completely once scrolled past Hero into opaque sections
      const nextDimmed = entered && scrollY > vh * 0.72;
      if (nextDimmed !== sceneDimmedRef.current) {
        sceneDimmedRef.current = nextDimmed;
        setSceneDimmed(nextDimmed);
      }

      const nextActive = !entered || scrollY <= vh * 1.15;
      if (nextActive !== sceneActiveRef.current) {
        sceneActiveRef.current = nextActive;
        setSceneActive(nextActive);
      }

      // Compare scrollY against cached section tops (zero DOM layout reads per scroll frame)
      const threshold = scrollY + vh * 0.35;
      let currentId = 'home';
      const offsets = sectionOffsetsRef.current;
      for (let i = 0; i < offsets.length; i += 1) {
        if (offsets[i].top <= threshold) {
          currentId = offsets[i].id;
        }
      }

      if (currentId !== activeSectionRef.current) {
        activeSectionRef.current = currentId;
        setActiveSection(currentId);
      }
    };

    const onScroll = () => {
      if (scrollRafId === 0) {
        scrollRafId = window.requestAnimationFrame(runScrollUpdate);
      }
    };

    const onLayoutChange = () => {
      measureSectionOffsets();
      runScrollUpdate();
    };

    measureSectionOffsets();
    runScrollUpdate();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onLayoutChange, { passive: true });
    ScrollTrigger.addEventListener('refresh', onLayoutChange);

    // Re-measure when deferred sections finish mounting and change document height
    let bodyResizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      let measureTimer = 0;
      bodyResizeObserver = new ResizeObserver(() => {
        window.clearTimeout(measureTimer);
        measureTimer = window.setTimeout(() => {
          measureSectionOffsets();
          runScrollUpdate();
        }, 120);
      });
      bodyResizeObserver.observe(document.body);
    }

    return () => {
      if (scrollRafId) {
        window.cancelAnimationFrame(scrollRafId);
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onLayoutChange);
      ScrollTrigger.removeEventListener('refresh', onLayoutChange);
      bodyResizeObserver?.disconnect();
    };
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

  const handleCloseProject = useCallback(() => {
    setSelectedProject(null);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#080808] text-[#F5F5F5]">
      <CustomCursor />

      {/* Persistent Interactive 3D Backdrop behind Intro & Hero (auto-paused below Hero) */}
      <div
        className={`fixed inset-0 z-0 transition-opacity duration-700 ${
          sceneDimmed ? 'opacity-15' : 'opacity-100'
        }`}
      >
        <Suspense fallback={<div className="h-full w-full bg-[#080808]" aria-hidden="true" />}>
          <Scene3D
            mode={entered ? 'hero' : 'intro'}
            active={sceneActive && !selectedProject}
            scrollProgressRef={heroScrollProgressRef}
          />
        </Suspense>
      </div>

      {/* Opening Full-Screen Cinematic Entrance */}
      {!entered && <IntroExperience onEnter={handleEnterPortfolio} />}

      {/* Fixed Vertical Left Side Navigation & Mobile Header */}
      <SideNav
        activeSection={activeSection}
        desktopProgressRef={desktopProgressRef}
        mobileProgressRef={mobileProgressRef}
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
        <Suspense fallback={<div id="work" className="min-h-screen bg-[#0C0C0C]" />}>
          <WorkSection onSelectProject={setSelectedProject} />
        </Suspense>
        <Suspense fallback={<div id="expertise" className="min-h-[60vh] bg-[#111111]" />}>
          <ExpertiseSection />
        </Suspense>
        <Suspense fallback={<div id="process" className="min-h-[60vh] bg-[#080808]" />}>
          <ProcessSection />
        </Suspense>
        <Suspense fallback={<div id="journal" className="min-h-[60vh] bg-[#111111]" />}>
          <JournalSection />
        </Suspense>
        <Suspense fallback={<div id="contact" className="min-h-[70vh] bg-[#080808]" />}>
          <ContactSection prefilledTopic={prefilledTopic} onBackToTop={handleBackToTop} />
        </Suspense>
      </main>

      {/* Project Detail Lightbox Modal (loaded on demand when a project is opened) */}
      {selectedProject && (
        <Suspense fallback={null}>
          <ProjectModal
            project={selectedProject}
            onClose={handleCloseProject}
            onInquireProject={handleInquireTopic}
          />
        </Suspense>
      )}
    </div>
  );
}

