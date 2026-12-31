import { EXPLODED_VIEW_CONFIG } from '../../data/siteMenu';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const OFFSET_CLASSES = {
  'top-left': {
    closed: 'translate-x-10 translate-y-8 opacity-0',
    open: 'translate-x-0 translate-y-0 opacity-100',
  },
  'top-right': {
    closed: '-translate-x-10 translate-y-8 opacity-0',
    open: 'translate-x-0 translate-y-0 opacity-100',
  },
  'bottom-left': {
    closed: 'translate-x-10 -translate-y-8 opacity-0',
    open: 'translate-x-0 translate-y-0 opacity-100',
  },
  'bottom-right': {
    closed: '-translate-x-10 -translate-y-8 opacity-0',
    open: 'translate-x-0 translate-y-0 opacity-100',
  },
} as const;

export function ExplodedViewSection() {
  // Runs once on scroll (useScrollReveal disconnects after first intersection)
  const { ref, visible } = useScrollReveal<HTMLElement>(0.2);

  return (
    <section ref={ref} className="bg-[#F7E8D0]/70 px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-4xl text-center">
        <h2
          className={`reveal-up font-serif text-3xl font-bold text-[#7A1E1E] sm:text-4xl ${
            visible ? 'is-visible' : ''
          }`}
        >
          {EXPLODED_VIEW_CONFIG.title}
        </h2>

        {/* Exploded View Diagram */}
        <div className="relative mx-auto mt-10 grid max-w-2xl grid-cols-2 items-center gap-4 sm:gap-8">
          {/* Top Row Ingredients */}
          {EXPLODED_VIEW_CONFIG.ingredients.slice(0, 2).map((ing) => {
            const anim = OFFSET_CLASSES[ing.position];
            return (
              <div
                key={ing.name}
                className={`relative rounded-2xl border border-[#C99700]/45 bg-white p-4 text-left shadow-sm transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:opacity-100 ${
                  visible ? anim.open : anim.closed
                }`}
              >
                <span className="inline-block h-2 w-2 rounded-full bg-[#C99700]" aria-hidden="true" />
                <p className="mt-1 font-serif text-lg font-bold text-[#7A1E1E]">{ing.name}</p>
                <p className="text-xs text-[#6E4B37]">{ing.note}</p>
                <div
                  className="mx-auto mt-2 hidden h-5 w-px bg-[#C99700]/60 sm:block"
                  aria-hidden="true"
                />
              </div>
            );
          })}

          {/* Center Sweet Photo */}
          <div className="col-span-2 flex justify-center py-2">
            <div className="h-44 w-44 overflow-hidden rounded-full border-4 border-white bg-white shadow-[0_20px_45px_-16px_rgba(59,33,19,0.28)] sm:h-56 sm:w-56">
              <img
                src={EXPLODED_VIEW_CONFIG.centerImage}
                alt="Fresh laddu showing traditional Indian sweet ingredients"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Bottom Row Ingredients */}
          {EXPLODED_VIEW_CONFIG.ingredients.slice(2, 4).map((ing) => {
            const anim = OFFSET_CLASSES[ing.position];
            return (
              <div
                key={ing.name}
                className={`relative rounded-2xl border border-[#C99700]/45 bg-white p-4 text-left shadow-sm transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:opacity-100 ${
                  visible ? anim.open : anim.closed
                }`}
              >
                <div
                  className="mx-auto mb-2 hidden h-5 w-px bg-[#C99700]/60 sm:block"
                  aria-hidden="true"
                />
                <span className="inline-block h-2 w-2 rounded-full bg-[#C99700]" aria-hidden="true" />
                <p className="mt-1 font-serif text-lg font-bold text-[#7A1E1E]">{ing.name}</p>
                <p className="text-xs text-[#6E4B37]">{ing.note}</p>
              </div>
            );
          })}
        </div>

        <p
          className={`reveal-up mx-auto mt-8 max-w-xl text-base font-medium text-[#3B2113] sm:text-lg ${
            visible ? 'is-visible' : ''
          }`}
        >
          {EXPLODED_VIEW_CONFIG.caption}
        </p>
      </div>
    </section>
  );
}
