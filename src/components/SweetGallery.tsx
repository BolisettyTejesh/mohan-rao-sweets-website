import { Info, Phone } from 'lucide-react';
import { BUSINESS, SWEET_CATEGORIES } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';
import { GoldDivider } from './BrandEmblem';

export function SweetGallery() {
  const { t } = useLanguage();

  return (
    <section id="our-sweets" className="bg-cream py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold-dark uppercase">
            {t.sweets.eyebrow}
          </p>
          <h2 className="mt-3 font-serif text-3xl leading-[1.18] font-semibold text-burgundy sm:text-4xl lg:text-[2.75rem]">
            {t.sweets.heading}
          </h2>
          <GoldDivider className="my-5" />
          <p className="text-base leading-relaxed text-cocoa-muted sm:text-lg">
            {t.sweets.subheading}
          </p>
        </div>

        {/* Provisional / editable notice */}
        <div className="mx-auto mt-7 flex max-w-2xl items-start gap-2.5 rounded-2xl border border-gold/30 bg-surface/80 px-4 py-3 text-left text-xs leading-relaxed text-cocoa-muted sm:items-center sm:text-center">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark sm:mt-0" aria-hidden="true" />
          <p>{t.sweets.provisionalNotice}</p>
        </div>

        {/* 4-Card Responsive Product Gallery */}
        <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:gap-8">
          {SWEET_CATEGORIES.map((item) => {
            const copy =
              t.sweets.categories[item.id as keyof typeof t.sweets.categories];
            const title = copy?.title ?? item.title;
            const description = copy?.description ?? item.description;
            const imageAlt = copy?.imageAlt ?? item.imageAlt;

            return (
              <article
                key={item.id}
                className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-gold/20 bg-surface shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-gold/45 hover:shadow-[var(--shadow-card-hover)]"
              >
                <div className="relative overflow-hidden bg-cream-deep">
                  <img
                    src={item.image}
                    alt={imageAlt}
                    width={800}
                    height={600}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  {item.isPlaceholder && (
                    <span className="absolute top-4 left-4 rounded-full border border-cream/30 bg-cocoa/72 px-3 py-1 text-[10px] font-medium tracking-[0.12em] text-cream uppercase backdrop-blur-sm">
                      {t.sweets.sampleBadge}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-serif text-xl font-semibold text-burgundy sm:text-2xl">
                      {title}
                    </h3>
                    {/* Optional price field — hidden automatically until verified in src/config/business.ts */}
                    {item.price && (
                      <span className="shrink-0 rounded-full bg-cream px-3 py-1 text-xs font-semibold text-burgundy">
                        {item.price}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 flex-1 text-sm leading-relaxed text-cocoa-muted sm:text-[0.9375rem]">
                    {description}
                  </p>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-gold/20 pt-4">
                    <span className="text-xs font-medium tracking-wide text-cocoa-light">
                      {t.sweets.availabilityLabel}
                    </span>
                    <a
                      href={BUSINESS.primaryPhone.telHref}
                      className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-burgundy transition-colors hover:text-gold-dark"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.sweets.enquireLink}</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Section Primary CTA */}
        <div className="mt-12 text-center">
          <a
            href={BUSINESS.primaryPhone.telHref}
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-burgundy px-8 py-4 text-sm font-medium text-surface shadow-[0_14px_30px_-14px_rgba(100,30,40,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-burgundy-dark sm:w-auto"
          >
            <Phone className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
            <span>{t.sweets.ctaButton}</span>
          </a>
          <p className="mt-3 text-xs text-cocoa-muted">
            {t.sweets.primaryLineLabel}{' '}
            <a
              href={BUSINESS.primaryPhone.telHref}
              className="font-medium text-burgundy underline decoration-gold/60 underline-offset-4 hover:text-burgundy-dark"
            >
              {BUSINESS.primaryPhone.display}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
