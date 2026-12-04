import { memo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS_STEPS } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

function ProcessSectionComponent() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressLineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (progressLineRef.current) {
        gsap.fromTo(
          progressLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.process-timeline',
              start: 'top 65%',
              end: 'bottom 70%',
              scrub: 0.6,
            },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>('.process-step-item').forEach((stepEl) => {
        gsap.from(stepEl, {
          y: 36,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: stepEl,
            start: 'top 80%',
            once: true,
          },
        });
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="relative bg-[#080808] border-t border-white/[0.07] py-16 sm:py-28 lg:py-40 px-5 sm:px-10 lg:px-16"
    >
      <div className="mx-auto max-w-[1260px]">
        {/* Section Heading */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-20 lg:mb-24">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#FF8A45] mb-5">
              06 — Creative Process
            </p>
            <h2 className="font-display font-extrabold tracking-[-0.035em] leading-[0.95] text-[#F5F5F5] text-[clamp(2.4rem,5.5vw,4.6rem)]">
              FROM IDEA
              <br />
              <span className="text-ember-gradient">TO EXPERIENCE.</span>
            </h2>
          </div>

          <div className="lg:col-span-4">
            <p className="text-sm sm:text-base leading-relaxed text-[#929292]">
              A transparent, four-stage workflow engineered to keep creative intent aligned with
              reliable technical delivery.
            </p>
          </div>
        </div>

        {/* Scroll-Driven Timeline Spine */}
        <div className="process-timeline relative pl-8 sm:pl-14 lg:pl-20">
          {/* Background vertical rail */}
          <div
            aria-hidden="true"
            className="absolute left-2 sm:left-4 lg:left-6 top-2 bottom-2 w-[1px] bg-white/[0.1]"
          />
          {/* Animated ember progress fill */}
          <div
            ref={progressLineRef}
            aria-hidden="true"
            className="absolute left-2 sm:left-4 lg:left-6 top-2 bottom-2 w-[2px] -ml-[0.5px] bg-gradient-to-b from-[#FF5A1F] to-[#FF8A45] origin-top"
          />

          <div className="space-y-14 lg:space-y-20">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.number}
                className="process-step-item relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 border-b border-white/[0.08] pb-12 lg:pb-16 last:border-b-0 last:pb-0"
              >
                {/* Node anchor on spine */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[29px] sm:-left-[45px] lg:-left-[61px] top-2.5 h-3 w-3 border border-[#FF5A1F] bg-[#080808]"
                />

                {/* Step Number & Title */}
                <div className="lg:col-span-5">
                  <span className="font-mono text-xs tabular-nums tracking-[0.22em] uppercase text-[#FF5A1F]">
                    Step {step.number}
                  </span>
                  <h3 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-base font-medium text-[#D4D4D4]">{step.tagline}</p>
                </div>

                {/* Narrative & Outputs */}
                <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                  <p className="text-sm sm:text-base leading-[1.8] text-[#9E9E9E]">
                    {step.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-mono tracking-[0.1em] text-[#C8C8C8]">
                    {step.outputs.map((output, idx) => (
                      <span key={output} className="inline-flex items-center gap-3">
                        {idx > 0 && (
                          <span className="text-[#FF5A1F]" aria-hidden="true">
                            ·
                          </span>
                        )}
                        <span>{output}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const ProcessSection = memo(ProcessSectionComponent);
export default ProcessSection;
