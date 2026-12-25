import { useState } from 'react';
import { Check, ImageOff, Info, Phone, ShoppingBag } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { useStore } from '../context/StoreContext';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';
import type { CatalogProduct, WeightUnit } from '../types/phase2';
import { getDisplayProductName } from '../utils/productDisplay';
import {
  computeDiscountPercent,
  formatInr,
  formatPricePerKg,
  formatWeight,
  getWeightPricing,
  parseToGrams,
} from '../utils/quantity';
import { GoldDivider } from './BrandEmblem';

const PRESET_WEIGHTS = [
  { labelEn: '250 g', labelTe: '250 గ్రా.', grams: 250 },
  { labelEn: '500 g', labelTe: '500 గ్రా.', grams: 500 },
  { labelEn: '1 kg', labelTe: '1 కిలో', grams: 1000 },
] as const;

function MenuCard({ product, index }: { product: CatalogProduct; index: number }) {
  const { t, language } = useLanguage();
  const { addToCart } = useStore();
  const { ref, visible } = useReveal<HTMLElement>(0.05);

  const [selectedGrams, setSelectedGrams] = useState<number>(500);
  const [customMode, setCustomMode] = useState(false);
  const [customValue, setCustomValue] = useState('750');
  const [customUnit, setCustomUnit] = useState<WeightUnit>('g');
  const [qtyError, setQtyError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  const isPackageType = product.productType === 'box' || product.productType === 'packet';
  const availableOptions = (product.options || []).filter((o) => o.isAvailable);
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    availableOptions[0]?.id || ''
  );
  const [packageQty, setPackageQty] = useState<number>(1);

  const activeOption =
    availableOptions.find((o) => o.id === selectedOptionId) || availableOptions[0];

  const baseName = t.sweets.itemNames[product.id] ?? product.name;
  const displayName = getDisplayProductName(baseName, product.productType);
  const delayMs = (index % 8) * 50;
  const activeGrams = customMode
    ? parseToGrams(customValue, customUnit) ?? selectedGrams
    : selectedGrams;

  const normalPricing = getWeightPricing(product, activeGrams);
  const packageDiscount = activeOption
    ? computeDiscountPercent(activeOption.originalPrice, activeOption.sellingPrice)
    : 0;
  const activeSellingPrice = isPackageType
    ? activeOption?.sellingPrice && activeOption.sellingPrice > 0
      ? activeOption.sellingPrice
      : null
    : normalPricing.sellingPrice;
  const activeOriginalPrice = isPackageType
    ? packageDiscount > 0
      ? activeOption?.originalPrice ?? null
      : null
    : normalPricing.originalPrice;
  const activeDiscountPercent = isPackageType ? packageDiscount : normalPricing.discountPercent;
  const priceLabel = isPackageType ? '₹XXXX' : formatPricePerKg(product);

  const handleAdd = () => {
    if (!product.isAvailable) return;
    if (isPackageType) {
      if (!activeOption) return;
      addToCart(product.id, 1000, activeOption.id, packageQty);
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1400);
      return;
    }

    let grams = selectedGrams;
    if (customMode) {
      const parsed = parseToGrams(customValue, customUnit);
      if (parsed === null) {
        setQtyError(t.phase2.invalidQty);
        return;
      }
      grams = parsed;
      setSelectedGrams(parsed);
    }
    setQtyError(null);
    addToCart(product.id, grams);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`menu-card-reveal group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-gold/20 bg-surface shadow-[var(--shadow-card)] hover:border-gold/55 hover:shadow-[var(--shadow-card-hover)] ${
        visible ? 'is-visible' : ''
      }`}
    >
      {/* 4:3 Product Image / Placeholder */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-light">
        {product.image && !product.isPlaceholder ? (
          <img
            src={product.image}
            alt={displayName}
            width={640}
            height={480}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 ${
              !product.isAvailable ? 'opacity-65 grayscale-[35%]' : ''
            }`}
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
          </div>
        )}

        {!product.isAvailable && (
          <span className="absolute top-3 left-3 rounded-full bg-cocoa/85 px-3 py-1 text-[11px] font-semibold text-cream backdrop-blur-xs">
            {t.phase2.outOfStock}
          </span>
        )}
        {product.isAvailable && activeDiscountPercent > 0 && (
          <span className="absolute top-3 right-3 rounded-full bg-burgundy px-3 py-1 text-[11px] font-bold tracking-wide text-gold-soft shadow-xs">
            {activeDiscountPercent}% OFF
          </span>
        )}
      </div>

      {/* Card Body */}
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

        {product.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-cocoa-muted">
            {product.description}
          </p>
        )}

        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
          {activeSellingPrice !== null ? (
            <>
              {activeOriginalPrice !== null && activeDiscountPercent > 0 && (
                <span className="text-xs text-cocoa-muted line-through">
                  {formatInr(activeOriginalPrice)}
                </span>
              )}
              <span className="text-sm font-bold text-burgundy">
                {formatInr(activeSellingPrice)}
              </span>
              <span className="text-[11px] text-cocoa-muted">
                / {isPackageType ? activeOption?.optionName : formatWeight(activeGrams, language)}
              </span>
              {activeDiscountPercent > 0 && (
                <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-bold text-burgundy">
                  {activeDiscountPercent}% OFF
                </span>
              )}
            </>
          ) : (
            <span className="text-sm font-semibold text-gold-dark">{priceLabel}</span>
          )}
        </div>

        {/* Option / Weight Selector */}
        {isPackageType ? (
          <div className="mt-3.5 space-y-2.5">
            {availableOptions.length > 0 ? (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {availableOptions.map((opt) => {
                    const active = activeOption?.id === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!product.isAvailable}
                        onClick={() => setSelectedOptionId(opt.id)}
                        className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-50 ${
                          active
                            ? 'border-burgundy bg-burgundy text-surface'
                            : 'border-gold/35 bg-cream-light text-cocoa hover:border-burgundy/40'
                        }`}
                      >
                        {opt.optionName}
                        {opt.description ? ` (${opt.description})` : ''}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-cocoa-muted">Qty:</span>
                  <div className="inline-flex items-center rounded-full border border-gold/35 bg-cream-light">
                    <button
                      type="button"
                      onClick={() => setPackageQty((q) => Math.max(1, q - 1))}
                      className="cursor-pointer px-2.5 py-0.5 font-bold text-burgundy"
                    >
                      -
                    </button>
                    <span className="px-2 font-semibold">{packageQty}</span>
                    <button
                      type="button"
                      onClick={() => setPackageQty((q) => Math.min(50, q + 1))}
                      className="cursor-pointer px-2.5 py-0.5 font-bold text-burgundy"
                    >
                      +
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-cocoa-muted">Options coming soon</p>
            )}
          </div>
        ) : (
          <div className="mt-3.5 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {PRESET_WEIGHTS.map((preset) => {
              const active = !customMode && selectedGrams === preset.grams;
              return (
                <button
                  key={preset.grams}
                  type="button"
                  disabled={!product.isAvailable}
                  onClick={() => {
                    setCustomMode(false);
                    setSelectedGrams(preset.grams);
                    setQtyError(null);
                  }}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    active
                      ? 'border-burgundy bg-burgundy text-surface'
                      : 'border-gold/35 bg-cream-light text-cocoa hover:border-burgundy/40'
                  }`}
                >
                  {language === 'te' ? preset.labelTe : preset.labelEn}
                </button>
              );
            })}
            <button
              type="button"
              disabled={!product.isAvailable}
              onClick={() => {
                setCustomMode((prev) => !prev);
                setQtyError(null);
              }}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                customMode
                  ? 'border-burgundy bg-burgundy text-surface'
                  : 'border-gold/35 bg-cream-light text-cocoa hover:border-burgundy/40'
              }`}
            >
              {t.phase2.customQty}
            </button>
          </div>

          {customMode && (
            <div className="flex items-center gap-1.5 pt-0.5">
              <input
                type="number"
                min={customUnit === 'kg' ? 0.05 : 50}
                max={customUnit === 'kg' ? 50 : 50000}
                step={customUnit === 'kg' ? 0.25 : 50}
                value={customValue}
                onChange={(e) => {
                  setCustomValue(e.target.value);
                  setQtyError(null);
                }}
                aria-label={t.phase2.customQty}
                className="w-20 rounded-lg border border-gold/40 bg-cream-light px-2.5 py-1 text-xs text-cocoa focus:border-burgundy focus:outline-none"
              />
              <select
                value={customUnit}
                onChange={(e) => {
                  const next = e.target.value as WeightUnit;
                  setCustomUnit(next);
                  setCustomValue(next === 'kg' ? '1.5' : '350');
                  setQtyError(null);
                }}
                aria-label="Weight unit"
                className="rounded-lg border border-gold/40 bg-cream-light px-2 py-1 text-xs text-cocoa focus:border-burgundy focus:outline-none"
              >
                <option value="g">{t.phase2.grams}</option>
                <option value="kg">{t.phase2.kilograms}</option>
              </select>
            </div>
          )}

          {qtyError && <p className="text-[11px] font-medium text-burgundy">{qtyError}</p>}
        </div>
        )}

        {/* Add to Cart Button */}
        <div className="mt-auto pt-4">
          <button
            type="button"
            disabled={!product.isAvailable || (isPackageType && availableOptions.length === 0)}
            onClick={handleAdd}
            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:bg-cocoa-light/30 disabled:text-cocoa-muted ${
              justAdded
                ? 'bg-gold-dark text-surface'
                : 'bg-burgundy text-surface shadow-xs hover:bg-burgundy-dark'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {t.phase2.added} (
                  {isPackageType
                    ? `${activeOption?.optionName || ''} × ${packageQty}`
                    : formatWeight(selectedGrams, language)}
                  )
                </span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
                <span>{product.isAvailable ? t.phase2.addToCart : t.phase2.outOfStock}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function SweetGallery() {
  const { t, language } = useLanguage();
  const { products } = useStore();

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
          {products.map((product, index) => (
            <MenuCard key={product.id} product={product} index={index} />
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
