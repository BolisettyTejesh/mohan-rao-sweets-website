import { useState } from 'react';
import { ImageOff, Info, Phone } from 'lucide-react';
import { BUSINESS } from '../config/business';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategoryId,
  type MenuItem,
} from '../data/menu';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandEmblem, GoldDivider } from './BrandEmblem';

type FilterValue = 'all' | MenuCategoryId;

function MenuCard({ item, categoryLabel }: { item: MenuItem; categoryLabel: string }) {
  const { t, language } = useLanguage();
  const displayName = t.sweets.itemNames[item.id] ?? item.name;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-gold/20 bg-surface shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-[var(--shadow-card-hover)]">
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
            className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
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

      {/* Card Body — localized product name in English or Telugu */}
      <div className="flex flex-1 flex-col p-5">
        <span className="text-[10px] font-semibold tracking-[0.14em] text-gold-dark uppercase">
          {categoryLabel}
        </span>

        <h3
          className={`mt-1.5 font-semibold text-burgundy ${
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
            <a
              href={BUSINESS.primaryPhone.telHref}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-burgundy px-3.5 py-2 text-xs font-medium text-surface shadow-xs transition-all duration-200 hover:bg-burgundy-dark"
            >
              <Phone className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
              <span>{t.sweets.enquireNow}</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

export function SweetGallery() {
  const { t, language } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');

  const handleFilterClick = (value: FilterValue) => {
    setActiveFilter(value);
  };

  const visibleCategories =
    activeFilter === 'all'
      ? MENU_CATEGORIES
      : MENU_CATEGORIES.filter((cat) => cat.id === activeFilter);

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

        {/* Category Filter Buttons */}
        <div
          className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
          role="tablist"
          aria-label={t.sweets.eyebrow}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'all'}
            onClick={() => handleFilterClick('all')}
            className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 sm:text-sm ${
              activeFilter === 'all'
                ? 'border-burgundy bg-burgundy text-surface shadow-[0_10px_22px_-12px_rgba(100,30,40,0.6)]'
                : 'border-gold/35 bg-surface text-cocoa hover:border-burgundy/40 hover:text-burgundy'
            }`}
          >
            {t.sweets.allFilterLabel}{' '}
            <span
              className={`ml-1 text-[11px] ${
                activeFilter === 'all' ? 'text-gold-soft' : 'text-cocoa-light'
              }`}
            >
              ({MENU_ITEMS.length})
            </span>
          </button>

          {MENU_CATEGORIES.map((category) => {
            const count = MENU_ITEMS.filter((item) => item.categoryId === category.id).length;
            const isSelected = activeFilter === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleFilterClick(category.id)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 sm:text-sm ${
                  isSelected
                    ? 'border-burgundy bg-burgundy text-surface shadow-[0_10px_22px_-12px_rgba(100,30,40,0.6)]'
                    : 'border-gold/35 bg-surface text-cocoa hover:border-burgundy/40 hover:text-burgundy'
                }`}
              >
                {t.sweets.menuCategories[category.labelKey]}{' '}
                <span
                  className={`ml-1 text-[11px] ${
                    isSelected ? 'text-gold-soft' : 'text-cocoa-light'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Smooth-scroll category jump links when viewing All */}
        {activeFilter === 'all' && (
          <nav
            aria-label={t.sweets.jumpToLabel}
            className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-cocoa-muted"
          >
            <span className="font-medium text-cocoa-light">{t.sweets.jumpToLabel}</span>
            {MENU_CATEGORIES.map((category) => (
              <a
                key={category.id}
                href={`#menu-${category.id}`}
                className="underline decoration-gold/50 underline-offset-4 transition-colors hover:text-burgundy hover:decoration-burgundy"
              >
                {t.sweets.menuCategories[category.labelKey]}
              </a>
            ))}
          </nav>
        )}

        {/* Categorized Product Grids */}
        <div className="mt-12 space-y-16">
          {visibleCategories.map((category) => {
            const items = MENU_ITEMS.filter((item) => item.categoryId === category.id);
            const categoryLabel = t.sweets.menuCategories[category.labelKey];

            return (
              <div key={category.id} id={`menu-${category.id}`} className="scroll-mt-28">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-gold/30 pb-4">
                  <div className="flex items-center gap-3">
                    <BrandEmblem className="h-6 w-6 shrink-0 text-gold" />
                    <h3 className="font-serif text-2xl font-semibold text-burgundy sm:text-[1.75rem]">
                      {categoryLabel}
                    </h3>
                  </div>
                  <span className="rounded-full border border-gold/30 bg-surface px-3 py-1 text-xs font-medium text-cocoa-muted">
                    {items.length} {t.sweets.itemCountSuffix}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {items.map((item) => (
                    <MenuCard key={item.id} item={item} categoryLabel={categoryLabel} />
                  ))}
                </div>
              </div>
            );
          })}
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
