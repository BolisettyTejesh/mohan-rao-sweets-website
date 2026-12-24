import { MapPin, Phone } from 'lucide-react';
import { BUSINESS, MEDIA } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';
import { GoldDivider } from './BrandEmblem';

export function Occasions() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="occasions-heading"
      className="relative overflow-hidden bg-burgundy py-20 text-cream sm:py-24 lg:py-28"
    >
      {/* Subtle tonal pattern border lines */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Headline Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.22em] text-gold-soft uppercase">
              {t.occasions.eyebrow}
            </p>
            <h2
              id="occasions-heading"
              className="mt-3 font-serif text-3xl leading-[1.18] font-semibold text-surface sm:text-4xl lg:text-[2.75rem]"
            >
              {t.occasions.heading}
            </h2>

            <GoldDivider align="left" tone="light" className="my-6" />

            <p className="max-w-md text-base leading-relaxed text-cream/85 sm:text-lg">
              {t.occasions.supportingText}
            </p>

            {/* Occasion pills */}
            <ul
              className="mt-7 flex flex-wrap gap-2.5"
              aria-label={t.accessibility.occasionsLabel}
            >
              {t.occasions.tags.map((occasion) => (
                <li
                  key={occasion}
                  className="inline-flex items-center gap-2 rounded-full border border-gold-soft/40 bg-burgundy-soft/55 px-4 py-1.5 text-xs font-medium tracking-wide text-cream"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-gold-soft" aria-hidden="true" />
                  <span>{occasion}</span>
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={BUSINESS.primaryPhone.telHref}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-cream px-6 py-3.5 text-sm font-medium text-burgundy transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface sm:w-auto"
              >
                <Phone className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <span>{t.occasions.primaryCta}</span>
              </a>

              <a
                href={BUSINESS.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold-soft/50 px-6 py-3.5 text-sm font-medium text-cream transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-soft hover:bg-burgundy-soft sm:w-auto"
              >
                <MapPin className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
                <span>{t.occasions.secondaryCta}</span>
              </a>
            </div>
          </div>

          {/* Wide Lifestyle Image Column */}
          <div className="lg:col-span-7">
            <div className="relative">
              <div
                className="pointer-events-none absolute -right-3 -bottom-3 top-3 left-3 rounded-[1.85rem] border border-gold-soft/35 sm:-right-4 sm:-bottom-4 sm:top-4 sm:left-4"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-[1.85rem] bg-burgundy-dark shadow-[0_28px_70px_-28px_rgba(20,8,10,0.6)]">
                <img
                  src={MEDIA.occasions.src}
                  alt={t.occasions.imageAlt}
                  width={1280}
                  height={720}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                />
                <div className="pointer-events-none absolute right-4 bottom-4 rounded-full bg-cocoa/70 px-3 py-1 text-[10px] font-medium tracking-wide text-cream/95 backdrop-blur-sm">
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
