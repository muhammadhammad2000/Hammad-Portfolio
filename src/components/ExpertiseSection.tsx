import { memo, useMemo, useState } from 'react';
import { SKILL_NODES, type SkillNode } from '../data/portfolioData';

const GROUPS = ['All', 'Core Front-End', 'WordPress Ecosystem', 'Motion & Workflow'] as const;
type GroupFilter = (typeof GROUPS)[number];

function ExpertiseSectionComponent() {
  const [selectedId, setSelectedId] = useState<string>('javascript');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('All');

  const activeId = hoveredId ?? selectedId;

  const activeNode: SkillNode = useMemo(() => {
    return SKILL_NODES.find((n) => n.id === activeId) ?? SKILL_NODES[0];
  }, [activeId]);

  // Unique undirected edges between nodes
  const edges = useMemo(() => {
    const seen = new Set<string>();
    const list: { from: SkillNode; to: SkillNode; key: string }[] = [];
    const byId = new Map(SKILL_NODES.map((n) => [n.id, n]));

    SKILL_NODES.forEach((node) => {
      node.connections.forEach((targetId) => {
        const target = byId.get(targetId);
        if (!target) return;
        const pairKey = [node.id, target.id].sort().join('--');
        if (!seen.has(pairKey)) {
          seen.add(pairKey);
          list.push({ from: node, to: target, key: pairKey });
        }
      });
    });

    return list;
  }, []);

  const isConnectedToActive = (nodeId: string) => {
    if (nodeId === activeNode.id) return true;
    return activeNode.connections.includes(nodeId);
  };

  return (
    <section
      id="expertise"
      className="relative bg-[#111111] border-t border-white/[0.07] py-16 sm:py-28 lg:py-40 px-5 sm:px-10 lg:px-16 overflow-hidden"
    >
      <div className="mx-auto max-w-[1260px]">
        {/* Header & Interactive Group Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 lg:mb-16">
          <div>
            <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#FF8A45] mb-4">
              05 — Development Expertise
            </p>
            <h2 className="font-display font-extrabold tracking-[-0.035em] leading-[0.96] text-[#F5F5F5] text-[clamp(2.3rem,5vw,4.3rem)]">
              TECHNICAL
              <br />
              <span className="text-ember-gradient">CONSTELLATION.</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Highlight technology group"
            className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 border border-white/[0.08] bg-[#0B0B0B] p-1 overflow-x-auto no-scrollbar max-w-full"
          >
            {GROUPS.map((grp) => {
              const selected = groupFilter === grp;
              return (
                <button
                  key={grp}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setGroupFilter(grp);
                    if (grp !== 'All') {
                      const match = SKILL_NODES.find((s) => s.group === grp);
                      if (match) setSelectedId(match.id);
                    }
                  }}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-[#FF5A1F] text-[#080808] font-semibold'
                      : 'text-[#9A9A9A] hover:text-[#F5F5F5]'
                  }`}
                >
                  {grp}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Constellation + Active Capability Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Desktop Interactive Constellation Canvas */}
          <div className="hidden md:block lg:col-span-8 relative min-h-[470px] border border-white/[0.08] bg-[#090909] overflow-hidden">
            {/* Subtle radial atmospheric depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 52% 46%, rgba(255, 90, 31, 0.08) 0%, rgba(9, 9, 9, 0) 62%)',
              }}
            />

            {/* Subtle coordinate crosshair lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                backgroundSize: '20% 25%',
              }}
            />

            {/* SVG Connecting Lines */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {edges.map(({ from, to, key }) => {
                const touchesActive = from.id === activeNode.id || to.id === activeNode.id;
                const matchesGroup =
                  groupFilter === 'All' ||
                  from.group === groupFilter ||
                  to.group === groupFilter;

                return (
                  <line
                    key={key}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={touchesActive ? '#FF5A1F' : '#FFFFFF'}
                    strokeOpacity={touchesActive ? 0.85 : matchesGroup ? 0.14 : 0.05}
                    strokeWidth={touchesActive ? 0.36 : 0.18}
                    className="transition-all duration-300"
                  />
                );
              })}
            </svg>

            {/* Floating Interactive Technology Nodes */}
            {SKILL_NODES.map((node) => {
              const isSelected = node.id === activeNode.id;
              const isConnected = isConnectedToActive(node.id);
              const isGroupDimmed = groupFilter !== 'All' && node.group !== groupFilter;

              return (
                <button
                  key={node.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setSelectedId(node.id)}
                  onClick={() => setSelectedId(node.id)}
                  data-cursor="INSPECT"
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute z-10 flex items-center gap-2.5 border px-3.5 py-2 text-xs font-medium tracking-[0.06em] whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-[#FF5A1F] bg-[#FF5A1F] text-[#080808] font-semibold scale-105 z-20'
                      : isConnected
                        ? 'border-[#FF5A1F]/55 bg-[#161616] text-[#F5F5F5]'
                        : isGroupDimmed
                          ? 'border-white/[0.06] bg-[#0D0D0D] text-[#666666] opacity-55'
                          : 'border-white/[0.14] bg-[#121212] text-[#C8C8C8] hover:border-white/40 hover:text-[#F5F5F5]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 shrink-0 ${
                      isSelected
                        ? 'bg-[#080808]'
                        : isConnected
                          ? 'bg-[#FF5A1F]'
                          : 'bg-white/30'
                    }`}
                  />
                  <span>{node.label}</span>
                </button>
              );
            })}

            <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex items-center justify-between text-[11px] font-mono tracking-[0.16em] uppercase text-[#737373]">
              <span>Hover or click any node to trace connections</span>
              <span>{SKILL_NODES.length} Core Technologies</span>
            </div>
          </div>

          {/* Mobile Responsive Interactive Skill Selector */}
          <div className="md:hidden grid grid-cols-2 gap-2.5">
            {SKILL_NODES.map((node) => {
              const isSelected = node.id === activeNode.id;
              const isGroupDimmed = groupFilter !== 'All' && node.group !== groupFilter;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className={`flex min-h-[44px] items-center justify-between border px-3.5 py-3 text-left text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#FF5A1F] bg-[#FF5A1F] text-[#080808] font-semibold'
                      : isGroupDimmed
                        ? 'border-white/[0.06] bg-[#0B0B0B] text-[#666666] opacity-55'
                        : 'border-white/[0.1] bg-[#0B0B0B] text-[#D4D4D4]'
                  }`}
                >
                  <span className="truncate">{node.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Column: Editorial Inspector Panel */}
          <div className="lg:col-span-4 flex flex-col justify-between border border-white/[0.08] bg-[#0B0B0B] p-7 sm:p-8">
            <div>
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 text-xs font-mono tracking-[0.18em] uppercase">
                <span className="text-[#FF8A45]">{activeNode.group}</span>
                <span className="text-[#737373]">Selected</span>
              </div>

              <h3 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-[#F5F5F5]">
                {activeNode.label}
              </h3>

              <p className="mt-4 text-sm sm:text-base leading-[1.75] text-[#B8B8B8]">
                {activeNode.summary}
              </p>

              <div className="mt-6 border-t border-white/[0.08] pt-5">
                <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#929292]">
                  Production Focus
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#E2E2E2]">{activeNode.focus}</p>
              </div>
            </div>

            <div className="mt-8 border-t border-white/[0.08] pt-5">
              <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#929292] mb-3">
                Connected Technologies
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                {activeNode.connections.map((connId, i) => {
                  const connNode = SKILL_NODES.find((s) => s.id === connId);
                  if (!connNode) return null;
                  return (
                    <span key={connId} className="inline-flex items-center gap-3">
                      {i > 0 && (
                        <span className="text-[#555555]" aria-hidden="true">
                          /
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedId(connNode.id)}
                        className="font-mono text-[#FF8A45] hover:text-[#F5F5F5] transition-colors cursor-pointer"
                      >
                        {connNode.label}
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const ExpertiseSection = memo(ExpertiseSectionComponent);
export default ExpertiseSection;
