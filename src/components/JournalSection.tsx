import { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { JOURNAL_ENTRIES, type JournalEntry } from '../data/portfolioData';

export default function JournalSection() {
  const [activeArticle, setActiveArticle] = useState<JournalEntry | null>(null);

  useEffect(() => {
    if (!activeArticle) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeArticle]);

  return (
    <section
      id="journal"
      className="relative bg-[#111111] border-t border-white/[0.07] py-24 sm:py-32 lg:py-40 px-6 sm:px-10 lg:px-16"
    >
      <div className="mx-auto max-w-[1260px]">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-16">
          <div>
            <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#FF8A45] mb-4">
              07 — Personal Journal
            </p>
            <h2 className="font-display font-extrabold tracking-[-0.035em] leading-[0.96] text-[#F5F5F5] text-[clamp(2.3rem,5vw,4.3rem)]">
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

        {/* Minimal Editorial Broadsheet Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-white/[0.08]">
          {JOURNAL_ENTRIES.map((entry) => (
            <article
              key={entry.id}
              className="group border-r border-b border-white/[0.08] bg-[#111111] hover:bg-[#161616] transition-colors duration-200"
            >
              <button
                type="button"
                onClick={() => setActiveArticle(entry)}
                data-cursor="READ"
                className="flex h-full w-full flex-col justify-between p-7 sm:p-10 text-left cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs font-mono tracking-[0.16em] uppercase text-[#929292]">
                    <span className="text-[#FF8A45]">{entry.topic}</span>
                    <span className="tabular-nums">{entry.readTime}</span>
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
