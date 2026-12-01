import { useEffect, useRef, useState } from 'react';

export default function CustomCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<string>('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReducedMotion) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const handleMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('[data-cursor]') as HTMLElement | null;
      if (interactive) {
        setLabel(interactive.getAttribute('data-cursor') || '');
      } else {
        setLabel('');
      }
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    const tick = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  const hasLabel = label.length > 0;

  return (
    <div
      aria-hidden="true"
      className="custom-cursor-layer pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity] duration-200 ${
          visible ? 'opacity-100' : 'opacity-0'
        } ${
          hasLabel
            ? 'h-16 w-16 border-[#FF5A1F] bg-[#FF5A1F]/90 text-[#080808]'
            : 'h-9 w-9 border-white/30 bg-transparent'
        }`}
      >
        {hasLabel && (
          <span className="font-mono text-[9px] font-semibold tracking-[0.16em] uppercase">
            {label}
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#FF5A1F] transition-opacity duration-150 ${
          visible && !hasLabel ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
