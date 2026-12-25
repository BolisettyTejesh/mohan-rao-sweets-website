import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../i18n/LanguageContext';
import { getDisplayProductName } from '../utils/productDisplay';
import { formatInr, formatPricePerKg, formatWeight, getCartEntryPricing } from '../utils/quantity';

export function CartDrawer() {
  const { t, language } = useLanguage();
  const {
    drawerOpen,
    setDrawerOpen,
    enrichedCart,
    cartSummary,
    setItemQuantity,
    removeFromCart,
    clearCart,
    navigate,
  } = useStore();

  if (!drawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-end bg-cocoa/45 backdrop-blur-xs print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t.phase2.cartTitle}
      onClick={() => setDrawerOpen(false)}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-cream shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gold/30 bg-surface px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-burgundy" aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold text-burgundy">
              {t.phase2.cartTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close cart"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-gold/30 text-cocoa hover:bg-cream"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Pickup-Only Notice */}
        <div className="border-b border-gold/25 bg-burgundy/5 px-6 py-2.5 text-xs font-medium text-burgundy">
          {t.phase2.pickupOnlyBannerTitle}
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {enrichedCart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-gold-dark shadow-xs">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-semibold text-burgundy">
                {t.phase2.cartEmptyTitle}
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-cocoa-muted">
                {t.phase2.cartEmptyBody}
              </p>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/#our-sweets');
                }}
                className="mt-5 cursor-pointer rounded-full bg-burgundy px-6 py-2.5 text-xs font-medium text-surface hover:bg-burgundy-dark"
              >
                {t.phase2.continueShopping}
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {enrichedCart.map((entry) => {
                const { product, quantityGrams, optionId, quantity = 1 } = entry;
                const baseName = t.sweets.itemNames[product.id] ?? product.name;
                const displayName = getDisplayProductName(baseName, product.productType);
                const pricing = getCartEntryPricing(product, entry);
                const isPackage = product.productType === 'box' || product.productType === 'packet';
                const lineAmount = pricing.lineSellingTotal;

                return (
                  <li
                    key={`${product.id}:${optionId || ''}`}
                    className="flex gap-3.5 rounded-2xl border border-gold/25 bg-surface p-3.5 shadow-xs"
                  >
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-cream-light">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={displayName}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate font-serif text-sm font-semibold text-burgundy">
                          {displayName}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id, optionId)}
                          aria-label={`${t.phase2.remove} ${displayName}`}
                          className="cursor-pointer text-cocoa-light hover:text-burgundy"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="mt-0.5 text-[11px] font-medium text-gold-dark">
                        {isPackage
                          ? `${pricing.optionLabel || 'Option'}${
                              pricing.unitSellingPrice !== null
                                ? ` · ${formatInr(pricing.unitSellingPrice)}`
                                : ' · ₹XXXX'
                            }`
                          : formatPricePerKg(product)}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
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
                            aria-label="Decrease quantity"
                            className="cursor-pointer px-2.5 py-1 text-cocoa hover:text-burgundy"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2 text-xs font-semibold text-cocoa">
                            {isPackage ? quantity : formatWeight(quantityGrams, language)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              isPackage
                                ? setItemQuantity(product.id, 1000, optionId, quantity + 1)
                                : setItemQuantity(product.id, quantityGrams + 250)
                            }
                            aria-label="Increase quantity"
                            className="cursor-pointer px-2.5 py-1 text-cocoa hover:text-burgundy"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-xs font-semibold text-burgundy">
                          {lineAmount !== null ? formatInr(lineAmount) : t.phase2.pricePending}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {enrichedCart.length > 0 && (
          <div className="border-t border-gold/30 bg-surface px-6 py-5">
            {!cartSummary.allPricesConfigured && (
              <p className="mb-3 rounded-xl border border-gold/35 bg-cream-light px-3 py-2 text-center text-[11px] font-semibold text-burgundy">
                {t.phase2.testOrderBadge}
              </p>
            )}

            <div className="flex items-center justify-between text-sm">
              <span className="text-cocoa-muted">{t.phase2.subtotal}</span>
              <span className="font-semibold text-burgundy">
                {cartSummary.subtotal !== null
                  ? formatInr(cartSummary.subtotal)
                  : t.phase2.pricePending}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full cursor-pointer rounded-full bg-burgundy px-5 py-3 text-sm font-medium text-surface shadow-sm hover:bg-burgundy-dark"
              >
                {t.phase2.proceedToCheckout}
              </button>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/cart')}
                  className="cursor-pointer text-xs font-medium text-burgundy underline decoration-gold/60 underline-offset-4"
                >
                  {t.phase2.viewFullCart}
                </button>
                <button
                  type="button"
                  onClick={clearCart}
                  className="cursor-pointer text-xs font-medium text-cocoa-muted hover:text-burgundy"
                >
                  {t.phase2.clearCart}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
