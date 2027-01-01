import { MapPin, Phone } from 'lucide-react';
import { BUSINESS, MEDIA } from '../config/business';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';

export function Occasions() {
  const { t } = useLanguage();
  const { ref, visible } = useReveal<HTMLElement>(0.08);

  return (
    <section
      ref={ref}
      aria-labelledby="occasions-heading"
      className="relative overflow-hidden border-y border-gold/30 bg-burgundy py-20 text-cream sm:py-24 lg:py-28"
    >
      <div
        className={`reveal-item mx-auto max-w-6xl px-4 sm:px-6 lg:px-10 ${
          visible ? 'is-visible' : ''
        }`}
      >
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Headline Column */}
          <div className="lg:col-span-5">
            <p className="caption-3 tracking-[0.18em] text-gold-soft uppercase">
              {t.occasions.eyebrow}
            </p>
            <h2 id="occasions-heading" className="heading-2 mt-3 text-surface">
              {t.occasions.heading}
            </h2>

            <p className="body-3 mt-5 max-w-md leading-relaxed text-cream/85 sm:text-lg">
              {t.occasions.supportingText}
            </p>

            {/* Occasion pills */}
            <ul
              className="mt-7 flex flex-wrap gap-2"
              aria-label={t.accessibility.occasionsLabel}
            >
              {t.occasions.tags.map((occasion) => (
                <li
                  key={occasion}
                  className="caption-4 inline-flex items-center gap-2 rounded-full border border-gold-soft/40 bg-burgundy-dark px-3.5 py-1.5 text-cream"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-gold-soft" aria-hidden="true" />
                  <span>{occasion}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={BUSINESS.primaryPhone.telHref}
                className="button-sm inline-flex w-full items-center justify-center gap-2 rounded-full bg-cream px-6 py-3 text-burgundy transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface active:scale-[0.98] sm:w-auto"
              >
                <Phone className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <span>{t.occasions.primaryCta}</span>
              </a>

              <a
                href={BUSINESS.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button-sm inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold-soft/50 px-6 py-3 text-cream transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold-soft hover:bg-burgundy-soft active:scale-[0.98] sm:w-auto"
              >
                <MapPin className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
                <span>{t.occasions.secondaryCta}</span>
              </a>
            </div>
          </div>

          {/* Wide Lifestyle Image Column (nested radius: 16px outer, 8px inner) */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-gold-soft/35 bg-burgundy-dark p-2 shadow-[0_28px_70px_-28px_rgba(20,8,10,0.6)]">
              <div className={`curtain-reveal relative overflow-hidden rounded-lg bg-burgundy-dark ${visible ? 'is-visible' : ''}`}>
                <img
                  src={MEDIA.occasions.src}
                  alt={t.occasions.imageAlt}
                  width={1280}
                  height={720}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02]"
                />
                <div className="caption-5 pointer-events-none absolute right-3 bottom-3 rounded-full bg-cocoa/80 px-3 py-1 text-cream backdrop-blur-sm">
                  {t.occasions.samplePhotoBadge}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
