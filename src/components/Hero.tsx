import { useEffect, useRef, useState } from 'react';
import { Clock, MapPin, Phone } from 'lucide-react';
import { BUSINESS, MEDIA } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';

export function Hero() {
  const { t, language } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Scroll camera: throttled via requestAnimationFrame for smooth push-in zoom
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
      className="relative -mt-20 flex min-h-screen items-center overflow-hidden bg-[#131209] pt-24 pb-16 text-cream"
    >
      {/* Low-key dark studio spotlight & blurred ambient depth */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 64% 48%, rgba(196, 154, 82, 0.2) 0%, rgba(100, 30, 40, 0.24) 32%, rgba(19, 18, 9, 0.96) 72%, #000000 100%)',
        }}
      />

      {/* Type in the scene: massive display typography behind the central mithai platter */}
      <div
        className="pointer-events-none absolute inset-0 z-[5] flex select-none items-center justify-center overflow-hidden px-4"
        aria-hidden="true"
        style={{
          transform: `translate3d(0, ${typeTranslateY}px, 0)`,
          opacity: typeOpacity,
          willChange: 'transform',
        }}
      >
        <div className="text-center font-bold uppercase tracking-[0.06em] text-gold-soft leading-none">
          <div className="text-6xl sm:text-8xl lg:text-9xl">MOHAN RAO</div>
          <div className="mt-2 text-4xl tracking-[0.18em] text-cream/80 sm:text-6xl lg:text-7xl">
            SWEETS
          </div>
        </div>
      </div>

      {/* Full-bleed centerpiece mithai platter (sharp center, scroll-camera zoom) */}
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

      {/* Scrim for crisp text contrast on mobile & desktop */}
      <div
        className="pointer-events-none absolute inset-0 z-[12]"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(95deg, rgba(19, 18, 9, 0.94) 0%, rgba(19, 18, 9, 0.8) 40%, rgba(19, 18, 9, 0.25) 70%, rgba(19, 18, 9, 0.45) 100%)',
        }}
      />

      {/* Foreground depth-of-field blurred spice & nut accents + subtle floating gold dust */}
      <div className="pointer-events-none absolute inset-0 z-[15] overflow-hidden" aria-hidden="true">
        <div className="absolute -top-6 right-[8%] h-24 w-32 rotate-12 rounded-full bg-[#8BA668]/35 blur-[8px]" />
        <div className="absolute bottom-8 right-[6%] h-28 w-36 -rotate-12 rounded-full bg-[#E6C792]/30 blur-[7px]" />
        <div className="absolute bottom-20 right-[22%] h-14 w-20 rotate-45 rounded-full bg-[#D97736]/25 blur-[6px]" />
        <div className="absolute -bottom-6 left-[10%] h-24 w-32 rotate-6 rounded-full bg-[#C49A52]/20 blur-[9px]" />
        <span className="animate-gold-dust absolute top-[26%] right-[32%] h-1.5 w-1.5 rounded-full bg-gold-soft" />
        <span className="animate-gold-dust absolute top-[58%] right-[16%] h-1 w-1 rounded-full bg-gold" style={{ animationDelay: '1.6s' }} />
        <span className="animate-gold-dust absolute top-[38%] right-[14%] h-1.5 w-1.5 rounded-full bg-gold-soft/80" style={{ animationDelay: '3.1s' }} />
      </div>

      {/* Foreground Editorial Content (staggered couture entrance) */}
      <div className="relative z-20 mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-10">
        <div className="max-w-[680px]">
          <div
            className="animate-luxury-rise caption-4 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-[#1F1F1F]/85 px-4 py-1.5 text-gold-soft backdrop-blur-sm"
            style={{ animationDelay: '80ms' }}
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
            <span>{t.brand.locationShort}</span>
          </div>

          <h1
            className={`animate-luxury-rise heading-1 mt-6 bg-gradient-to-r from-[#FFFFFF] to-[#9B9B9B] bg-clip-text text-transparent ${
              language === 'te' ? 'leading-[1.28]' : 'leading-tight'
            }`}
            style={{ animationDelay: '180ms' }}
          >
            {t.hero.headlineStart}
            <span className="text-gold-soft">{t.hero.headlineAccent}</span>
          </h1>

          <p
            className="animate-luxury-rise title-3 mt-4 text-gold"
            style={{ fontFamily: 'var(--font-telugu)', animationDelay: '280ms' }}
            lang="te"
          >
            ప్రతి మిఠాయిలో ఆనందం
          </p>

          <p
            className="animate-luxury-rise body-2 mt-4 max-w-[680px] text-cream/85 sm:text-lg"
            style={{ animationDelay: '360ms' }}
          >
            {t.hero.supportingText}
          </p>

          {/* Single Primary CTA with specular gold sheen + subtle secondary direction link */}
          <div
            className="animate-luxury-rise mt-8 flex flex-wrap items-center gap-4"
            style={{ animationDelay: '440ms' }}
          >
            <a
              href={BUSINESS.primaryPhone.telHref}
              className="luxury-sheen button-md inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-burgundy px-7 py-3.5 text-surface ring-1 ring-gold/45 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-burgundy-soft active:scale-[0.98] sm:w-auto"
            >
              <Phone className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
              <span>{t.hero.primaryCta}</span>
            </a>

            <a
              href={BUSINESS.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button-sm inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-[#1F1F1F]/70 px-5 py-3 text-cream transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold/60 hover:bg-[#272727] active:scale-[0.98] sm:w-auto"
            >
              <MapPin className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
              <span>{t.hero.secondaryCta}</span>
            </a>
          </div>

          {/* Proof strip: verified store hours & direct phone */}
          <dl
            className="animate-luxury-rise mt-10 grid max-w-lg grid-cols-1 gap-4 border-t border-white/15 pt-6 sm:grid-cols-2"
            style={{ animationDelay: '520ms' }}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-[#1F1F1F] text-gold-soft">
                <Clock className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <dt className="caption-3 tracking-[0.14em] text-gold uppercase">
                  {t.hero.openEveryDayLabel}
                </dt>
                <dd className="body-5 mt-0.5 text-cream/90">{t.brand.hoursTime}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-[#1F1F1F] text-gold-soft">
                <Phone className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <dt className="caption-3 tracking-[0.14em] text-gold uppercase">
                  {t.hero.directEnquiryLabel}
                </dt>
                <dd className="body-5 tabular-price mt-0.5 text-cream/90">
                  <a
                    href={BUSINESS.primaryPhone.telHref}
                    className="transition-colors duration-300 hover:text-gold-soft"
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
