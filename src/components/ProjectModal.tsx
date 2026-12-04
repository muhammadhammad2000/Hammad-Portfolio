import { memo, useEffect, useState } from 'react';
import { X, ArrowUpRight, Check } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onInquireProject: (projectTitle: string) => void;
}

function ProjectModalComponent({
  project,
  onClose,
  onInquireProject,
}: ProjectModalProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/88 p-4 sm:p-6 lg:p-10"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto border border-white/[0.12] bg-[#0D0D0D]"
      >
        {/* Top Sticky Modal Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-white/[0.08] bg-[#0D0D0D] px-6 py-4 sm:px-8">
          <div className="flex items-center gap-3 text-xs font-mono tracking-[0.18em] uppercase text-[#929292]">
            <span className="text-[#FF5A1F] tabular-nums">{project.index}</span>
            <span aria-hidden="true">/</span>
            <span className="truncate">{project.categoryLabel}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-10 w-10 items-center justify-center border border-white/[0.14] text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* High-Resolution Showcase Frame — uncropped 16:9 display */}
        <div className="relative aspect-video max-h-[56vh] w-full overflow-hidden bg-[#0B0B0B] p-2 sm:p-4 border-b border-white/[0.08]">
          {!imgError ? (
            <picture className="block h-full w-full">
              {project.imageWebp && <source srcSet={project.imageWebp} type="image/webp" />}
              <img
                src={project.image}
                alt={project.imageAlt}
                width={1376}
                height={768}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-contain object-center"
              />
            </picture>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[#141414] p-8 text-center">
              <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#FF5A1F]">
                Showcase {project.index}
              </span>
              <span className="mt-2 font-display text-2xl font-bold text-[#F5F5F5]">
                {project.title}
              </span>
            </div>
          )}
        </div>

        {/* Case Study Breakdown */}
        <div className="p-6 sm:p-8 lg:p-10 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h2
                id="project-modal-title"
                className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]"
              >
                {project.title}
              </h2>
              <p className="mt-3 text-sm font-mono tracking-[0.14em] uppercase text-[#FF8A45]">
                {project.technologies.join(' · ')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onInquireProject(project.title);
              }}
              className="inline-flex items-center gap-2.5 bg-[#FF5A1F] px-6 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase text-[#080808] hover:bg-[#FF8A45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Request a Similar Build</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-white/[0.08] pt-8">
            <div className="lg:col-span-7 space-y-5">
              <h3 className="font-mono text-xs tracking-[0.2em] uppercase text-[#929292]">
                Project Overview
              </h3>
              <p className="text-base leading-[1.8] text-[#D4D4D4]">{project.fullDescription}</p>

              <div className="pt-2">
                <h4 className="font-mono text-xs tracking-[0.2em] uppercase text-[#929292] mb-2.5">
                  Engineering Approach
                </h4>
                <p className="text-sm leading-relaxed text-[#A3A3A3]">{project.architectureNotes}</p>
              </div>
            </div>

            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-6 lg:pt-0 lg:pl-8 space-y-5">
              <h3 className="font-mono text-xs tracking-[0.2em] uppercase text-[#929292]">
                Key Deliverables
              </h3>
              <ul className="space-y-3">
                {project.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-[#D4D4D4]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5A1F]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <p className="pt-4 text-xs text-[#737373] border-t border-white/[0.06]">
                Showcase artwork and links are configurable in <code className="font-mono text-[#A3A3A3]">src/data/portfolioData.ts</code>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const ProjectModal = memo(ProjectModalComponent);
export default ProjectModal;
