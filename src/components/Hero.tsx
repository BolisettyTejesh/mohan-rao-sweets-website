import { useEffect, useRef, useState } from 'react';
import { Clock, MapPin, Phone } from 'lucide-react';
import { BUSINESS, MEDIA } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';

export function Hero() {
  const { t, language } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Scroll camera: smooth zoom-in toward the central mithai platter on scroll
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;

    const updateCamera = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(el.offsetHeight, 1);
      const progress = Math.min(Math.max(-rect.top / total, 0), 1);
      setScrollProgress(progress);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateCamera);
      }
    };

    updateCamera();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const platterScale = 1 + scrollProgress * 0.16;
  const platterTranslateY = scrollProgress * -24;
  const typeTranslateY = scrollProgress * 28;
  const typeOpacity = Math.max(0.14 - scrollProgress * 0.06, 0.05);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-[92vh] items-center overflow-hidden bg-[#12080A] text-cream sm:min-h-screen"
    >
      {/* 1. Low-key cinematic lighting & blurred background depth */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 64% 48%, rgba(196, 154, 82, 0.22) 0%, rgba(100, 30, 40, 0.28) 32%, rgba(18, 8, 10, 0.96) 72%, #0D0507 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute top-1/4 right-1/4 z-0 h-80 w-80 rounded-full bg-gold/15 blur-3xl sm:h-[28rem] sm:w-[28rem]"
        aria-hidden="true"
      />

      {/* 2. Type in the scene: massive display typography behind the central mithai platter */}
      <div
        className="pointer-events-none absolute inset-0 z-[5] flex select-none items-center justify-center overflow-hidden px-4"
        aria-hidden="true"
        style={{
          transform: `translate3d(0, ${typeTranslateY}px, 0)`,
          opacity: typeOpacity,
          willChange: 'transform',
        }}
      >
        <div className="text-center font-serif font-bold uppercase tracking-[0.06em] text-gold-soft leading-[0.88]">
          <div className="text-[clamp(3.6rem,14vw,12rem)]">MOHAN RAO</div>
          <div className="mt-1 text-[clamp(2.4rem,9.5vw,8rem)] tracking-[0.18em] text-cream/80">
            SWEETS
          </div>
        </div>
      </div>

      {/* 3. Full-bleed centerpiece mithai platter (sharp center, blended edges, scroll-camera zoom) */}
      <div
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center lg:justify-end lg:pr-[4%]"
        aria-hidden="true"
      >
        <div
          className="relative h-full w-full lg:w-[66%]"
          style={{
            transform: `translate3d(0, ${platterTranslateY}px, 0) scale(${platterScale})`,
            transformOrigin: '55% 50%',
            willChange: 'transform',
          }}
        >
          <img
            src={MEDIA.hero.src}
            alt={t.hero.imageAlt}
            width={1600}
            height={900}
            loading="eager"
            fetchPriority="high"
            className="h-full w-full object-cover object-center opacity-85 sm:opacity-95"
            style={{
              maskImage:
                'radial-gradient(ellipse 72% 72% at 54% 50%, #000 48%, rgba(0,0,0,0.65) 70%, transparent 98%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 72% 72% at 54% 50%, #000 48%, rgba(0,0,0,0.65) 70%, transparent 98%)',
            }}
          />
        </div>
      </div>

      {/* Low-key left-to-right gradient scrim so editorial copy remains crisp on mobile & desktop */}
      <div
        className="pointer-events-none absolute inset-0 z-[12]"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(95deg, rgba(16, 7, 9, 0.92) 0%, rgba(16, 7, 9, 0.78) 38%, rgba(16, 7, 9, 0.25) 68%, rgba(16, 7, 9, 0.45) 100%)',
        }}
      />

      {/* 4. Foreground depth-of-field blurred spice & nut accents */}
      <div className="pointer-events-none absolute inset-0 z-[15] overflow-hidden" aria-hidden="true">
        {/* Blurred foreground pistachio & saffron tones (top-right) */}
        <div className="absolute -top-6 right-[8%] h-24 w-32 rotate-12 rounded-full bg-gradient-to-br from-[#8BA668]/45 to-[#C49A52]/30 blur-[8px]" />
        {/* Blurred foreground cashew/cardamom bokeh (bottom-right) */}
        <div className="absolute bottom-8 right-[6%] h-28 w-36 -rotate-12 rounded-full bg-gradient-to-tr from-[#E6C792]/35 via-[#C49A52]/25 to-transparent blur-[7px]" />
        <div className="absolute bottom-20 right-[22%] h-14 w-20 rotate-45 rounded-full bg-[#D97736]/25 blur-[6px]" />
        {/* Blurred foreground warm spice accent (bottom-left) */}
        <div className="absolute -bottom-6 left-[10%] h-24 w-32 rotate-6 rounded-full bg-gradient-to-tr from-[#C49A52]/25 to-[#7A2B36]/25 blur-[9px]" />
      </div>

      {/* 5. Foreground Editorial Content & CTAs */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-10">
        <div className="max-w-xl lg:max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-[#231014]/80 px-4 py-1.5 text-xs font-medium tracking-wide text-gold-soft backdrop-blur-sm">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
            <span>{t.brand.locationShort}</span>
          </div>

          <h1
            className={`mt-6 font-serif font-semibold text-cream drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)] ${
              language === 'te'
                ? 'text-[2.15rem] leading-[1.28] sm:text-[2.7rem] lg:text-[3.05rem] xl:text-[3.35rem]'
                : 'text-[2.45rem] leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.6rem] xl:text-[4rem]'
            }`}
          >
            {t.hero.headlineStart}
            <span
              className={`font-medium text-gold-soft ${language === 'en' ? 'italic' : ''}`}
            >
              {t.hero.headlineAccent}
            </span>
          </h1>

          <p
            className="mt-4 text-sm font-semibold tracking-wide text-gold sm:text-base"
            style={{ fontFamily: 'var(--font-telugu)' }}
            lang="te"
          >
            ప్రతి మిఠాయిలో ఆనందం
          </p>

          <div className="my-5 flex items-center gap-3" aria-hidden="true">
            <span className="h-px w-12 bg-gradient-to-r from-gold to-gold/20" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
          </div>

          <p className="max-w-lg text-base leading-relaxed text-cream/85 sm:text-lg">
            {t.hero.supportingText}
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={BUSINESS.primaryPhone.telHref}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-burgundy px-7 py-4 text-sm font-medium text-surface shadow-[0_14px_34px_-10px_rgba(196,154,82,0.35)] ring-1 ring-gold/40 transition-all duration-200 hover:-translate-y-0.5 hover:bg-burgundy-soft sm:w-auto"
            >
              <Phone className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
              <span>{t.hero.primaryCta}</span>
            </a>

            <a
              href={BUSINESS.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-gold/45 bg-[#1F0E12]/75 px-7 py-4 text-sm font-medium text-cream backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-[#2C151A] sm:w-auto"
            >
              <MapPin className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
              <span>{t.hero.secondaryCta}</span>
            </a>
          </div>

          {/* Quiet factual store strip */}
          <dl className="mt-10 grid max-w-lg grid-cols-1 gap-4 border-t border-gold/25 pt-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-[#231014]/80 text-gold-soft">
                <Clock className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
                  {t.hero.openEveryDayLabel}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cream/90">{t.brand.hoursTime}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-[#231014]/80 text-gold-soft">
                <Phone className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
                  {t.hero.directEnquiryLabel}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cream/90">
                  <a
                    href={BUSINESS.primaryPhone.telHref}
                    className="transition-colors hover:text-gold-soft"
                  >
                    {BUSINESS.primaryPhone.display}
                  </a>
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
