import { ImageOff, Info, MessageCircle, Phone } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { MENU_ITEMS, type MenuItem } from '../data/menu';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { GoldDivider } from './BrandEmblem';

function MenuCard({ item, index }: { item: MenuItem; index: number }) {
  const { t, language } = useLanguage();
  const { ref, visible } = useReveal<HTMLElement>(0.05);
  const displayName = t.sweets.itemNames[item.id] ?? item.name;
  const delayMs = (index % 8) * 55;
  const whatsappHref = `https://wa.me/919866146972?text=${encodeURIComponent(
    `Hello ${BUSINESS.name}, I would like to enquire about ${item.name}.`
  )}`;

  return (
    <article
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`menu-card-reveal group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-gold/20 bg-surface shadow-[var(--shadow-card)] hover:border-gold/55 hover:shadow-[var(--shadow-card-hover)] ${
        visible ? 'is-visible' : ''
      }`}
    >
      {/* Consistent 4:3 Image / Neutral Placeholder */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-light">
        {item.image && !item.isPlaceholder ? (
          <img
            src={item.image}
            alt={displayName}
            width={640}
            height={480}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-cream-light via-cream to-cream-deep px-4 text-center">
            <div
              className="pointer-events-none absolute inset-3 rounded-2xl border border-dashed border-gold/40"
              aria-hidden="true"
            />
            <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-surface/85 text-gold-dark shadow-xs">
              <ImageOff className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="relative mt-2.5 text-xs font-semibold tracking-wide text-burgundy">
              {t.sweets.photoPendingTitle}
            </p>
            <p className="relative mt-0.5 text-[11px] text-cocoa-muted">
              {t.sweets.photoPendingSubtitle}
            </p>
          </div>
        )}
      </div>

      {/* Card Body — NO category label; unified gallery presentation */}
      <div className="flex flex-1 flex-col p-5">
        <h3
          className={`font-semibold text-burgundy transition-colors duration-200 group-hover:text-burgundy-dark ${
            language === 'te'
              ? 'text-[1.05rem] leading-relaxed'
              : 'font-serif text-lg leading-snug'
          }`}
          lang={language}
        >
          {displayName}
        </h3>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-gold/20 pt-3.5">
            <span className="text-xs font-medium text-cocoa-muted">
              {t.sweets.callForPrice}
            </span>

            <div className="flex shrink-0 items-center gap-1.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp enquiry for ${item.name}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold/35 bg-cream-light text-burgundy transition-colors hover:border-burgundy/40 hover:bg-cream"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <a
                href={BUSINESS.primaryPhone.telHref}
                className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-3.5 py-2 text-xs font-medium text-surface shadow-xs transition-all duration-200 hover:bg-burgundy-dark"
              >
                <Phone className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
                <span>{t.sweets.enquireNow}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function SweetGallery() {
  const { t, language } = useLanguage();

  return (
    <section id="our-sweets" className="bg-cream py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold-dark uppercase">
            {t.sweets.eyebrow}
          </p>
          <h2
            className={`mt-3 font-semibold text-burgundy sm:text-4xl lg:text-[2.75rem] ${
              language === 'te' ? 'text-2xl leading-[1.3]' : 'font-serif text-3xl leading-[1.16]'
            }`}
            lang={language}
          >
            {t.sweets.heading}
          </h2>
          <GoldDivider className="my-5" />
          <p className="text-base leading-relaxed text-cocoa-muted sm:text-lg">
            {t.sweets.subheading}
          </p>
        </div>

        {/* Calm factual notice */}
        <div className="mx-auto mt-7 flex max-w-3xl items-start gap-2.5 rounded-2xl border border-gold/30 bg-surface/85 px-4 py-3 text-left text-xs leading-relaxed text-cocoa-muted sm:items-center sm:text-center">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark sm:mt-0" aria-hidden="true" />
          <p>{t.sweets.provisionalNotice}</p>
        </div>

        {/* ONE Continuous Unified Product Gallery — All 49 Products, Zero Categories */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {MENU_ITEMS.map((item, index) => (
            <MenuCard key={item.id} item={item} index={index} />
          ))}
        </div>

        {/* Section Bottom Conversion Strip */}
        <div className="mt-16 rounded-[2rem] border border-gold/30 bg-surface/85 px-6 py-9 text-center shadow-[var(--shadow-card)] sm:px-10">
          <p className="font-serif text-xl font-semibold text-burgundy sm:text-2xl">
            {t.sweets.ctaButton}
          </p>
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={BUSINESS.primaryPhone.telHref}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-burgundy px-7 py-3.5 text-sm font-medium text-surface shadow-[0_12px_26px_-14px_rgba(100,30,40,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-burgundy-dark sm:w-auto"
            >
              <Phone className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
              <span>{BUSINESS.primaryPhone.display}</span>
            </a>

            <a
              href={BUSINESS.secondaryPhone.telHref}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-burgundy/25 bg-cream-light px-7 py-3.5 text-sm font-medium text-burgundy transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-cream sm:w-auto"
            >
              <Phone className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
              <span>{BUSINESS.secondaryPhone.display}</span>
            </a>
          </div>
          <p className="mt-3 text-xs text-cocoa-muted">
            {t.sweets.primaryLineLabel} {BUSINESS.primaryPhone.display} &middot;{' '}
            {t.sweets.secondaryLinePrefix} {BUSINESS.secondaryPhone.display}
          </p>
        </div>
      </div>
    </section>
  );
}
