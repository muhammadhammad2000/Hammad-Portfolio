import { memo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { BRAND } from '../data/portfolioData';

interface HeroSectionProps {
  entered: boolean;
  onNavigate: (sectionId: string) => void;
}

function HeroSectionComponent({ entered, onNavigate }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!entered || !sectionRef.current) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-line',
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.11,
          ease: 'power4.out',
          delay: 0.08,
        }
      );

      gsap.fromTo(
        '.hero-fade',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.09,
          ease: 'power3.out',
          delay: 0.35,
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [entered]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-screen flex flex-col justify-between pt-20 md:pt-12 pb-8 px-5 sm:px-10 lg:px-16 overflow-hidden"
    >
      {/* Top Hero Editorial Bar */}
      <div className="hero-fade relative z-10 flex flex-wrap items-center justify-between gap-y-2 gap-x-4 border-b border-white/[0.08] pb-5">
        <div className="flex items-center gap-3 text-xs tracking-[0.2em] uppercase text-[#F5F5F5]">
          <span className="font-display font-bold tracking-[0.16em]">HAMMAD</span>
          <span className="text-[#929292]" aria-hidden="true">
            /
          </span>
          <span className="text-[#929292]">Web Developer</span>
        </div>

        <div className="flex items-center gap-4 text-xs tracking-[0.18em] uppercase text-[#929292]">
          <span className="text-[#F5F5F5]">{BRAND.location}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-2 text-[#F5F5F5]">
            <span className="h-1.5 w-1.5 bg-[#FF5A1F]" aria-hidden="true" />
            <span>{BRAND.availability}</span>
          </span>
        </div>
      </div>

      {/* Main Hero Foreground Content (positioned left so 3D centerpiece breathes on right) */}
      <div className="relative z-10 my-auto py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
        <div className="lg:col-span-8">
          <p className="hero-fade font-mono text-xs tracking-[0.22em] uppercase text-[#FF8A45] mb-6">
            01 — Creative Web Development
          </p>

          <h1 className="font-display font-extrabold tracking-[-0.04em] leading-[0.92] text-[#F5F5F5] text-[clamp(2.25rem,8.2vw,6.8rem)]">
            <span className="reveal-mask block">
              <span className="hero-line block">DESIGNING</span>
            </span>
            <span className="reveal-mask block">
              <span className="hero-line block">DIGITAL</span>
            </span>
            <span className="reveal-mask block">
              <span className="hero-line block text-ember-gradient">EXPERIENCES.</span>
            </span>
          </h1>

          <p className="hero-fade mt-8 max-w-xl text-base sm:text-lg leading-[1.7] text-[#C8C8C8]">
            {BRAND.heroSupporting}
          </p>

          <div className="hero-fade mt-9 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('work')}
              data-cursor="WORK"
              className="group inline-flex items-center gap-3 bg-[#FF5A1F] px-7 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase text-[#080808] transition-colors duration-200 hover:bg-[#FF8A45] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View Selected Work</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('contact')}
              data-cursor="TALK"
              className="group inline-flex items-center gap-2 border-b border-white/25 pb-1.5 text-xs font-medium tracking-[0.2em] uppercase text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start a Project</span>
            </button>
          </div>
        </div>

        {/* Floating architectural spec column anchored bottom-right without obscuring 3D centerpiece */}
        <div className="hero-fade lg:col-span-4 lg:justify-self-end flex flex-col gap-5 border-t lg:border-t-0 lg:border-l border-white/[0.09] pt-6 lg:pt-0 lg:pl-7 max-w-sm">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#929292]">
              Disciplines
            </p>
            <p className="text-sm leading-relaxed text-[#E2E2E2]">
              Front-End Engineering · WordPress &amp; Elementor · WooCommerce · Interactive Motion
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#929292]">
              Philosophy
            </p>
            <p className="text-sm leading-relaxed text-[#A3A3A3]">
              {BRAND.heroIntroduction}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Cue + Editorial Ribbon */}
      <div className="hero-fade relative z-10 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
        <button
          type="button"
          onClick={() => onNavigate('about')}
          data-cursor="SCROLL"
          className="group inline-flex items-center gap-3 text-xs tracking-[0.2em] uppercase text-[#929292] hover:text-[#F5F5F5] transition-colors cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center border border-white/[0.15] group-hover:border-[#FF5A1F] group-hover:text-[#FF5A1F] transition-colors">
            <ArrowDown className="h-3.5 w-3.5" />
          </span>
          <span>Scroll to Explore</span>
        </button>

        <span className="hidden sm:inline font-mono text-[11px] tracking-[0.18em] uppercase text-[#929292]">
          Crafted for Speed &amp; Impact
        </span>
      </div>
    </section>
  );
}

const HeroSection = memo(HeroSectionComponent);
export default HeroSection;
