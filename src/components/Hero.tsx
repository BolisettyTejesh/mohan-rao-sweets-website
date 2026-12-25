import { Clock, MapPin, Phone } from 'lucide-react';
import { BUSINESS, MEDIA } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';
import { GoldDivider } from './BrandEmblem';

export function Hero() {
  const { t, language } = useLanguage();

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-cream pt-8 pb-16 sm:pt-12 sm:pb-20 lg:pt-14 lg:pb-28"
    >
      {/* Subtle architectural corner flourish */}
      <div
        className="pointer-events-none absolute top-0 right-0 h-80 w-80 translate-x-1/3 -translate-y-1/3 rounded-full border border-gold/20"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-12 left-0 h-64 w-64 -translate-x-1/2 rounded-full border border-gold/15"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-10">
        {/* Left Editorial Column */}
        <div className="order-2 lg:order-1 lg:col-span-6 lg:pr-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-surface/80 px-4 py-1.5 text-xs font-medium tracking-wide text-cocoa shadow-[0_6px_20px_-14px_rgba(52,40,32,0.2)]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-burgundy" aria-hidden="true" />
            <span>{t.brand.locationShort}</span>
          </div>

          <h1
            className={`mt-6 font-serif font-semibold text-burgundy ${
              language === 'te'
                ? 'text-[2.15rem] leading-[1.28] sm:text-[2.7rem] lg:text-[3.05rem] xl:text-[3.3rem]'
                : 'text-[2.45rem] leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.55rem] xl:text-[3.9rem]'
            }`}
          >
            {t.hero.headlineStart}
            <span
              className={`font-medium text-gold-dark ${language === 'en' ? 'italic' : ''}`}
            >
              {t.hero.headlineAccent}
            </span>
          </h1>

          <p
            className="mt-4 text-sm font-semibold tracking-wide text-gold-dark sm:text-base"
            style={{ fontFamily: 'var(--font-telugu)' }}
            lang="te"
          >
            ప్రతి మిఠాయిలో ఆనందం
          </p>

          <GoldDivider align="left" className="my-5" />

          <p className="max-w-xl text-base leading-relaxed text-cocoa-muted sm:text-lg">
            {t.hero.supportingText}
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={BUSINESS.primaryPhone.telHref}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-burgundy px-7 py-4 text-sm font-medium text-surface shadow-[0_14px_30px_-14px_rgba(100,30,40,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-burgundy-dark sm:w-auto"
            >
              <Phone className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
              <span>{t.hero.primaryCta}</span>
            </a>

            <a
              href={BUSINESS.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-burgundy/25 bg-surface px-7 py-4 text-sm font-medium text-burgundy transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-cream-light sm:w-auto"
            >
              <MapPin className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
              <span>{t.hero.secondaryCta}</span>
            </a>
          </div>

          {/* Quiet factual store strip */}
          <dl className="mt-10 grid grid-cols-1 gap-4 border-t border-gold/25 pt-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-burgundy shadow-sm">
                <Clock className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-[0.16em] text-gold-dark uppercase">
                  {t.hero.openEveryDayLabel}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cocoa">{t.brand.hoursTime}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-burgundy shadow-sm">
                <Phone className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-[0.16em] text-gold-dark uppercase">
                  {t.hero.directEnquiryLabel}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cocoa">
                  <a
                    href={BUSINESS.primaryPhone.telHref}
                    className="transition-colors hover:text-burgundy"
                  >
                    {BUSINESS.primaryPhone.display}
                  </a>
                </dd>
              </div>
            </div>
          </dl>
        </div>

        {/* Right Editorial Image Column */}
        <div className="order-1 lg:order-2 lg:col-span-6">
          <div className="relative mx-auto max-w-lg lg:max-w-none">
            {/* Offset subtle gold architectural frame */}
            <div
              className="pointer-events-none absolute -top-3 -right-3 bottom-3 left-3 rounded-[2rem] border border-gold/45 sm:-top-4 sm:-right-4 sm:bottom-4 sm:left-4"
              aria-hidden="true"
            />

            <div className="relative overflow-hidden rounded-[2rem] bg-cream-deep shadow-[var(--shadow-editorial)]">
              <img
                src={MEDIA.hero.src}
                alt={t.hero.imageAlt}
                width={900}
                height={1200}
                loading="eager"
                fetchPriority="high"
                className="aspect-[4/3] w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02] sm:aspect-[5/4] lg:aspect-[4/4.6]"
              />
              {/* Subtle illustrative disclaimer chip positioned cleanly */}
              <div className="pointer-events-none absolute right-4 bottom-4 rounded-full bg-cocoa/70 px-3 py-1 text-[10px] font-medium tracking-wide text-cream/95 backdrop-blur-sm">
                {t.hero.sampleVisualBadge}
              </div>
            </div>

            {/* Tasteful floating address plate on desktop */}
            <div className="absolute -bottom-5 left-5 hidden rounded-2xl border border-gold/30 bg-surface/95 px-5 py-3.5 shadow-[var(--shadow-card)] backdrop-blur-sm sm:block lg:-left-6">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-gold-dark uppercase">
                {t.hero.visitCardEyebrow}
              </p>
              <p className="mt-0.5 font-serif text-sm font-medium text-burgundy">
                {t.brand.addressLine1}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
