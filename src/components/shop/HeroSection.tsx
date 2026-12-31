import { useEffect, useRef } from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppLink, IMAGE_SLOTS, SHOP_DETAILS } from '../../data/siteMenu';

export function HeroSection() {
  const plateRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const updateParallax = () => {
      const el = plateRef.current;
      if (!el) return;
      const y = Math.min(window.scrollY, 520);
      const scale = 1 + y * 0.00028;
      const translateY = -y * 0.08;
      el.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateParallax);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const waOrderHref = buildWhatsAppLink(
    'Hello Mohan Rao Sweets, naaku sweets order cheyyali.'
  );

  return (
    <section
      id="top"
      className="sweet-pattern relative flex min-h-[calc(100svh-4.5rem)] flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#FFF6E9] via-[#FFF6E9] to-[#F7E8D0] px-4 py-10 text-center sm:px-6"
    >
      {/* Soft warm radial glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F3D98B]/30 blur-3xl"
        aria-hidden="true"
      />

      {/* Depth-of-field blurred cashew & pista corner accents */}
      <div
        className="pointer-events-none absolute -top-6 -left-6 h-24 w-24 rounded-full bg-[#E8C58E]/55 blur-[2px] sm:h-32 sm:w-32"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-2 bottom-10 h-20 w-20 rounded-full bg-[#A8C67D]/45 blur-[2px] sm:right-8 sm:h-28 sm:w-28"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center">
        {/* Top Open Badge */}
        <span className="hero-fade-1 inline-flex items-center gap-2 rounded-full border border-[#C99700]/45 bg-white/90 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#7A1E1E] shadow-xs">
          <span className="h-2 w-2 rounded-full bg-[#1F7A4D]" aria-hidden="true" />
          Open Today till 10:30 PM
        </span>

        {/* Type-in-the-scene: Big MOHAN RAO text behind the sweet plate */}
        <div className="relative mt-5 flex w-full items-center justify-center py-2 sm:py-4">
          <p
            aria-hidden="true"
            className="hero-word-anim pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none font-serif text-[3.4rem] leading-none font-extrabold tracking-tight text-[#7A1E1E] sm:text-[6.2rem] md:text-[8.2rem] lg:text-[9.5rem]"
          >
            MOHAN RAO
          </p>

          {/* Center Sweet Plate in front of big text (slot: hero-plate) */}
          <div ref={plateRef} className="relative z-10 will-change-transform">
            <div className="hero-plate-anim h-56 w-56 overflow-hidden rounded-full border-4 border-white bg-white shadow-[0_24px_60px_-18px_rgba(59,33,19,0.38)] sm:h-72 sm:w-72 md:h-80 md:w-80">
              <img
                src={IMAGE_SLOTS['hero-plate']}
                alt="Assorted fresh Indian sweets on a white plate at Mohan Rao Sweets"
                width={640}
                height={640}
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>

        {/* Headline & Subtext */}
        <h1 className="hero-fade-1 mt-4 font-serif text-3xl font-bold tracking-tight text-[#3B2113] sm:text-5xl">
          Fresh Sweets in Repalle
        </h1>
        <p className="hero-fade-2 mt-2.5 max-w-xl text-base font-medium text-[#6E4B37] sm:text-lg">
          Prathi roju fresh. Beside Akshaya Hotel.
        </p>

        {/* Two Big Conversion Buttons */}
        <div className="hero-fade-3 mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href={waOrderHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1F7A4D] px-6 py-4 text-base font-bold text-white shadow-md transition-transform hover:bg-[#19633E] active:scale-95"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>WhatsApp Order</span>
          </a>

          <a
            href={SHOP_DETAILS.callHref}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#7A1E1E] px-6 py-4 text-base font-bold text-[#FFF6E9] shadow-md transition-transform hover:bg-[#5C1414] active:scale-95"
          >
            <Phone className="h-5 w-5 text-[#F3D98B]" aria-hidden="true" />
            <span>Call Now</span>
          </a>
        </div>

        <p className="hero-fade-3 mt-3 text-xs font-medium text-[#6E4B37] sm:text-sm">
          {SHOP_DETAILS.hoursSummary}
        </p>
      </div>
    </section>
  );
}
