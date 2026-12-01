import { useEffect, useMemo, useRef, useState } from 'react';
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

function ProjectCard({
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
        wide ? 'w-[82vw] sm:w-[72vw] lg:w-[640px] xl:w-[700px] shrink-0' : 'w-full'
      }`}
    >
      {/* Image Showcase with Smooth Reveal & Hover Scale */}
      <button
        type="button"
        onClick={() => onSelect(project)}
        data-cursor="VIEW"
        aria-label={`View details for ${project.title}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-[#181818] text-left cursor-pointer"
      >
        {!imgError ? (
          <img
            src={project.image}
            alt={project.imageAlt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          />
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

        {/* Measured bottom scrim for subtle index overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
        />
        <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs font-mono tracking-[0.18em] uppercase">
          <span className="text-[#FF8A45] tabular-nums">{project.index}</span>
          <span className="text-[#E5E5E5]">{project.category}</span>
        </div>
      </button>

      {/* Editorial Metadata & CTA */}
      <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
        <div>
          <p className="text-xs font-mono tracking-[0.16em] uppercase text-[#929292]">
            {project.categoryLabel}
          </p>

          <h3 className="mt-3 font-display text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#F5F5F5] group-hover:text-[#FF8A45] transition-colors">
            {project.title}
          </h3>

          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A3A3A3]">
            {project.shortDescription}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
          {/* Unboxed technologies list — zero pill clutter */}
          <p className="text-xs font-mono tracking-[0.06em] text-[#8A8A8A]">
            {project.technologies.join(' · ')}
          </p>

          <button
            type="button"
            onClick={() => onSelect(project)}
            data-cursor="VIEW"
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-[#F5F5F5] group-hover:text-[#FF5A1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View Project</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function WorkSection({ onSelectProject }: WorkSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinContainerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [galleryProgress, setGalleryProgress] = useState(0);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === activeCategory);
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
          scrub: 0.85,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setGalleryProgress(self.progress);
          },
        },
      });

      return () => {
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

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative bg-[#0B0B0B] border-t border-white/[0.07]"
    >
      {/* Pinned Horizontal Container (Desktop 'All') or Standard Container */}
      <div
        ref={pinContainerRef}
        className="min-h-screen flex flex-col justify-center py-20 lg:py-16 px-6 sm:px-10 lg:px-16 overflow-hidden"
      >
        <div className="mx-auto w-full max-w-[1260px]">
          {/* Header & Interactive Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10 lg:mb-12">
            <div>
              <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#FF8A45] mb-4">
                04 — Project Showcase
              </p>
              <h2 className="font-display font-extrabold tracking-[-0.035em] leading-[0.94] text-[#F5F5F5] text-[clamp(2.5rem,5.8vw,4.8rem)]">
                SELECTED <span className="text-ember-gradient">WORK.</span>
              </h2>
            </div>

            {/* Functional Filter Bar */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-1.5 border border-white/[0.08] bg-[#111111] p-1"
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
                    className={`px-3.5 py-2 text-xs font-medium tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

        {/* Gallery Track */}
        {activeCategory === 'All' ? (
          <>
            <div className="w-full overflow-visible">
              <div
                ref={trackRef}
                className="flex flex-col lg:flex-row gap-8 lg:gap-10 will-change-transform lg:pl-[max(0px,calc((100%-1260px)/2))]"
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

            {/* Desktop Horizontal Gallery Progress & Controls */}
            <div className="mx-auto w-full max-w-[1260px] mt-10 hidden lg:flex items-center justify-between gap-6">
              <div className="flex items-center gap-4 flex-1 max-w-md">
                <span className="font-mono text-xs tabular-nums text-[#FF8A45]">01</span>
                <div className="h-[2px] flex-1 bg-white/[0.1] overflow-hidden">
                  <div
                    className="h-full bg-[#FF5A1F] origin-left transition-transform duration-100"
                    style={{ transform: `scaleX(${Math.max(0.08, galleryProgress)})` }}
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
          <div className="mx-auto w-full max-w-[1260px] grid grid-cols-1 md:grid-cols-2 gap-8">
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
