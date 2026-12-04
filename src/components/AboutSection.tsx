import { memo, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail, Phone } from 'lucide-react';
import { ABOUT_STATS, BRAND } from '../data/portfolioData';
import { getDevicePerformanceProfile } from '../utils/performanceProfile';
import { SocialBrandIcon } from './SocialIcons';

gsap.registerPlugin(ScrollTrigger);

function AboutSectionComponent() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const marqueeWrapRef = useRef<HTMLDivElement | null>(null);
  const imageWrapRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [imgError, setImgError] = useState(false);
  const [marqueeVisible, setMarqueeVisible] = useState(false);

  // Pause CSS marquee off-screen so compositor doesn't run continuous animation while reading other sections
  useEffect(() => {
    const el = marqueeWrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMarqueeVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setMarqueeVisible(entries[0]?.isIntersecting ?? false);
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const profile = getDevicePerformanceProfile();
    if (profile.prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.about-reveal', {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 76%',
          once: true,
        },
      });

      if (imageWrapRef.current) {
        gsap.fromTo(
          imageWrapRef.current,
          { clipPath: 'inset(14% 0% 14% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.2,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: imageWrapRef.current,
              start: 'top 80%',
              once: true,
            },
          }
        );
      }

      if (profile.tier !== 'low' && imageRef.current && imageWrapRef.current) {
        gsap.fromTo(
          imageRef.current,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 6,
            scale: 1.0,
            ease: 'none',
            scrollTrigger: {
              trigger: imageWrapRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative bg-[#111111] border-t border-white/[0.07] py-16 sm:py-28 lg:py-40 px-5 sm:px-10 lg:px-16 overflow-hidden"
    >
      {/* Subtle section editorial ribbon (auto-paused when scrolled off-screen) */}
      <div ref={marqueeWrapRef} className="mb-16 overflow-hidden border-y border-white/[0.06] py-3.5">
        <div
          className="flex w-max animate-editorial-marquee gap-10 whitespace-nowrap font-mono text-[11px] tracking-[0.26em] uppercase text-[#929292]"
          style={{ animationPlayState: marqueeVisible ? 'running' : 'paused' }}
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <span key={idx} className="inline-flex items-center gap-10">
              <span>Creative Web Development</span>
              <span className="text-[#FF5A1F]">·</span>
              <span>WordPress &amp; WooCommerce</span>
              <span className="text-[#FF5A1F]">·</span>
              <span>Front-End Engineering</span>
              <span className="text-[#FF5A1F]">·</span>
              <span>Digital Experiences</span>
              <span className="text-[#FF5A1F]">·</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1260px]">
        {/* Section Kicker */}
        <div className="about-reveal flex items-center justify-between gap-4 mb-10">
          <span className="font-mono text-xs tracking-[0.22em] uppercase text-[#FF8A45]">
            02 — Personal Story
          </span>
          <span className="font-mono text-xs tracking-[0.18em] uppercase text-[#929292]">
            Based in {BRAND.location}
          </span>
        </div>

        {/* Asymmetric 2-Column Editorial Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Left Column: Narrative & Craft Statement */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <h2 className="about-reveal font-display font-extrabold tracking-[-0.035em] leading-[0.98] text-[#F5F5F5] text-[clamp(2.4rem,5.4vw,4.5rem)]">
                IT&apos;S NOT JUST
                <br />
                <span className="text-ember-gradient">ABOUT CODE.</span>
              </h2>

              <p className="about-reveal mt-6 font-display text-xl sm:text-2xl font-normal tracking-tight text-[#E5E5E5] max-w-xl">
                It&apos;s about creating something people remember.
              </p>

              <div className="about-reveal mt-10 space-y-6 text-base sm:text-lg leading-[1.78] text-[#A8A8A8] max-w-2xl">
                <p>
                  I&apos;m Hammad, a web developer who enjoys turning ideas into functional and
                  visually engaging digital experiences. I work across design implementation,
                  front-end development, WordPress, and custom website solutions.
                </p>
                <p>
                  I believe a great website should be visually compelling, easy to use, responsive,
                  and technically strong. {BRAND.shortDescription}
                </p>
              </div>
            </div>

            {/* Craft Pillars — Unboxed editorial dividers */}
            <div className="about-reveal mt-14 grid grid-cols-1 sm:grid-cols-2 gap-8 border-t border-white/[0.08] pt-8">
              <div>
                <h3 className="font-display text-sm font-semibold tracking-[0.12em] uppercase text-[#F5F5F5]">
                  Design Fidelity
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#929292]">
                  Translating creative direction into deliberate typography, clean spacing scales,
                  and fluid responsive layouts.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold tracking-[0.12em] uppercase text-[#F5F5F5]">
                  Technical Strength
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#929292]">
                  Lean front-end engineering, scalable WordPress &amp; WooCommerce architecture, and
                  dependable browser performance.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Layered Portrait with Clip Reveal & Parallax */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 aspect-[4/5] sm:aspect-auto min-h-[380px] sm:min-h-[440px] lg:min-h-[540px] border border-white/[0.08] bg-[#191919] p-3">
              {/* Subtle corner registration ticks */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 -right-2 h-6 w-6 border-t border-r border-[#FF5A1F]/70"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -left-2 h-6 w-6 border-b border-l border-[#FF5A1F]/70"
              />

              <div ref={imageWrapRef} className="relative h-full w-full overflow-hidden bg-[#0E0E0E]">
                {!imgError ? (
                  <img
                    ref={imageRef}
                    src={BRAND.aboutPortrait}
                    alt={BRAND.aboutPortraitAlt}
                    width={876}
                    height={1200}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#191919] via-[#111111] to-[#080808] p-8 text-center">
                    <span className="font-display text-5xl font-extrabold text-[#FF5A1F]">H.</span>
                    <span className="mt-3 font-mono text-xs tracking-[0.2em] uppercase text-[#929292]">
                      Creative Web Developer
                    </span>
                  </div>
                )}

                {/* Measured scrim for crisp editorial profile bar */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/95 via-black/55 to-transparent"
                />
                <div className="absolute bottom-5 left-5 right-5 flex flex-col gap-3.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-display text-lg font-bold tracking-tight text-[#F5F5F5]">
                      {BRAND.name}
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#FF8A45]">
                      {BRAND.role}
                    </span>
                  </div>

                  {/* Direct clickable social & contact icons */}
                  <div className="flex items-center justify-between gap-3 border-t border-white/[0.14] pt-3">
                    <div className="flex items-center gap-2">
                      {BRAND.contact.socials.map((social) => (
                        <a
                          key={social.id}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${BRAND.name} on ${social.label}`}
                          title={social.label}
                          className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center border border-white/[0.18] bg-[#080808]/80 text-[#E5E5E5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors"
                        >
                          <SocialBrandIcon platform={social.id} className="h-3.5 w-3.5" />
                        </a>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={BRAND.contact.emailHref}
                        aria-label={`Email ${BRAND.name} at ${BRAND.contact.email}`}
                        title={BRAND.contact.email}
                        className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center border border-white/[0.18] bg-[#080808]/80 text-[#E5E5E5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors"
                      >
                        <Mail className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={BRAND.contact.phoneHref}
                        aria-label={`Call ${BRAND.name} at ${BRAND.contact.phone}`}
                        title={BRAND.contact.phone}
                        className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center border border-white/[0.18] bg-[#080808]/80 text-[#E5E5E5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors"
                      >
                        <Phone className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Portfolio Statistics Strip */}
        <div className="about-reveal mt-16 lg:mt-24 grid grid-cols-1 md:grid-cols-3 border-t border-b border-white/[0.08] divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
          {ABOUT_STATS.map((stat, idx) => (
            <div key={stat.id} className="py-8 md:px-8 first:md:pl-0 last:md:pr-0">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-mono text-xs tabular-nums tracking-[0.18em] text-[#FF5A1F]">
                  0{idx + 1}
                </span>
              </div>
              <div className="mt-4 font-display text-4xl sm:text-5xl font-bold tabular-nums tracking-tight text-[#F5F5F5]">
                {stat.value}
              </div>
              <p className="mt-2.5 text-sm font-medium tracking-wide text-[#C4C4C4]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const AboutSection = memo(AboutSectionComponent);
export default AboutSection;
