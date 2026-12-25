import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2, Clock, MapPin, ShieldAlert } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../i18n/LanguageContext';
import type { CatalogProduct, OrderRecord } from '../types/phase2';
import { formatTime12h, getAvailablePickupSlots, getNowIST } from '../utils/pickup';
import { getDisplayProductName } from '../utils/productDisplay';
import { computeLineAmount, formatInr, formatWeight, getCartEntryPricing } from '../utils/quantity';
import { buildOrderWhatsAppUrl } from '../utils/whatsapp';

function newIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `mrs-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CheckoutPage() {
  const { t, language } = useLanguage();
  const {
    enrichedCart,
    cartSummary,
    pickupSettings,
    refreshCatalog,
    clearCart,
    navigate,
  } = useStore();

  const istToday = useMemo(() => getNowIST().dateStr, []);

  const [fullName, setFullName] = useState('');
  const [townVillage, setTownVillage] = useState('');
  const [primaryMobile, setPrimaryMobile] = useState('');
  const [alternateMobile, setAlternateMobile] = useState('');
  const [pickupDate, setPickupDate] = useState(istToday);
  const [pickupTime, setPickupTime] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [pickupConfirmed, setPickupConfirmed] = useState(false);

  const [idempotencyKey] = useState(newIdempotencyKey);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [priceChangedNotice, setPriceChangedNotice] = useState<string | null>(null);

  const initialLineSnapshotRef = useRef<Map<string, number | null> | null>(null);
  if (initialLineSnapshotRef.current === null && enrichedCart.length > 0) {
    const snap = new Map<string, number | null>();
    for (const c of enrichedCart) {
      snap.set(`${c.product.id}:${c.quantityGrams}`, computeLineAmount(c.quantityGrams, c.product));
    }
    initialLineSnapshotRef.current = snap;
  }

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const availableSlots = useMemo(
    () => getAvailablePickupSlots(pickupDate, pickupSettings),
    [pickupDate, pickupSettings]
  );

  useEffect(() => {
    if (availableSlots.length > 0 && !availableSlots.includes(pickupTime)) {
      setPickupTime(availableSlots[0]);
    } else if (availableSlots.length === 0) {
      setPickupTime('');
    }
  }, [availableSlots, pickupTime]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!pickupConfirmed) {
      setError(t.phase2.pickupConfirmLabel);
      return;
    }
    if (!pickupTime) {
      setError(t.phase2.noSlotsAvailable);
      return;
    }

    setSubmitting(true);
    setPriceChangedNotice(null);
    try {
      // Revalidate live prices from server before placing order
      const catRes = await fetch('/api/catalog', { cache: 'no-store' });
      if (catRes.ok) {
        const catData = (await catRes.json()) as { products: CatalogProduct[] };
        const byId = new Map(catData.products.map((p) => [p.id, p]));
        const snap = initialLineSnapshotRef.current;
        let changed = false;
        if (snap) {
          for (const c of enrichedCart) {
            const latest = byId.get(c.product.id);
            const prevAmt = snap.get(`${c.product.id}:${c.quantityGrams}`) ?? null;
            const nextAmt = latest ? computeLineAmount(c.quantityGrams, latest) : null;
            if (prevAmt !== nextAmt) {
              changed = true;
              snap.set(`${c.product.id}:${c.quantityGrams}`, nextAmt);
            }
          }
        }
        if (changed) {
          await refreshCatalog();
          setPriceChangedNotice(
            language === 'te'
              ? 'మీ కార్ట్‌లోని వస్తువుల ధరలు మారాయి. దయచేసి కొత్త ధరలను చూసి మళ్లీ ఆర్డర్ నిర్ధారించండి.'
              : 'One or more item prices were just updated by the shop. Please review the updated prices above and click Place Order again to confirm.'
          );
          return;
        }
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotencyKey,
          customerName: fullName,
          townVillage,
          primaryPhone: primaryMobile,
          alternatePhone: alternateMobile || undefined,
          requestedPickupDate: pickupDate,
          requestedPickupTime: pickupTime,
          orderNotes: orderNotes || undefined,
          pickupConfirmedByCustomer: pickupConfirmed,
          items: enrichedCart.map((c) => ({
            productId: c.product.id,
            quantityGrams: c.quantityGrams,
            optionId: c.optionId,
            quantity: c.quantity,
          })),
        }),
      });

      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || 'Could not place order. Please try again.');
        return;
      }

      const waUrl = buildOrderWhatsAppUrl(data.order);
      clearCart();
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      navigate(
        `/order?id=${encodeURIComponent(data.order.orderId)}&token=${encodeURIComponent(
          data.order.customerAccessToken
        )}`
      );
    } catch {
      setError('Network error while saving order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (enrichedCart.length === 0) {
    return (
      <section className="min-h-[70vh] bg-cream py-16">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <h1 className="font-serif text-3xl font-semibold text-burgundy">
            {t.phase2.cartEmptyTitle}
          </h1>
          <p className="mt-2 text-sm text-cocoa-muted">{t.phase2.cartEmptyBody}</p>
          <button
            type="button"
            onClick={() => navigate('/#our-sweets')}
            className="mt-6 cursor-pointer rounded-full bg-burgundy px-7 py-3 text-sm font-medium text-surface"
          >
            {t.phase2.continueShopping}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-cream py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        <button
          type="button"
          onClick={() => navigate('/cart')}
          className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-burgundy hover:text-gold-dark"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.phase2.cartTitle}</span>
        </button>

        <h1 className="mt-4 font-serif text-3xl font-semibold text-burgundy sm:text-4xl">
          {t.phase2.checkoutTitle}
        </h1>

        {/* Prominent Pickup-Only Notice */}
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-burgundy/25 bg-surface p-5 shadow-xs">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-burgundy">{t.phase2.pickupOnlyBannerTitle}</p>
            <p className="mt-1 text-xs leading-relaxed text-cocoa-muted">
              {t.phase2.pickupOnlyBannerBody}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Steps 2–4 */}
          <div className="space-y-6 lg:col-span-7">
            {/* Step 2: Customer Details */}
            <div className="rounded-3xl border border-gold/25 bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
              <h2 className="font-serif text-xl font-semibold text-burgundy">{t.phase2.step2}</h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-cocoa">
                    {t.phase2.fullName}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-gold/40 bg-cream-light px-3.5 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-cocoa">
                    {t.phase2.townVillage}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={townVillage}
                    onChange={(e) => setTownVillage(e.target.value)}
                    className="w-full rounded-xl border border-gold/40 bg-cream-light px-3.5 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-cocoa-muted">{t.phase2.townVillageNote}</p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-cocoa">
                    {t.phase2.primaryMobile}
                  </label>
                  <input
                    type="tel"
                    required
                    value={primaryMobile}
                    onChange={(e) => setPrimaryMobile(e.target.value)}
                    placeholder="9866146972"
                    className="w-full rounded-xl border border-gold/40 bg-cream-light px-3.5 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-cocoa">
                    {t.phase2.alternateMobile}
                  </label>
                  <input
                    type="tel"
                    value={alternateMobile}
                    onChange={(e) => setAlternateMobile(e.target.value)}
                    className="w-full rounded-xl border border-gold/40 bg-cream-light px-3.5 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold text-cocoa">
                  {t.phase2.orderNotes}
                </label>
                <textarea
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3.5 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                />
              </div>
            </div>

            {/* Step 3: Pickup Date & Time */}
            <div className="rounded-3xl border border-gold/25 bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
              <h2 className="font-serif text-xl font-semibold text-burgundy">{t.phase2.step3}</h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-cocoa">
                    <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                    <span>{t.phase2.pickupDate}</span>
                  </label>
                  <input
                    type="date"
                    required
                    min={istToday}
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full rounded-xl border border-gold/40 bg-cream-light px-3.5 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-cocoa">
                    <Clock className="h-3.5 w-3.5 text-gold-dark" />
                    <span>{t.phase2.pickupTime}</span>
                  </label>
                  {availableSlots.length > 0 ? (
                    <select
                      required
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full rounded-xl border border-gold/40 bg-cream-light px-3.5 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                    >
                      {availableSlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {formatTime12h(slot)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="rounded-xl border border-burgundy/30 bg-cream-light px-3 py-2.5 text-xs text-burgundy">
                      {t.phase2.noSlotsAvailable}
                    </p>
                  )}
                </div>
              </div>

              <p className="mt-3 text-xs text-cocoa-muted">{t.phase2.pickupSubjectNote}</p>
            </div>

            {/* Step 4: Collection Location & Mandatory Checkbox */}
            <div className="rounded-3xl border border-gold/25 bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
              <h2 className="font-serif text-xl font-semibold text-burgundy">{t.phase2.step4}</h2>

              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-gold/30 bg-cream-light p-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" />
                <div className="text-xs leading-relaxed text-cocoa">
                  <p className="font-semibold text-burgundy">{t.phase2.collectionLocationTitle}</p>
                  <p className="mt-0.5 font-medium">{BUSINESS.name}</p>
                  <p>{BUSINESS.addressLine2}</p>
                  <p>{BUSINESS.addressLine1}</p>
                </div>
              </div>

              <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-gold/35 bg-cream/60 p-4">
                <input
                  type="checkbox"
                  checked={pickupConfirmed}
                  onChange={(e) => setPickupConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-burgundy"
                />
                <span className="text-xs font-medium leading-relaxed text-cocoa">
                  {t.phase2.pickupConfirmLabel}
                </span>
              </label>
            </div>
          </div>

          {/* Right Step 1 & Step 5: Order Review & Submit */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-gold/30 bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
              <h2 className="font-serif text-xl font-semibold text-burgundy">{t.phase2.step1}</h2>

              {!cartSummary.allPricesConfigured && (
                <p className="mt-3 rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-center text-xs font-semibold text-burgundy">
                  {t.phase2.testOrderBadge}
                </p>
              )}

              <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                {enrichedCart.map((entry) => {
                  const { product, quantityGrams, optionId, quantity = 1 } = entry;
                  const baseName = t.sweets.itemNames[product.id] ?? product.name;
                  const displayName = getDisplayProductName(baseName, product.productType);
                  const pricing = getCartEntryPricing(product, entry);
                  const isPackage = product.productType === 'box' || product.productType === 'packet';
                  const unitPriceText =
                    pricing.unitSellingPrice !== null
                      ? formatInr(pricing.unitSellingPrice)
                      : t.phase2.pricePending;
                  const itemTotalText =
                    pricing.lineSellingTotal !== null
                      ? formatInr(pricing.lineSellingTotal)
                      : t.phase2.pricePending;

                  return (
                    <li
                      key={`${product.id}:${optionId || quantityGrams}`}
                      className="flex items-start justify-between gap-3 border-b border-gold/15 pb-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-burgundy">{displayName}</p>
                        <p className="text-cocoa-muted">
                          {isPackage
                            ? `${pricing.optionLabel || 'Option'} × ${quantity}`
                            : formatWeight(quantityGrams, language)}
                          {' · '}
                          {unitPriceText}
                        </p>
                      </div>
                      <span className="shrink-0 font-semibold text-cocoa">{itemTotalText}</span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 space-y-2 border-t border-gold/25 pt-4 text-sm">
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
                <div className="flex justify-between pt-1 text-base font-semibold text-burgundy">
                  <span>{t.phase2.finalTotal}</span>
                  <span>
                    {cartSummary.finalTotal !== null
                      ? formatInr(cartSummary.finalTotal)
                      : t.phase2.pricePending}
                  </span>
                </div>
              </div>

              {priceChangedNotice && (
                <p className="mt-4 rounded-xl border border-gold bg-gold/15 px-3.5 py-2.5 text-xs font-semibold text-burgundy">
                  {priceChangedNotice}
                </p>
              )}

              {error && (
                <p className="mt-4 rounded-xl bg-burgundy/10 px-3.5 py-2.5 text-xs font-medium text-burgundy">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || availableSlots.length === 0}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-4 text-sm font-medium text-surface shadow-md transition-all hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-55"
              >
                <CheckCircle2 className="h-4 w-4 text-gold-soft" />
                <span>
                  {submitting
                    ? t.phase2.submittingOrder
                    : cartSummary.allPricesConfigured
                      ? t.phase2.placeOrder
                      : t.phase2.placeTestOrder}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
