import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

const CATEGORIES = ['All', 'Web Development', 'E-Commerce', 'WordPress', 'Interactive'] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

interface WorkSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

const ProjectCard = memo(function ProjectCard({
  project,
  onSelect,
  wide = false,
}: {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
  wide?: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <article
      className={`group flex flex-col justify-between border border-white/[0.08] bg-[#111111] transition-colors duration-300 hover:border-[#FF5A1F]/45 ${
        wide
          ? 'w-[86vw] sm:w-[74vw] lg:w-[560px] xl:w-[620px] shrink-0 snap-center lg:snap-align-none'
          : 'w-full'
      }`}
    >
      {/* Full-Frame Project Preview Stage — 16:9 with zero cropping */}
      <button
        type="button"
        onClick={() => onSelect(project)}
        data-cursor="VIEW"
        aria-label={`View details for ${project.title}`}
        className="relative block aspect-video w-full overflow-hidden bg-[#0B0B0B] p-2 sm:p-3 text-left cursor-pointer border-b border-white/[0.06]"
      >
        {!imgError ? (
          <picture className="block h-full w-full">
            {project.imageWebp && <source srcSet={project.imageWebp} type="image/webp" />}
            <img
              src={project.image}
              alt={project.imageAlt}
              width={1376}
              height={768}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-contain object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
          </picture>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#191919] to-[#080808] p-8 text-center">
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#FF5A1F]">
              Project {project.index}
            </span>
            <span className="mt-2 font-display text-2xl font-bold text-[#F5F5F5]">
              {project.title}
            </span>
          </div>
        )}

        {/* Measured bottom scrim for subtle index overlay without covering preview content */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0B0B0B]/90 via-[#0B0B0B]/35 to-transparent"
        />
        <div className="absolute bottom-3 left-4 right-4 sm:bottom-3.5 sm:left-5 sm:right-5 flex items-center justify-between text-xs font-mono tracking-[0.18em] uppercase">
          <span className="text-[#FF8A45] tabular-nums">{project.index}</span>
          <span className="text-[#E5E5E5]">{project.category}</span>
        </div>
      </button>

      {/* Editorial Metadata & CTA */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-7">
        <div>
          <p className="text-xs font-mono tracking-[0.16em] uppercase text-[#929292]">
            {project.categoryLabel}
          </p>

          <h3 className="mt-2.5 font-display text-xl sm:text-2xl lg:text-[1.65rem] font-bold tracking-tight text-[#F5F5F5] group-hover:text-[#FF8A45] transition-colors">
            {project.title}
          </h3>

          <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#A3A3A3]">
            {project.shortDescription}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-4">
          {/* Unboxed technologies list — zero pill clutter */}
          <p className="text-xs font-mono tracking-[0.06em] text-[#8A8A8A]">
            {project.technologies.join(' · ')}
          </p>

          <button
            type="button"
            onClick={() => onSelect(project)}
            data-cursor="VIEW"
            className="inline-flex items-center gap-2 py-1 text-xs font-semibold tracking-[0.2em] uppercase text-[#F5F5F5] group-hover:text-[#FF5A1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View Project</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
});

function WorkSectionComponent({ onSelectProject }: WorkSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinContainerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const galleryProgressBarRef = useRef<HTMLDivElement | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [mobileSlideIndex, setMobileSlideIndex] = useState(0);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  // Reset mobile slide index when switching categories
  useEffect(() => {
    setMobileSlideIndex(0);
    if (trackRef.current && window.innerWidth < 1024) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [activeCategory]);

  // Sync mobile horizontal carousel index while swiping (< 1024px)
  useEffect(() => {
    if (activeCategory !== 'All') return;
    const trackEl = trackRef.current;
    if (!trackEl) return;

    const handleCarouselScroll = () => {
      if (window.innerWidth >= 1024) return;
      const cards = trackEl.children;
      if (!cards.length) return;
      const containerCenter = trackEl.scrollLeft + trackEl.clientWidth / 2;
      let closestIdx = 0;
      let smallestDistance = Number.POSITIVE_INFINITY;

      for (let i = 0; i < cards.length; i += 1) {
        const card = cards[i] as HTMLElement;
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const distance = Math.abs(containerCenter - cardCenter);
        if (distance < smallestDistance) {
          smallestDistance = distance;
          closestIdx = i;
        }
      }
      setMobileSlideIndex(closestIdx);
    };

    trackEl.addEventListener('scroll', handleCarouselScroll, { passive: true });
    return () => trackEl.removeEventListener('scroll', handleCarouselScroll);
  }, [activeCategory]);

  // Pinned GSAP Horizontal Gallery strictly on desktop when viewing "All"
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || activeCategory !== 'All') {
      ScrollTrigger.refresh();
      return;
    }

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const pinEl = pinContainerRef.current;
      const trackEl = trackRef.current;
      if (!pinEl || !trackEl) return;

      const getScrollAmount = () => {
        const overflow = trackEl.scrollWidth - pinEl.clientWidth;
        return Math.max(0, overflow + 64);
      };

      const tween = gsap.to(trackEl, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top',
          end: () => `+=${Math.max(600, getScrollAmount() * 1.1)}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            trackEl.style.willChange = self.isActive ? 'transform' : 'auto';
          },
          onUpdate: (self) => {
            if (galleryProgressBarRef.current) {
              galleryProgressBarRef.current.style.transform = `scaleX(${Math.max(0.08, self.progress)})`;
            }
          },
        },
      });

      return () => {
        trackEl.style.willChange = 'auto';
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, [activeCategory]);

  const handleManualScrollGallery = (direction: 'prev' | 'next') => {
    const step = window.innerHeight * 0.7;
    window.scrollBy({
      top: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const scrollToMobileSlide = useCallback((index: number) => {
    const trackEl = trackRef.current;
    if (!trackEl) return;
    const clamped = Math.max(0, Math.min(filteredProjects.length - 1, index));
    const targetCard = trackEl.children[clamped] as HTMLElement | undefined;
    if (!targetCard) return;

    const targetLeft = targetCard.offsetLeft - (trackEl.clientWidth - targetCard.offsetWidth) / 2;
    trackEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    setMobileSlideIndex(clamped);
  }, [filteredProjects.length]);

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative bg-[#0B0B0B] border-t border-white/[0.07]"
    >
      {/* Pinned Horizontal Container (Desktop 'All') or Standard Container */}
      <div
        ref={pinContainerRef}
        className="lg:min-h-screen flex flex-col justify-center py-16 sm:py-20 lg:py-12 px-5 sm:px-10 lg:px-16 overflow-hidden"
      >
        <div className="mx-auto w-full max-w-[1260px]">
          {/* Header & Interactive Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8 mb-8 lg:mb-10">
            <div>
              <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#FF8A45] mb-3.5">
                04 — Project Showcase
              </p>
              <h2 className="font-display font-extrabold tracking-[-0.035em] leading-[0.94] text-[#F5F5F5] text-[clamp(2.25rem,5.8vw,4.8rem)]">
                SELECTED <span className="text-ember-gradient">WORK.</span>
              </h2>
            </div>

            {/* Functional Filter Bar (horizontally scrollable on narrow phones, wrapping on sm+) */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 border border-white/[0.08] bg-[#111111] p-1 overflow-x-auto no-scrollbar max-w-full"
            >
              {CATEGORIES.map((cat) => {
                const isSelected = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-2.5 sm:py-2 text-xs font-medium tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#FF5A1F] text-[#080808] font-semibold'
                        : 'text-[#A3A3A3] hover:text-[#F5F5F5]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Gallery Track: Mobile/Tablet Horizontal Swipe Carousel (< lg) + Desktop Pinned Scroll Gallery (lg+) */}
        {activeCategory === 'All' ? (
          <>
            <div className="w-full lg:overflow-visible">
              <div
                ref={trackRef}
                className="flex flex-row overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none no-scrollbar gap-4 sm:gap-6 lg:gap-10 pb-2 lg:pb-0 lg:pl-[max(0px,calc((100%-1260px)/2))]"
              >
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onSelect={onSelectProject}
                    wide
                  />
                ))}
              </div>
            </div>

            {/* Mobile & Tablet Carousel Controls & Indicators (hidden on Desktop) */}
            <div className="mx-auto w-full max-w-[1260px] mt-6 flex lg:hidden items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-[#FF8A45]">
                  0{mobileSlideIndex + 1}
                </span>
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Project slides">
                  {filteredProjects.map((proj, idx) => (
                    <button
                      key={proj.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === mobileSlideIndex}
                      aria-label={`View slide ${idx + 1}: ${proj.title}`}
                      onClick={() => scrollToMobileSlide(idx)}
                      className={`h-1.5 transition-all duration-200 cursor-pointer ${
                        idx === mobileSlideIndex
                          ? 'w-7 bg-[#FF5A1F]'
                          : 'w-2.5 bg-white/20 hover:bg-white/40'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs tabular-nums text-[#929292]">
                  0{filteredProjects.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollToMobileSlide(mobileSlideIndex - 1)}
                  disabled={mobileSlideIndex === 0}
                  aria-label="Previous project"
                  className="flex h-11 w-11 items-center justify-center border border-white/[0.14] text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] disabled:opacity-35 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToMobileSlide(mobileSlideIndex + 1)}
                  disabled={mobileSlideIndex === filteredProjects.length - 1}
                  aria-label="Next project"
                  className="flex h-11 w-11 items-center justify-center border border-white/[0.14] text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] disabled:opacity-35 transition-colors cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Desktop Horizontal Gallery Progress & Controls */}
            <div className="mx-auto w-full max-w-[1260px] mt-8 hidden lg:flex items-center justify-between gap-6">
              <div className="flex items-center gap-4 flex-1 max-w-md">
                <span className="font-mono text-xs tabular-nums text-[#FF8A45]">01</span>
                <div className="h-[2px] flex-1 bg-white/[0.1] overflow-hidden">
                  <div
                    ref={galleryProgressBarRef}
                    className="h-full bg-[#FF5A1F] origin-left"
                    style={{ transform: 'scaleX(0.08)' }}
                  />
                </div>
                <span className="font-mono text-xs tabular-nums text-[#929292]">
                  0{PROJECTS.length}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#929292] mr-2">
                  Scroll to advance gallery
                </span>
                <button
                  type="button"
                  onClick={() => handleManualScrollGallery('prev')}
                  aria-label="Scroll to previous project"
                  className="flex h-10 w-10 items-center justify-center border border-white/[0.14] text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleManualScrollGallery('next')}
                  aria-label="Scroll to next project"
                  className="flex h-10 w-10 items-center justify-center border border-white/[0.14] text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Filtered Responsive Grid View */
          <div className="mx-auto w-full max-w-[1260px] grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={onSelectProject}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const WorkSection = memo(WorkSectionComponent);
export default WorkSection;
