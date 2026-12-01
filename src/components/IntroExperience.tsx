import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '../data/portfolioData';

interface IntroExperienceProps {
  onEnter: () => void;
}

export default function IntroExperience({ onEnter }: IntroExperienceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [exiting, setExiting] = useState(false);

  const triggerExit = () => {
    if (exiting) return;
    setExiting(true);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !containerRef.current) {
      onEnter();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => onEnter(),
    });

    tl.to('.intro-reveal-line', {
      yPercent: -115,
      opacity: 0,
      duration: 0.65,
      stagger: 0.06,
      ease: 'power3.in',
    })
      .to(
        '.intro-fade-out',
        {
          opacity: 0,
          y: -16,
          duration: 0.45,
          ease: 'power2.in',
        },
        '<0.08'
      )
      .to(
        containerRef.current,
        {
          opacity: 0,
          duration: 0.55,
          ease: 'power2.inOut',
        },
        '-=0.15'
      );
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return;

      gsap.from('.intro-reveal-line', {
        yPercent: 115,
        opacity: 0,
        duration: 1.0,
        stagger: 0.12,
        ease: 'power4.out',
        delay: 0.15,
      });

      gsap.from('.intro-fade-in', {
        opacity: 0,
        y: 18,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.45,
      });
    }, containerRef);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        triggerExit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      ctx.revert();
      window.removeEventListener('keydown', handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Hammad Portfolio Introduction"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080808]/60 px-6 py-8 sm:px-12 sm:py-10 lg:px-16"
    >
      {/* Subtle bottom-center warm atmospheric glow without covering the 3D center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[42vh]"
        style={{
          background:
            'radial-gradient(ellipse 60% 80% at 50% 100%, rgba(255, 90, 31, 0.16) 0%, rgba(8, 8, 8, 0) 75%)',
        }}
      />

      {/* Top row: quiet editorial status & keyboard-accessible Skip */}
      <div className="intro-fade-in intro-fade-out relative z-10 flex items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div className="flex items-center gap-3 text-xs tracking-[0.2em] uppercase text-[#F5F5F5]">
          <span className="inline-block h-1.5 w-1.5 bg-[#FF5A1F]" aria-hidden="true" />
          <span className="whitespace-nowrap">{BRAND.introStatus}</span>
          <span className="hidden sm:inline text-[#929292]" aria-hidden="true">
            ·
          </span>
          <span className="hidden sm:inline text-[#929292] whitespace-nowrap">{BRAND.location}</span>
        </div>

        <button
          type="button"
          onClick={triggerExit}
          data-cursor="ENTER"
          className="text-xs tracking-[0.2em] uppercase text-[#929292] hover:text-[#F5F5F5] transition-colors py-2 px-3 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Skip Intro
        </button>
      </div>

      {/* Main editorial centerpiece aligned so 3D sculpture remains visible */}
      <div
        ref={contentRef}
        className="relative z-10 my-auto flex flex-col items-start justify-center max-w-4xl"
      >
        <p className="intro-fade-in intro-fade-out font-mono text-xs tracking-[0.24em] uppercase text-[#FF8A45] mb-5">
          Portfolio Edition
        </p>

        <h1 className="font-display font-extrabold tracking-[-0.04em] leading-[0.94] text-[#F5F5F5] text-[clamp(3.1rem,9.5vw,7.4rem)]">
          <span className="reveal-mask block">
            <span className="intro-reveal-line block">HELLO,</span>
          </span>
          <span className="reveal-mask block">
            <span className="intro-reveal-line block">
              I&apos;M <span className="text-ember-gradient">HAMMAD.</span>
            </span>
          </span>
        </h1>

        <p className="intro-fade-in intro-fade-out mt-5 text-lg sm:text-2xl font-display font-normal tracking-tight text-[#D4D4D4]">
          Creative Web Developer.
        </p>

        <div className="intro-fade-in intro-fade-out mt-10 flex flex-col sm:flex-row sm:items-center gap-6">
          <button
            type="button"
            onClick={triggerExit}
            data-cursor="ENTER"
            className="group relative inline-flex items-center gap-4 border border-[#FF5A1F] bg-[#FF5A1F] px-8 py-4 text-xs font-semibold tracking-[0.22em] uppercase text-[#080808] transition-all duration-200 hover:bg-[#FF8A45] hover:border-[#FF8A45] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Enter Experience</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>

          <span className="text-xs tracking-[0.18em] uppercase text-[#929292]">
            Click to enter experience · Press Enter
          </span>
        </div>
      </div>

      {/* Bottom editorial metadata line */}
      <div className="intro-fade-in intro-fade-out relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5 text-xs text-[#929292]">
        <span>{BRAND.identityLine}</span>
        <span className="font-mono tabular-nums tracking-[0.14em] uppercase text-[#F5F5F5]/70">
          00 / Opening
        </span>
      </div>
    </div>
  );
}
