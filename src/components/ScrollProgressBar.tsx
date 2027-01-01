import { useEffect, useState } from 'react';

/**
 * Razor-thin muted-gold reading progress bar at the top edge,
 * driven by a single requestAnimationFrame-throttled scroll listener.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollable = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const next = Math.min(Math.max(window.scrollY / scrollable, 0), 1);
      setProgress(next);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent print:hidden"
    >
      <div
        className="h-full origin-left bg-gold"
        style={{
          transform: `scaleX(${progress})`,
          willChange: 'transform',
        }}
      />
    </div>
  );
}
