import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '../data/portfolioData';

interface IntroExperienceProps {
  onEnter: () => void;
}

export default function IntroExperience({ onEnter }: IntroExperienceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const enterButtonRef = useRef<HTMLButtonElement | null>(null);
  const exitingRef = useRef(false);
  const completedRef = useRef(false);
  const failsafeTimerRef = useRef<number | null>(null);

  const completeEntry = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
    onEnter();
  }, [onEnter]);

  const triggerExit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !containerRef.current) {
      completeEntry();
      return;
    }

    // Hard failsafe guarantees the overlay can never remain stuck if animations stall
    failsafeTimerRef.current = window.setTimeout(() => {
      completeEntry();
    }, 950);

    try {
      const tl = gsap.timeline({
        onComplete: () => completeEntry(),
      });

      tl.to('.intro-reveal-line', {
        yPercent: -115,
        opacity: 0,
        duration: 0.45,
        stagger: 0.05,
        ease: 'power3.in',
      })
        .to(
          '.intro-fade-out',
          {
            opacity: 0,
            y: -12,
            duration: 0.35,
            ease: 'power2.in',
          },
          '<0.05'
        )
        .to(
          containerRef.current,
          {
            opacity: 0,
            duration: 0.42,
            ease: 'power2.inOut',
          },
          '-=0.1'
        );
    } catch {
      completeEntry();
    }
  }, [completeEntry]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ctx: gsap.Context | null = null;

    if (!prefersReducedMotion && containerRef.current) {
      try {
        ctx = gsap.context(() => {
          gsap.fromTo(
            '.intro-reveal-line',
            { yPercent: 108, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.09,
              ease: 'power4.out',
              delay: 0.06,
              clearProps: 'transform,opacity',
            }
          );

          gsap.fromTo(
            '.intro-fade-in',
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              stagger: 0.07,
              ease: 'power3.out',
              delay: 0.16,
              clearProps: 'transform,opacity',
            }
          );
        }, containerRef);
      } catch {
        // Fallback safely leaves elements visible at their natural CSS state
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        triggerExit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      ctx?.revert();
      window.removeEventListener('keydown', handleKeyDown);
      if (failsafeTimerRef.current !== null) {
        window.clearTimeout(failsafeTimerRef.current);
      }
    };
  }, [triggerExit]);

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Hammad Portfolio Introduction"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080808]/80 backdrop-blur-[2px] px-5 py-6 sm:px-10 sm:py-8 lg:px-16 overscroll-none touch-none"
    >
      {/* Subtle atmospheric ember glow centered behind the focal composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 58% 48% at 50% 52%, rgba(255, 90, 31, 0.14) 0%, rgba(8, 8, 8, 0.35) 58%, rgba(8, 8, 8, 0.78) 100%)',
        }}
      />

      {/* Architectural hairline frame accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 sm:inset-x-10 lg:inset-x-16 top-1/2 -translate-y-1/2 hidden md:flex items-center justify-between opacity-30"
      >
        <span className="h-[1px] w-10 bg-white/30" />
        <span className="h-[1px] w-10 bg-white/30" />
      </div>

      {/* Top editorial bar: live availability & accessible Skip Intro */}
      <div className="intro-fade-in intro-fade-out relative z-10 flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4 sm:pb-5">
        <div className="flex items-center gap-3 text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#F5F5F5]">
          <span className="inline-block h-1.5 w-1.5 bg-[#FF5A1F]" aria-hidden="true" />
          <span className="whitespace-nowrap">{BRAND.introStatus}</span>
          <span className="hidden sm:inline text-[#929292]" aria-hidden="true">
            ·
          </span>
          <span className="hidden sm:inline text-[#929292] whitespace-nowrap">
            {BRAND.location}
          </span>
        </div>

        <button
          type="button"
          onClick={triggerExit}
          data-cursor="ENTER"
          className="inline-flex min-h-[44px] items-center px-3 text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#A3A3A3] hover:text-[#F5F5F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Skip Intro
        </button>
      </div>

      {/* Centered Cinematic Entry Centerpiece */}
      <div className="relative z-10 my-auto mx-auto flex w-full max-w-3xl flex-col items-center justify-center text-center py-6">
        <div className="intro-fade-in intro-fade-out flex flex-col items-center">
          <span
            aria-hidden="true"
            className="mb-4 block h-8 w-[1px] bg-gradient-to-b from-transparent via-[#FF5A1F]/70 to-[#FF5A1F]"
          />
          <p className="font-mono text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#FF8A45]">
            Portfolio Edition
          </p>
        </div>

        <h1 className="mt-5 font-display font-extrabold tracking-[-0.04em] leading-[0.94] text-[#F5F5F5] text-[clamp(2.55rem,8.8vw,6.8rem)]">
          <span className="reveal-mask block">
            <span className="intro-reveal-line block">HELLO, I&apos;M</span>
          </span>
          <span className="reveal-mask block">
            <span className="intro-reveal-line block text-ember-gradient">HAMMAD.</span>
          </span>
        </h1>

        <p className="intro-fade-in intro-fade-out mt-5 max-w-xl text-base sm:text-xl font-display font-normal tracking-tight text-[#D4D4D4]">
          Creative Web Developer · WordPress &amp; Front-End Specialist
        </p>

        {/* Subtle centered hairline separator */}
        <div
          aria-hidden="true"
          className="intro-fade-in intro-fade-out my-7 sm:my-8 h-[1px] w-20 bg-white/[0.16]"
        />

        {/* Prominent Centered Enter Portfolio CTA */}
        <div className="intro-fade-in intro-fade-out flex flex-col items-center">
          <div className="inline-block border border-[#FF5A1F]/45 p-1.5 transition-colors duration-300 hover:border-[#FF5A1F]">
            <button
              ref={enterButtonRef}
              type="button"
              onClick={triggerExit}
              data-cursor="ENTER"
              className="group relative inline-flex min-h-[52px] items-center justify-center gap-4 bg-[#FF5A1F] px-8 sm:px-12 py-4 text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-[#080808] transition-all duration-200 hover:bg-[#FF8A45] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Enter Portfolio</span>
              <span className="flex h-6 w-6 items-center justify-center bg-[#080808]/15 transition-transform duration-200 group-hover:translate-x-1">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          </div>

          <p className="mt-4 text-xs tracking-[0.14em] text-[#A3A3A3]">
            Click to explore or press{' '}
            <kbd className="font-mono text-[11px] uppercase border border-white/[0.2] bg-white/[0.06] px-1.5 py-0.5 text-[#F5F5F5]">
              Enter
            </kbd>
          </p>
        </div>
      </div>

      {/* Bottom editorial metadata line */}
      <div className="intro-fade-in intro-fade-out relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4 sm:pt-5 text-[11px] sm:text-xs text-[#929292]">
        <span className="truncate max-w-full sm:max-w-[75%]">{BRAND.identityLine}</span>
        <span className="font-mono tabular-nums tracking-[0.16em] uppercase text-[#F5F5F5]/70 shrink-0">
          00 / Opening
        </span>
      </div>
    </div>
  );
}
