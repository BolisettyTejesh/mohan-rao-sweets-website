import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ImageOff, ListOrdered, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../i18n/LanguageContext';
import { TRANSLATIONS } from '../i18n/translations';
import type { CatalogProduct, WeightUnit } from '../types/phase2';
import {
  getDisplayProductName,
  getHighestActiveSellingPrice,
  getLowestActiveSellingPrice,
} from '../utils/productDisplay';
import {
  computeDiscountPercent,
  formatInr,
  formatPricePerKg,
  formatWeight,
  getWeightPricing,
  parseToGrams,
} from '../utils/quantity';

const PRESET_WEIGHTS = [
  { labelEn: '250 g', labelTe: '250 గ్రా.', grams: 250 },
  { labelEn: '500 g', labelTe: '500 గ్రా.', grams: 500 },
  { labelEn: '1 kg', labelTe: '1 కిలో', grams: 1000 },
] as const;

export function QuickMenu() {
  const { t, language } = useLanguage();
  const { products, addToCart, drawerOpen, setDrawerOpen, cartCount, routePath } = useStore();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null);

  // Selection state when a product is opened inside Quick Menu
  const [selectedGrams, setSelectedGrams] = useState<number>(500);
  const [customMode, setCustomMode] = useState(false);
  const [customValue, setCustomValue] = useState('750');
  const [customUnit, setCustomUnit] = useState<WeightUnit>('g');
  const [qtyError, setQtyError] = useState<string | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [packageQty, setPackageQty] = useState<number>(1);
  const [justAdded, setJustAdded] = useState(false);

  // Lock body scroll while Quick Menu is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const availableProducts = useMemo(
    () => products.filter((p) => p.isAvailable && !p.isArchived),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return availableProducts;
    return availableProducts.filter((p) => {
      const enName = getDisplayProductName(p.name, p.productType).toLowerCase();
      const teBase = TRANSLATIONS.te.sweets.itemNames[p.id] ?? p.name;
      const teName = getDisplayProductName(teBase, p.productType).toLowerCase();
      return enName.includes(q) || teName.includes(q);
    });
  }, [availableProducts, search]);

  const openProductDetail = (p: CatalogProduct) => {
    setSelectedProduct(p);
    setSelectedGrams(500);
    setCustomMode(false);
    setCustomValue('750');
    setCustomUnit('g');
    setQtyError(null);
    setJustAdded(false);
    const firstOpt = (p.options || []).find((o) => o.isAvailable);
    setSelectedOptionId(firstOpt?.id || '');
    setPackageQty(1);
  };

  if (routePath !== '/') return null;

  const formatSummaryPrice = (p: CatalogProduct): string => {
    const low = getLowestActiveSellingPrice(p);
    const high = getHighestActiveSellingPrice(p);
    if (low === null || high === null) return '₹XXXX';
    if (low === high) return formatInr(low);
    return `${formatInr(low)} – ${formatInr(high)}`;
  };

  const renderDetail = (product: CatalogProduct) => {
    const isPackageType = product.productType === 'box' || product.productType === 'packet';
    const availableOptions = (product.options || []).filter((o) => o.isAvailable);
    const activeOption =
      availableOptions.find((o) => o.id === selectedOptionId) || availableOptions[0];

    const baseName = t.sweets.itemNames[product.id] ?? product.name;
    const displayName = getDisplayProductName(baseName, product.productType);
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

    const handleAdd = () => {
      if (isPackageType) {
        if (!activeOption) return;
        addToCart(product.id, 1000, activeOption.id, packageQty);
        setJustAdded(true);
        window.setTimeout(() => setJustAdded(false), 1600);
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
      window.setTimeout(() => setJustAdded(false), 1600);
    };

    return (
      <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
        <button
          type="button"
          onClick={() => setSelectedProduct(null)}
          className="mb-3 inline-flex w-fit cursor-pointer items-center gap-1.5 text-xs font-semibold text-burgundy"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{language === 'te' ? 'మెనూకు తిరిగి వెళ్ళండి' : 'Back to Quick Menu'}</span>
        </button>

        <div className="overflow-hidden rounded-2xl border border-gold/30 bg-surface shadow-xs">
          <div className="relative aspect-[4/3] w-full bg-cream-light">
            {product.image && !product.isPlaceholder ? (
              <img
                src={product.image}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-gold-dark">
                <ImageOff className="h-8 w-8" />
              </div>
            )}
            {activeDiscountPercent > 0 && (
              <span className="absolute top-3 right-3 rounded-full bg-burgundy px-3 py-1 text-xs font-bold text-gold-soft">
                {activeDiscountPercent}% OFF
              </span>
            )}
          </div>

          <div className="p-4">
            <h3 className="font-serif text-xl font-bold text-burgundy">{displayName}</h3>
            {product.description && (
              <p className="mt-1 text-xs leading-relaxed text-cocoa-muted">
                {product.description}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-baseline gap-2">
              {activeSellingPrice !== null ? (
                <>
                  {activeOriginalPrice !== null && activeDiscountPercent > 0 && (
                    <span className="text-xs text-cocoa-muted line-through">
                      {formatInr(activeOriginalPrice)}
                    </span>
                  )}
                  <span className="text-lg font-bold text-burgundy">
                    {formatInr(activeSellingPrice)}
                  </span>
                  <span className="text-xs text-cocoa-muted">
                    / {isPackageType ? activeOption?.optionName : formatWeight(activeGrams, language)}
                  </span>
                </>
              ) : (
                <span className="text-sm font-semibold text-gold-dark">
                  {isPackageType ? '₹XXXX' : formatPricePerKg(product)}
                </span>
              )}
            </div>

            {isPackageType ? (
              <div className="mt-4 space-y-3">
                {availableOptions.length > 0 ? (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {availableOptions.map((opt) => {
                        const active = activeOption?.id === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSelectedOptionId(opt.id)}
                            className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium ${
                              active
                                ? 'border-burgundy bg-burgundy text-surface'
                                : 'border-gold/35 bg-cream-light text-cocoa'
                            }`}
                          >
                            {opt.optionName}
                            {opt.description ? ` (${opt.description})` : ''}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-semibold text-cocoa">Qty:</span>
                      <div className="inline-flex items-center rounded-full border border-gold/40 bg-cream-light">
                        <button
                          type="button"
                          onClick={() => setPackageQty((q) => Math.max(1, q - 1))}
                          className="cursor-pointer px-3 py-1 font-bold text-burgundy"
                        >
                          -
                        </button>
                        <span className="px-2.5 font-semibold">{packageQty}</span>
                        <button
                          type="button"
                          onClick={() => setPackageQty((q) => Math.min(50, q + 1))}
                          className="cursor-pointer px-3 py-1 font-bold text-burgundy"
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
              <div className="mt-4 space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  {PRESET_WEIGHTS.map((preset) => {
                    const active = !customMode && selectedGrams === preset.grams;
                    return (
                      <button
                        key={preset.grams}
                        type="button"
                        onClick={() => {
                          setCustomMode(false);
                          setSelectedGrams(preset.grams);
                          setQtyError(null);
                        }}
                        className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium ${
                          active
                            ? 'border-burgundy bg-burgundy text-surface'
                            : 'border-gold/35 bg-cream-light text-cocoa'
                        }`}
                      >
                        {language === 'te' ? preset.labelTe : preset.labelEn}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setCustomMode((prev) => !prev);
                      setQtyError(null);
                    }}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium ${
                      customMode
                        ? 'border-burgundy bg-burgundy text-surface'
                        : 'border-gold/35 bg-cream-light text-cocoa'
                    }`}
                  >
                    {t.phase2.customQty}
                  </button>
                </div>

                {customMode && (
                  <div className="flex items-center gap-2">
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
                      className="w-24 rounded-xl border border-gold/40 bg-cream-light px-3 py-1.5 text-xs"
                    />
                    <select
                      value={customUnit}
                      onChange={(e) => {
                        const next = e.target.value as WeightUnit;
                        setCustomUnit(next);
                        setCustomValue(next === 'kg' ? '1.5' : '350');
                        setQtyError(null);
                      }}
                      className="rounded-xl border border-gold/40 bg-cream-light px-2.5 py-1.5 text-xs"
                    >
                      <option value="g">{t.phase2.grams}</option>
                      <option value="kg">{t.phase2.kilograms}</option>
                    </select>
                  </div>
                )}

                {qtyError && <p className="text-xs font-medium text-burgundy">{qtyError}</p>}
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                disabled={isPackageType && availableOptions.length === 0}
                onClick={handleAdd}
                className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold transition-colors disabled:opacity-50 ${
                  justAdded ? 'bg-gold-dark text-surface' : 'bg-burgundy text-surface'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{t.phase2.added}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4 text-gold-soft" />
                    <span>{t.phase2.addToCart}</span>
                  </>
                )}
              </button>

              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setDrawerOpen(true);
                  }}
                  className="w-full cursor-pointer rounded-full border border-burgundy/30 bg-cream-light py-2.5 text-xs font-semibold text-burgundy"
                >
                  {language === 'te'
                    ? `కార్ట్ చూడండి (${cartCount})`
                    : `View Cart (${cartCount})`}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Floating Mobile Quick Menu Button (hidden on desktop md+ and when CartDrawer is open) */}
      {!drawerOpen && !open && (
        <button
          type="button"
          onClick={() => {
            setSelectedProduct(null);
            setOpen(true);
          }}
          style={{ bottom: 'calc(4.75rem + env(safe-area-inset-bottom, 0px))' }}
          className="fixed right-4 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold/60 bg-burgundy px-4 py-3 text-xs font-semibold text-surface shadow-lg transition-transform duration-200 active:scale-95 print:hidden md:hidden"
          aria-label={language === 'te' ? 'త్వరిత మెనూ' : 'Quick Menu'}
        >
          <ListOrdered className="h-4 w-4 text-gold-soft" aria-hidden="true" />
          <span>{language === 'te' ? 'త్వరిత మెనూ' : 'Quick Menu'}</span>
        </button>
      )}

      {/* Mobile Full-Screen Quick Menu Sheet */}
      {open && (
        <div
          className="fixed inset-0 z-[85] flex flex-col bg-cream print:hidden md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={language === 'te' ? 'త్వరిత మెనూ' : 'Quick Menu'}
        >
          {/* Sheet Header */}
          <div className="flex items-center justify-between border-b border-gold/30 bg-burgundy px-4 py-3.5 text-surface">
            <div className="flex items-center gap-2">
              <ListOrdered className="h-5 w-5 text-gold-soft" aria-hidden="true" />
              <h2 className="font-serif text-lg font-bold">
                {language === 'te' ? 'త్వరిత మెనూ' : 'Quick Menu'}
              </h2>
              <span className="rounded-full bg-gold/25 px-2 py-0.5 text-[11px] font-semibold text-gold-soft">
                {availableProducts.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setDrawerOpen(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-gold px-3 py-1.5 text-xs font-bold text-burgundy"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>{cartCount}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Quick Menu"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-burgundy-dark text-surface"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {selectedProduct ? (
            renderDetail(selectedProduct)
          ) : (
            <>
              {/* Search Bar */}
              <div className="border-b border-gold/25 bg-surface px-4 py-3">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold-dark"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={
                      language === 'te'
                        ? 'స్వీట్ లేదా హాట్ పేరుతో వెతకండి...'
                        : 'Search sweets or snacks (English / తెలుగు)...'
                    }
                    className="w-full rounded-full border border-gold/40 bg-cream-light py-2.5 pr-4 pl-10 text-sm text-cocoa focus:border-burgundy focus:outline-none"
                  />
                </div>
              </div>

              {/* Continuous Compact Product List */}
              <div className="flex-1 overflow-y-auto px-3 py-3">
                {filteredProducts.length === 0 ? (
                  <p className="py-12 text-center text-sm text-cocoa-muted">
                    {language === 'te' ? 'వస్తువులు కనబడలేదు.' : 'No matching items found.'}
                  </p>
                ) : (
                  <ul className="space-y-2.5 pb-6">
                    {filteredProducts.map((p) => {
                      const baseName = t.sweets.itemNames[p.id] ?? p.name;
                      const displayName = getDisplayProductName(baseName, p.productType);
                      const priceText = formatSummaryPrice(p);

                      return (
                        <li
                          key={p.id}
                          onClick={() => openProductDetail(p)}
                          className="flex cursor-pointer items-center gap-3 rounded-2xl border border-gold/25 bg-surface p-2.5 shadow-xs active:bg-cream-light"
                        >
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-cream-light">
                            {p.image && !p.isPlaceholder ? (
                              <img
                                src={p.image}
                                alt={displayName}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-gold-dark">
                                <ImageOff className="h-4 w-4" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p
                              className="text-sm font-semibold leading-snug text-burgundy"
                              lang={language}
                            >
                              {displayName}
                            </p>
                            <p className="mt-0.5 text-xs font-semibold text-gold-dark">
                              {priceText}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openProductDetail(p);
                            }}
                            className="shrink-0 cursor-pointer rounded-full bg-burgundy px-3.5 py-2 text-xs font-semibold text-surface"
                          >
                            {language === 'te' ? 'ఎంచుకోండి' : 'Select'}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
