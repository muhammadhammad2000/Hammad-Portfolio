import { memo, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { SERVICES, type ServiceItem } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface ServicesSectionProps {
  onInquireService: (serviceTitle: string) => void;
}

const ServiceBlueprint = memo(function ServiceBlueprint({ service }: { service: ServiceItem }) {
  return (
    <div className="relative h-full min-h-[280px] sm:min-h-[340px] flex flex-col justify-between border border-white/[0.08] bg-[#111111] p-6 sm:p-8 overflow-hidden">
      {/* Subtle warm radial corner light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-25"
        style={{
          background: 'radial-gradient(circle, #FF5A1F 0%, rgba(255,90,31,0) 70%)',
        }}
      />

      <div className="relative z-10 flex items-center justify-between border-b border-white/[0.08] pb-4">
        <span className="font-mono text-xs tabular-nums tracking-[0.22em] uppercase text-[#FF8A45]">
          Discipline {service.number}
        </span>
        <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#929292]">
          Active Focus
        </span>
      </div>

      {/* Bespoke minimalist geometric SVG blueprint per service */}
      <div className="relative z-10 my-8 flex items-center justify-center">
        <svg viewBox="0 0 280 170" className="w-full max-w-[280px] h-auto" aria-hidden="true">
          {/* Shared subtle guide frame */}
          <rect
            x="16"
            y="14"
            width="248"
            height="142"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />

          {service.diagramType === 'architecture' && (
            <>
              <rect x="34" y="30" width="212" height="24" fill="none" stroke="#FF5A1F" strokeWidth="1.2" />
              <rect x="34" y="64" width="132" height="76" fill="none" stroke="rgba(245,245,245,0.35)" strokeWidth="1" />
              <rect x="176" y="64" width="70" height="34" fill="none" stroke="rgba(255,90,31,0.55)" strokeWidth="1" />
              <rect x="176" y="106" width="70" height="34" fill="none" stroke="rgba(245,245,245,0.22)" strokeWidth="1" />
              <line x1="48" y1="84" x2="146" y2="84" stroke="rgba(245,245,245,0.28)" strokeWidth="1" />
              <line x1="48" y1="100" x2="122" y2="100" stroke="rgba(245,245,245,0.18)" strokeWidth="1" />
            </>
          )}

          {service.diagramType === 'wordpress' && (
            <>
              <circle cx="140" cy="85" r="46" fill="none" stroke="#FF5A1F" strokeWidth="1.3" />
              <circle cx="140" cy="85" r="24" fill="none" stroke="rgba(245,245,245,0.35)" strokeWidth="1" />
              <line x1="44" y1="85" x2="94" y2="85" stroke="rgba(245,245,245,0.25)" strokeWidth="1" />
              <line x1="186" y1="85" x2="236" y2="85" stroke="rgba(245,245,245,0.25)" strokeWidth="1" />
              <rect x="32" y="75" width="12" height="20" fill="#FF5A1F" fillOpacity="0.7" />
              <rect x="236" y="75" width="12" height="20" fill="none" stroke="#F5F5F5" strokeWidth="1" />
            </>
          )}

          {service.diagramType === 'frontend' && (
            <>
              <path
                d="M 38 122 C 88 122, 96 42, 142 42 C 188 42, 194 118, 242 64"
                fill="none"
                stroke="#FF5A1F"
                strokeWidth="1.6"
              />
              <circle cx="142" cy="42" r="5" fill="#FF5A1F" />
              <circle cx="38" cy="122" r="4" fill="#F5F5F5" />
              <circle cx="242" cy="64" r="4" fill="#F5F5F5" />
              <line x1="38" y1="138" x2="242" y2="138" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            </>
          )}

          {service.diagramType === 'ecommerce' && (
            <>
              <rect x="36" y="34" width="60" height="82" fill="none" stroke="rgba(245,245,245,0.3)" strokeWidth="1" />
              <rect x="110" y="34" width="60" height="82" fill="none" stroke="#FF5A1F" strokeWidth="1.4" />
              <rect x="184" y="34" width="60" height="82" fill="none" stroke="rgba(245,245,245,0.3)" strokeWidth="1" />
              <line x1="110" y1="130" x2="170" y2="130" stroke="#FF5A1F" strokeWidth="2" />
              <circle cx="140" cy="70" r="14" fill="none" stroke="#FF8A45" strokeWidth="1.2" />
            </>
          )}

          {service.diagramType === 'ui' && (
            <>
              <rect x="40" y="30" width="110" height="110" fill="none" stroke="rgba(245,245,245,0.3)" strokeWidth="1" />
              <rect x="130" y="48" width="110" height="92" fill="#191919" stroke="#FF5A1F" strokeWidth="1.3" />
              <line x1="56" y1="54" x2="112" y2="54" stroke="rgba(245,245,245,0.28)" strokeWidth="1" />
              <line x1="146" y1="74" x2="220" y2="74" stroke="#FF8A45" strokeWidth="1.2" />
              <line x1="146" y1="92" x2="202" y2="92" stroke="rgba(245,245,245,0.25)" strokeWidth="1" />
            </>
          )}

          {service.diagramType === 'optimization' && (
            <>
              <path
                d="M 52 126 A 88 88 0 0 1 228 126"
                fill="none"
                stroke="rgba(245,245,245,0.18)"
                strokeWidth="3"
              />
              <path
                d="M 52 126 A 88 88 0 0 1 214 78"
                fill="none"
                stroke="#FF5A1F"
                strokeWidth="3"
              />
              <line x1="140" y1="126" x2="204" y2="82" stroke="#F5F5F5" strokeWidth="1.5" />
              <circle cx="140" cy="126" r="5" fill="#FF5A1F" />
            </>
          )}
        </svg>
      </div>

      <div className="relative z-10 space-y-5">
        <p className="text-sm leading-relaxed text-[#D4D4D4]">{service.focusArea}</p>

        <ul className="space-y-2.5 border-t border-white/[0.08] pt-5">
          {service.capabilities.map((cap) => (
            <li key={cap} className="flex items-start gap-3 text-xs leading-relaxed text-[#A3A3A3]">
              <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#FF5A1F]" aria-hidden="true" />
              <span>{cap}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
});

function ServicesSectionComponent({ onInquireService }: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.service-row', {
        y: 30,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 74%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const activeService = SERVICES[activeIndex];

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative bg-[#080808] border-t border-white/[0.07] py-16 sm:py-28 lg:py-40 px-5 sm:px-10 lg:px-16"
    >
      <div className="mx-auto max-w-[1260px]">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-16 lg:mb-20">
          <div>
            <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#FF8A45] mb-5">
              03 — What I Create
            </p>
            <h2 className="font-display font-extrabold tracking-[-0.035em] leading-[0.96] text-[#F5F5F5] text-[clamp(2.4rem,5.4vw,4.5rem)]">
              CRAFTED FOR
              <br />
              <span className="text-ember-gradient">PERFORMANCE &amp; IMPACT.</span>
            </h2>
          </div>

          <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#929292]">
            From bespoke front-end architecture to custom WordPress and WooCommerce builds, every
            discipline is approached as an integrated digital craft.
          </p>
        </div>

        {/* Interactive Split Layout: Oversized Editorial Index + Sticky Synchronized Blueprint */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="md:col-span-7 lg:col-span-8 border-t border-white/[0.09]">
            {SERVICES.map((service, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={service.number}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`service-row group border-b border-white/[0.09] transition-colors duration-200 ${
                    isActive ? 'bg-[#111111]/90' : 'hover:bg-[#111111]/45'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-expanded={isActive}
                    data-cursor="EXPLORE"
                    className="w-full text-left py-7 sm:py-8 px-3 sm:px-5 flex flex-col gap-4 cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-4 sm:gap-7">
                        <span
                          className={`font-mono text-xs sm:text-sm tabular-nums tracking-[0.18em] transition-colors ${
                            isActive ? 'text-[#FF5A1F]' : 'text-[#737373] group-hover:text-[#FF8A45]'
                          }`}
                        >
                          {service.number}
                        </span>
                        <h3
                          className={`font-display text-2xl sm:text-3xl lg:text-[2.1rem] font-bold tracking-tight transition-colors ${
                            isActive ? 'text-[#F5F5F5]' : 'text-[#C8C8C8] group-hover:text-[#F5F5F5]'
                          }`}
                        >
                          {service.title}
                        </h3>
                      </div>

                      <span
                        className={`shrink-0 transition-transform duration-200 ${
                          isActive
                            ? 'text-[#FF5A1F] translate-x-0.5 -translate-y-0.5'
                            : 'text-[#666666] group-hover:text-[#F5F5F5]'
                        }`}
                      >
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>

                    <p className="pl-0 sm:pl-12 max-w-2xl text-sm sm:text-base leading-relaxed text-[#9A9A9A]">
                      {service.summary}
                    </p>

                    {/* Expanded inline detail on active row */}
                    {isActive && (
                      <div className="pl-0 sm:pl-12 pt-3 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#C8C8C8]">
                          {service.capabilities.map((cap, capIdx) => (
                            <span key={cap} className="inline-flex items-center gap-3">
                              {capIdx > 0 && (
                                <span className="text-[#FF5A1F]/70" aria-hidden="true">
                                  ·
                                </span>
                              )}
                              <span>{cap}</span>
                            </span>
                          ))}
                        </div>

                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            onInquireService(service.title);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              onInquireService(service.title);
                            }
                          }}
                          className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#FF5A1F] hover:text-[#FF8A45] border-b border-[#FF5A1F]/50 pb-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Discuss this service
                        </span>
                      </div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Sticky Synchronized Visual Blueprint (Sticky on Tablet/Desktop, Static on Mobile) */}
          <div className="md:col-span-5 lg:col-span-4 md:sticky md:top-24 self-start">
            <ServiceBlueprint service={activeService} />
          </div>
        </div>
      </div>
    </section>
  );
}

const ServicesSection = memo(ServicesSectionComponent);
export default ServicesSection;
