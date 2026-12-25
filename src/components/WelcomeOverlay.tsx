import { useCallback, useEffect, useState } from 'react';
import { BUSINESS } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';
import { GoldDivider } from './BrandEmblem';

const SESSION_KEY = 'mohan-rao-sweets-welcomed';

const PETALS = [
  { left: '8%', delay: '0s', duration: '4.6s', size: 12, drift: '30px', color: '#E8A54B' },
  { left: '20%', delay: '0.4s', duration: '5.1s', size: 10, drift: '-22px', color: '#D47B6A' },
  { left: '34%', delay: '0.15s', duration: '4.4s', size: 14, drift: '26px', color: '#F0B85A' },
  { left: '52%', delay: '0.6s', duration: '4.9s', size: 11, drift: '-18px', color: '#C49A52' },
  { left: '68%', delay: '0.25s', duration: '4.5s', size: 13, drift: '24px', color: '#E59B49' },
  { left: '82%', delay: '0.5s', duration: '5.2s', size: 10, drift: '-30px', color: '#D47B6A' },
  { left: '92%', delay: '0.35s', duration: '4.7s', size: 12, drift: '-20px', color: '#F0B85A' },
] as const;

export function WelcomeOverlay() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  const dismiss = useCallback(() => {
    setFading(true);
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore restricted sessionStorage errors.
    }
    window.setTimeout(() => setVisible(false), 500);
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') return;
    } catch {
      // Proceed gracefully if storage unavailable.
    }

    setVisible(true);

    // Smooth ~3.4s welcome sequence, then gracefully fade into homepage.
    const autoTimer = window.setTimeout(() => dismiss(), 3400);
    return () => window.clearTimeout(autoTimer);
  }, [dismiss]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, dismiss]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.welcome.greeting}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-cream px-6 text-center transition-opacity duration-500 ease-out ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle floating marigold & rose petals */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {PETALS.map((petal, idx) => (
          <span
            key={idx}
            className="animate-petal-drift absolute -top-6 rounded-[70%_30%_65%_35%/60%_40%_60%_40%] opacity-0"
            style={{
              left: petal.left,
              width: `${petal.size}px`,
              height: `${petal.size * 0.65}px`,
              backgroundColor: petal.color,
              animationDelay: petal.delay,
              animationDuration: petal.duration,
              ['--petal-drift' as string]: petal.drift,
            }}
          />
        ))}
      </div>

      {/* Skip button */}
      <button
        type="button"
        onClick={dismiss}
        className="absolute top-6 right-6 z-20 cursor-pointer rounded-full border border-gold/45 bg-surface/85 px-4 py-1.5 text-xs font-medium text-burgundy shadow-xs backdrop-blur-sm transition-colors hover:border-burgundy hover:bg-burgundy hover:text-surface"
      >
        {t.welcome.skip}
      </button>

      {/* Center Namaste Artwork + Brand Reveal */}
      <div className="relative z-10 flex max-w-md flex-col items-center">
        {/* Golden ambient glow behind joined Namaste hands */}
        <div className="relative flex h-44 w-44 items-center justify-center sm:h-52 sm:w-52">
          <div
            className="animate-halo-pulse pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(196,154,82,0.42)_0%,rgba(220,192,139,0.22)_45%,transparent_72%)]"
            aria-hidden="true"
          />
          <div className="animate-namaste-rise relative h-36 w-36 overflow-hidden rounded-full border border-gold/45 bg-cream shadow-[0_20px_50px_-20px_rgba(100,30,40,0.3)] sm:h-44 sm:w-44">
            <img
              src="/images/namaste-hands.jpg"
              alt={t.welcome.namasteAlt}
              className="h-full w-full object-cover object-center mix-blend-multiply"
            />
          </div>
        </div>

        <p
          className="animate-fade-up-soft mt-7 font-serif text-2xl font-bold tracking-[0.06em] text-burgundy sm:text-3xl"
          style={{ fontFamily: 'var(--font-serif)', animationDelay: '0.35s' }}
          lang="en"
        >
          {BUSINESS.name.toUpperCase()}
        </p>

        <p
          className="animate-fade-up-soft mt-1.5 text-base font-semibold text-gold-dark sm:text-lg"
          style={{ fontFamily: 'var(--font-telugu)', animationDelay: '0.55s' }}
          lang="te"
        >
          మిఠాయి కొట్టు
        </p>

        <GoldDivider className="animate-fade-up-soft my-4" />

        <p
          className="animate-fade-up-soft text-base font-medium leading-relaxed text-cocoa sm:text-lg"
          style={{ fontFamily: 'var(--font-telugu)', animationDelay: '0.75s' }}
          lang="te"
        >
          నమస్కారం! మోహన్ రావు స్వీట్స్‌కు స్వాగతం
        </p>

        <p
          className="animate-fade-up-soft mt-2 text-xs font-medium tracking-wide text-cocoa-muted"
          style={{ animationDelay: '0.95s' }}
        >
          {t.brand.tagline}
        </p>
      </div>
    </div>
  );
}
