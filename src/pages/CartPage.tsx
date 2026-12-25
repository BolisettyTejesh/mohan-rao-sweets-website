import { useState } from 'react';
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../i18n/LanguageContext';
import type { WeightUnit } from '../types/phase2';
import { getDisplayProductName } from '../utils/productDisplay';
import {
  formatInr,
  formatPricePerKg,
  formatWeight,
  getCartEntryPricing,
  parseToGrams,
} from '../utils/quantity';

export function CartPage() {
  const { t, language } = useLanguage();
  const {
    enrichedCart,
    cartSummary,
    setItemQuantity,
    removeFromCart,
    clearCart,
    navigate,
  } = useStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [customVal, setCustomVal] = useState('500');
  const [customUnit, setCustomUnit] = useState<WeightUnit>('g');
  const [qtyError, setQtyError] = useState<string | null>(null);

  return (
    <section className="min-h-[70vh] bg-cream py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-10">
        <button
          type="button"
          onClick={() => navigate('/#our-sweets')}
          className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-burgundy hover:text-gold-dark"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.phase2.continueShopping}</span>
        </button>

        <h1 className="mt-4 font-serif text-3xl font-semibold text-burgundy sm:text-4xl">
          {t.phase2.cartTitle}
        </h1>

        <div className="mt-4 rounded-2xl border border-gold/35 bg-surface/90 px-5 py-3.5 text-xs font-medium text-burgundy">
          <strong>{t.phase2.pickupOnlyBannerTitle}:</strong> {t.phase2.pickupOnlyBannerBody}
        </div>

        {enrichedCart.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-gold/25 bg-surface p-12 text-center shadow-[var(--shadow-card)]">
            <ShoppingBag className="mx-auto h-10 w-10 text-gold-dark" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-burgundy">
              {t.phase2.cartEmptyTitle}
            </h2>
            <p className="mt-2 text-sm text-cocoa-muted">{t.phase2.cartEmptyBody}</p>
            <button
              type="button"
              onClick={() => navigate('/#our-sweets')}
              className="mt-6 cursor-pointer rounded-full bg-burgundy px-7 py-3 text-sm font-medium text-surface hover:bg-burgundy-dark"
            >
              {t.phase2.continueShopping}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {enrichedCart.map((entry) => {
                const { product, quantityGrams, optionId, quantity = 1 } = entry;
                const baseName = t.sweets.itemNames[product.id] ?? product.name;
                const displayName = getDisplayProductName(baseName, product.productType);
                const pricing = getCartEntryPricing(product, entry);
                const isPackage = product.productType === 'box' || product.productType === 'packet';
                const lineAmount = pricing.lineSellingTotal;
                const isEditing = !isPackage && editingId === product.id;

                return (
                  <div
                    key={`${product.id}:${optionId || ''}`}
                    className="flex flex-col gap-4 rounded-2xl border border-gold/25 bg-surface p-5 shadow-xs sm:flex-row sm:items-center"
                  >
                    <div className="h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-cream-light">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={displayName}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h2 className="font-serif text-lg font-semibold text-burgundy">
                            {displayName}
                          </h2>
                          <p className="text-xs font-medium text-gold-dark">
                            {isPackage
                              ? `${pricing.optionLabel || 'Option'}${
                                  pricing.unitSellingPrice !== null
                                    ? ` · ${formatInr(pricing.unitSellingPrice)}`
                                    : ' · ₹XXXX'
                                }`
                              : formatPricePerKg(product)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id, optionId)}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs text-cocoa-muted hover:text-burgundy"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{t.phase2.remove}</span>
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="inline-flex items-center rounded-full border border-gold/35 bg-cream-light">
                            <button
                              type="button"
                              onClick={() =>
                                isPackage
                                  ? quantity <= 1
                                    ? removeFromCart(product.id, optionId)
                                    : setItemQuantity(product.id, 1000, optionId, quantity - 1)
                                  : quantityGrams <= 250
                                    ? removeFromCart(product.id)
                                    : setItemQuantity(product.id, quantityGrams - 250)
                              }
                              className="cursor-pointer px-3 py-1.5 text-cocoa hover:text-burgundy"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-3 text-xs font-semibold text-cocoa">
                              {isPackage ? quantity : formatWeight(quantityGrams, language)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                isPackage
                                  ? setItemQuantity(product.id, 1000, optionId, quantity + 1)
                                  : setItemQuantity(product.id, quantityGrams + 250)
                              }
                              className="cursor-pointer px-3 py-1.5 text-cocoa hover:text-burgundy"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {!isPackage && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(isEditing ? null : product.id);
                                setCustomVal(String(quantityGrams));
                                setCustomUnit('g');
                                setQtyError(null);
                              }}
                              className="cursor-pointer text-xs font-medium text-burgundy underline decoration-gold/60 underline-offset-4"
                            >
                              {t.phase2.customQty}
                            </button>
                          )}
                        </div>

                        <p className="text-sm font-semibold text-burgundy">
                          {lineAmount !== null ? formatInr(lineAmount) : t.phase2.pricePending}
                        </p>
                      </div>

                      {isEditing && (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            value={customVal}
                            onChange={(e) => {
                              setCustomVal(e.target.value);
                              setQtyError(null);
                            }}
                            className="w-24 rounded-lg border border-gold/40 bg-cream-light px-3 py-1.5 text-xs"
                          />
                          <select
                            value={customUnit}
                            onChange={(e) => setCustomUnit(e.target.value as WeightUnit)}
                            className="rounded-lg border border-gold/40 bg-cream-light px-2.5 py-1.5 text-xs"
                          >
                            <option value="g">{t.phase2.grams}</option>
                            <option value="kg">{t.phase2.kilograms}</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              const grams = parseToGrams(customVal, customUnit);
                              if (grams === null) {
                                setQtyError(t.phase2.invalidQty);
                                return;
                              }
                              setItemQuantity(product.id, grams);
                              setEditingId(null);
                            }}
                            className="cursor-pointer rounded-full bg-burgundy px-3.5 py-1.5 text-xs font-medium text-surface"
                          >
                            {t.phase2.apply}
                          </button>
                          {qtyError && <span className="text-xs text-burgundy">{qtyError}</span>}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={clearCart}
                className="cursor-pointer text-xs font-medium text-cocoa-muted underline hover:text-burgundy"
              >
                {t.phase2.clearCart}
              </button>
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-3xl border border-gold/30 bg-surface p-6 shadow-[var(--shadow-card)]">
                {!cartSummary.allPricesConfigured && (
                  <p className="mb-4 rounded-xl border border-gold/35 bg-cream-light px-3 py-2 text-center text-xs font-semibold text-burgundy">
                    {t.phase2.testOrderBadge}
                  </p>
                )}

                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-cocoa-muted">{t.phase2.subtotal}</span>
                    <span className="font-semibold text-cocoa">
                      {cartSummary.subtotal !== null
                        ? formatInr(cartSummary.subtotal)
                        : t.phase2.pricePending}
                    </span>
                  </div>
                  {cartSummary.discountAmount !== null && cartSummary.discountAmount > 0 && (
                    <div className="flex justify-between text-xs text-gold-dark">
                      <span>{t.phase2.discount}</span>
                      <span>-{formatInr(cartSummary.discountAmount)}</span>
                    </div>
                  )}
                  {cartSummary.gstAmount !== null && cartSummary.gstAmount > 0 && (
                    <div className="flex justify-between text-xs text-cocoa-muted">
                      <span>{t.phase2.gst}</span>
                      <span>{formatInr(cartSummary.gstAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-gold/25 pt-3 text-base font-semibold text-burgundy">
                    <span>{t.phase2.finalTotal}</span>
                    <span>
                      {cartSummary.finalTotal !== null
                        ? formatInr(cartSummary.finalTotal)
                        : t.phase2.pricePending}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="mt-6 w-full cursor-pointer rounded-full bg-burgundy px-6 py-3.5 text-sm font-medium text-surface shadow-sm hover:bg-burgundy-dark"
                >
                  {t.phase2.proceedToCheckout}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
