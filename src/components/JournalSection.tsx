import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { JOURNAL_ENTRIES, type JournalEntry } from '../data/portfolioData';

function JournalSectionComponent() {
  const [activeArticle, setActiveArticle] = useState<JournalEntry | null>(null);
  const [mobileSlideIndex, setMobileSlideIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeArticle) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeArticle]);

  // Track active journal card while swiping horizontally on mobile (< 768px)
  useEffect(() => {
    const trackEl = carouselRef.current;
    if (!trackEl) return;

    const handleScroll = () => {
      if (window.innerWidth >= 768) return;
      const cards = trackEl.children;
      if (!cards.length) return;
      const center = trackEl.scrollLeft + trackEl.clientWidth / 2;
      let closest = 0;
      let minDist = Number.POSITIVE_INFINITY;

      for (let i = 0; i < cards.length; i += 1) {
        const card = cards[i] as HTMLElement;
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(center - cardCenter);
        if (dist < minDist) {
          minDist = dist;
          closest = i;
        }
      }
      setMobileSlideIndex(closest);
    };

    trackEl.addEventListener('scroll', handleScroll, { passive: true });
    return () => trackEl.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToMobileNote = useCallback((index: number) => {
    const trackEl = carouselRef.current;
    if (!trackEl) return;
    const clamped = Math.max(0, Math.min(JOURNAL_ENTRIES.length - 1, index));
    const card = trackEl.children[clamped] as HTMLElement | undefined;
    if (!card) return;
    const left = card.offsetLeft - (trackEl.clientWidth - card.offsetWidth) / 2;
    trackEl.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    setMobileSlideIndex(clamped);
  }, []);

  return (
    <section
      id="journal"
      className="relative bg-[#111111] border-t border-white/[0.07] py-16 sm:py-28 lg:py-40 px-5 sm:px-10 lg:px-16"
    >
      <div className="mx-auto max-w-[1260px]">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-16">
          <div>
            <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#FF8A45] mb-4">
              07 — Personal Journal
            </p>
            <h2 className="font-display font-extrabold tracking-[-0.035em] leading-[0.96] text-[#F5F5F5] text-[clamp(2.2rem,5vw,4.3rem)]">
              THOUGHTS &amp;
              <br />
              <span className="text-ember-gradient">EXPERIMENTS.</span>
            </h2>
          </div>

          <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#929292]">
            Notes on front-end craft, WordPress architecture, creative direction, and interactive
            browser experiments.
          </p>
        </div>

        {/* Mobile-Only Horizontal Swipe Carousel (< md) + Preserved 2-Column Editorial Broadsheet Grid (md+) */}
        <div
          ref={carouselRef}
          className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-4 pb-2 md:pb-0 md:gap-0 md:grid md:grid-cols-2 md:overflow-visible md:border-t md:border-l md:border-white/[0.08]"
        >
          {JOURNAL_ENTRIES.map((entry) => (
            <article
              key={entry.id}
              className="group w-[84vw] sm:w-[72vw] shrink-0 snap-center border border-white/[0.08] md:w-auto md:shrink md:snap-align-none md:border-t-0 md:border-l-0 md:border-r md:border-b bg-[#111111] hover:bg-[#161616] transition-colors duration-200"
            >
              <button
                type="button"
                onClick={() => setActiveArticle(entry)}
                data-cursor="READ"
                className="flex h-full w-full flex-col justify-between p-6 sm:p-10 text-left cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs font-mono tracking-[0.16em] uppercase text-[#929292]">
                    <span className="text-[#FF8A45]">{entry.topic}</span>
                    <span className="tabular-nums shrink-0">{entry.readTime}</span>
                  </div>

                  <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold leading-snug tracking-tight text-[#F5F5F5] group-hover:text-[#FF8A45] transition-colors">
                    {entry.title}
                  </h3>

                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#9A9A9A]">
                    {entry.excerpt}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-white/[0.07] pt-5">
                  <span className="font-mono text-xs tabular-nums text-[#737373]">
                    Note {entry.index}
                  </span>
                  <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#F5F5F5] group-hover:text-[#FF5A1F] transition-colors">
                    <span>Read Note</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>

        {/* Mobile-Only Carousel Controls (hidden on tablet/desktop md+) */}
        <div className="mt-6 flex md:hidden items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs tabular-nums text-[#FF8A45]">
              0{mobileSlideIndex + 1}
            </span>
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Journal slides">
              {JOURNAL_ENTRIES.map((entry, idx) => (
                <button
                  key={entry.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === mobileSlideIndex}
                  aria-label={`View note ${idx + 1}: ${entry.title}`}
                  onClick={() => scrollToMobileNote(idx)}
                  className={`h-1.5 transition-all duration-200 cursor-pointer ${
                    idx === mobileSlideIndex
                      ? 'w-7 bg-[#FF5A1F]'
                      : 'w-2.5 bg-white/20 hover:bg-white/40'
                  }`}
                />
              ))}
            </div>
            <span className="font-mono text-xs tabular-nums text-[#929292]">
              0{JOURNAL_ENTRIES.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToMobileNote(mobileSlideIndex - 1)}
              disabled={mobileSlideIndex === 0}
              aria-label="Previous note"
              className="flex h-11 w-11 items-center justify-center border border-white/[0.14] text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] disabled:opacity-35 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToMobileNote(mobileSlideIndex + 1)}
              disabled={mobileSlideIndex === JOURNAL_ENTRIES.length - 1}
              aria-label="Next note"
              className="flex h-11 w-11 items-center justify-center border border-white/[0.14] text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] disabled:opacity-35 transition-colors cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="journal-modal-title"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/88 p-4 sm:p-6"
          onClick={() => setActiveArticle(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto border border-white/[0.12] bg-[#0D0D0D] p-6 sm:p-10"
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div className="flex items-center gap-3 text-xs font-mono tracking-[0.16em] uppercase text-[#929292]">
                <span className="text-[#FF5A1F]">{activeArticle.topic}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.readTime}</span>
              </div>

              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="flex h-10 w-10 items-center justify-center border border-white/[0.14] text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3
              id="journal-modal-title"
              className="mt-7 font-display text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-[#F5F5F5]"
            >
              {activeArticle.title}
            </h3>

            <div className="mt-6 space-y-5 text-base leading-[1.85] text-[#C4C4C4]">
              {activeArticle.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 border border-white/[0.08] bg-[#141414] p-5">
              <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#FF8A45]">
                Key Takeaway
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#E5E5E5]">
                {activeArticle.keyTakeaway}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

const JournalSection = memo(JournalSectionComponent);
export default JournalSection;
