import { Clock, ExternalLink, MapPin, Navigation, Phone } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandEmblem, GoldDivider } from './BrandEmblem';

export function Location() {
  const { t } = useLanguage();
  const hasVerifiedMapEmbed = Boolean(BUSINESS.mapEmbedUrl.trim());

  return (
    <section id="visit-us" className="bg-cream py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold-dark uppercase">
            {t.location.eyebrow}
          </p>
          <h2 className="mt-3 font-serif text-3xl leading-[1.18] font-semibold text-burgundy sm:text-4xl lg:text-[2.75rem]">
            {t.location.heading}
          </h2>
          <GoldDivider className="my-5" />
        </div>

        <div className="mt-12 grid items-stretch gap-8 lg:grid-cols-12">
          {/* Shop Details Card */}
          <div className="flex flex-col justify-between rounded-[2rem] border border-gold/25 bg-surface p-7 shadow-[var(--shadow-card)] sm:p-10 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-gold-dark uppercase">
                {t.location.storeInfoEyebrow}
              </p>
              <h3
                className="mt-2 font-serif text-2xl font-semibold text-burgundy sm:text-3xl"
                style={{ fontFamily: 'var(--font-serif)' }}
                lang="en"
              >
                {BUSINESS.name}
              </h3>

              <div className="mt-7 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-burgundy">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.14em] text-cocoa-light uppercase">
                      {t.location.addressLabel}
                    </p>
                    <p className="mt-1 text-base font-medium leading-snug text-cocoa">
                      {t.brand.addressLine1}
                    </p>
                    <p className="text-sm text-cocoa-muted">{t.brand.addressLine2}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-burgundy">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.14em] text-cocoa-light uppercase">
                      {t.location.hoursLabel}
                    </p>
                    <p className="mt-1 text-base font-medium text-cocoa">{t.brand.hoursTime}</p>
                    <p className="text-sm text-cocoa-muted">{t.brand.hoursLabel}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-burgundy">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.14em] text-cocoa-light uppercase">
                      {t.location.phonesLabel}
                    </p>
                    <div className="mt-1 flex flex-col gap-1">
                      <a
                        href={BUSINESS.primaryPhone.telHref}
                        className="text-base font-medium text-burgundy transition-colors hover:text-gold-dark"
                      >
                        {BUSINESS.primaryPhone.display}
                      </a>
                      <a
                        href={BUSINESS.secondaryPhone.telHref}
                        className="text-base font-medium text-burgundy transition-colors hover:text-gold-dark"
                      >
                        {BUSINESS.secondaryPhone.display}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-9 flex flex-col gap-3 border-t border-gold/20 pt-7 sm:flex-row">
              <a
                href={BUSINESS.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-burgundy px-5 py-3.5 text-sm font-medium text-surface transition-all duration-200 hover:-translate-y-0.5 hover:bg-burgundy-dark"
              >
                <Navigation className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
                <span>{t.location.directionsCta}</span>
              </a>

              <a
                href={BUSINESS.primaryPhone.telHref}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-burgundy/25 bg-cream-light px-5 py-3.5 text-sm font-medium text-burgundy transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-cream"
              >
                <Phone className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <span>{t.location.callCta}</span>
              </a>
            </div>
          </div>

          {/* Interactive Map (only if verified) OR Clearly Editable Map Placeholder */}
          <div className="overflow-hidden rounded-[2rem] border border-gold/25 bg-surface shadow-[var(--shadow-card)] lg:col-span-7">
            {hasVerifiedMapEmbed ? (
              <iframe
                title={t.accessibility.mapTitle}
                src={BUSINESS.mapEmbedUrl}
                className="h-full min-h-[380px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : (
              <div className="relative flex h-full min-h-[380px] flex-col items-center justify-center overflow-hidden bg-cream-light p-8 text-center sm:p-12">
                {/* Architectural subtle map grid motif */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-45"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(196, 154, 82, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(196, 154, 82, 0.22) 1px, transparent 1px)',
                    backgroundSize: '44px 44px',
                  }}
                  aria-hidden="true"
                />
                {/* Soft radial vignette */}
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.92)_0%,rgba(248,241,229,0.55)_70%,rgba(239,228,210,0.85)_100%)]"
                  aria-hidden="true"
                />

                <div className="relative z-10 flex max-w-md flex-col items-center">
                  <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-surface text-burgundy shadow-md">
                    <MapPin className="h-7 w-7 text-burgundy" aria-hidden="true" />
                    <span
                      className="absolute -inset-2 rounded-full border border-gold/25"
                      aria-hidden="true"
                    />
                  </div>

                  <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-surface px-3.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-gold-dark uppercase">
                    <BrandEmblem className="h-3.5 w-3.5 text-gold" />
                    <span>{t.location.mapPlaceholderBadge}</span>
                  </span>

                  <h3 className="mt-4 font-serif text-2xl font-semibold text-burgundy">
                    {t.brand.addressLine1}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-cocoa">{t.brand.addressLine2}</p>

                  <p className="mt-4 text-xs leading-relaxed text-cocoa-muted">
                    {t.location.mapPlaceholderNoteBefore}{' '}
                    <code className="rounded bg-cream px-1.5 py-0.5 font-mono text-[11px] text-burgundy">
                      src/config/business.ts
                    </code>
                    {t.location.mapPlaceholderNoteAfter}
                  </p>

                  <a
                    href={BUSINESS.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 rounded-full border border-burgundy/30 bg-surface px-6 py-3 text-sm font-medium text-burgundy shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-burgundy hover:bg-burgundy hover:text-surface"
                  >
                    <span>{t.location.searchMapsCta}</span>
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
