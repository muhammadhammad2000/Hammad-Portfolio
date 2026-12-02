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
  const exitingRef = useRef(false);
  const [progress, setProgress] = useState(0);
  const [introReady, setIntroReady] = useState(false);

  const triggerExit = () => {
    if (exitingRef.current) return;
    exitingRef.current = true;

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
      duration: 0.6,
      stagger: 0.05,
      ease: 'power3.in',
    })
      .to(
        '.intro-fade-out',
        {
          opacity: 0,
          y: -14,
          duration: 0.4,
          ease: 'power2.in',
        },
        '<0.06'
      )
      .to(
        containerRef.current,
        {
          opacity: 0,
          duration: 0.5,
          ease: 'power2.inOut',
        },
        '-=0.12'
      );
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const counter = { value: 0 };

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        setProgress(100);
        setIntroReady(true);
        return;
      }

      gsap.from('.intro-reveal-line', {
        yPercent: 115,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power4.out',
        delay: 0.1,
      });

      gsap.from('.intro-fade-in', {
        opacity: 0,
        y: 16,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.25,
      });

      // Brief, crisp introductory progress sequence (~0.95s) that reveals the Enter Portfolio CTA
      gsap.to(counter, {
        value: 100,
        duration: 0.95,
        delay: 0.15,
        ease: 'power2.inOut',
        onUpdate: () => {
          setProgress(Math.round(counter.value));
        },
        onComplete: () => {
          setProgress(100);
          setIntroReady(true);
        },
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
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080808]/65 px-5 py-6 sm:px-12 sm:py-10 lg:px-16 overscroll-none touch-none"
    >
      {/* Subtle bottom-center warm atmospheric glow without covering the 3D center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[42vh]"
        style={{
          background:
            'radial-gradient(ellipse 60% 80% at 50% 100%, rgba(255, 90, 31, 0.18) 0%, rgba(8, 8, 8, 0) 75%)',
        }}
      />

      {/* Top row: editorial status & immediate Skip option */}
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
        className="relative z-10 my-auto flex flex-col items-start justify-center max-w-4xl py-6"
      >
        <p className="intro-fade-in intro-fade-out font-mono text-xs tracking-[0.24em] uppercase text-[#FF8A45] mb-5">
          Portfolio Edition
        </p>

        <h1 className="font-display font-extrabold tracking-[-0.04em] leading-[0.94] text-[#F5F5F5] text-[clamp(2.45rem,9.2vw,7.4rem)]">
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

        {/* Subtle Intro Sequence Progress Bar + Prominent Enter Portfolio Action */}
        <div className="intro-fade-in intro-fade-out mt-9 w-full max-w-md space-y-5">
          {/* Crisp editorial progress track */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono tracking-[0.18em] uppercase">
              <span className={introReady ? 'text-[#FF8A45]' : 'text-[#929292]'}>
                {introReady ? 'Ready to Explore' : 'Preparing Portfolio'}
              </span>
              <span className="tabular-nums text-[#F5F5F5]">{progress}%</span>
            </div>
            <div className="h-[2px] w-full bg-white/[0.12] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FF5A1F] to-[#FF8A45] origin-left transition-transform duration-100"
                style={{ transform: `scaleX(${Math.max(0.02, progress / 100)})` }}
              />
            </div>
          </div>

          {/* Unmistakable Enter Portfolio CTA */}
          <div
            className={`transition-all duration-500 ${
              introReady ? 'opacity-100 translate-y-0' : 'opacity-60 translate-y-1'
            }`}
          >
            <div className="inline-block border border-[#FF5A1F]/45 p-1.5 transition-colors hover:border-[#FF5A1F]">
              <button
                type="button"
                onClick={triggerExit}
                data-cursor="ENTER"
                className="group relative inline-flex items-center gap-4 bg-[#FF5A1F] px-8 sm:px-10 py-4 text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#080808] transition-all duration-200 hover:bg-[#FF8A45] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Enter Portfolio</span>
                <span className="flex h-6 w-6 items-center justify-center bg-[#080808]/15 transition-transform duration-200 group-hover:translate-x-1">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>
            </div>

            <p className="mt-3.5 text-xs tracking-[0.14em] text-[#B3B3B3]">
              Click <span className="text-[#F5F5F5] font-medium">Enter Portfolio</span> or press{' '}
              <kbd className="font-mono text-[11px] uppercase border border-white/[0.2] bg-white/[0.05] px-1.5 py-0.5 text-[#F5F5F5]">
                Enter
              </kbd>{' '}
              to view work &amp; scroll freely.
            </p>
          </div>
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
