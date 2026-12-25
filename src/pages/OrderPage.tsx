import { type FormEvent, useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Lock,
  MapPin,
  MessageCircle,
  Search,
} from 'lucide-react';
import { BUSINESS } from '../config/business';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../i18n/LanguageContext';
import type { OrderRecord } from '../types/phase2';
import { formatTime12h } from '../utils/pickup';
import { formatInr, formatWeight } from '../utils/quantity';
import { buildOrderWhatsAppUrl } from '../utils/whatsapp';

export function OrderPage() {
  const { t, language } = useLanguage();
  const { routeSearch, paymentSettings, navigate } = useStore();

  const params = new URLSearchParams(routeSearch);
  const urlOrderId = params.get('id') || '';
  const urlToken = params.get('token') || '';

  const [lookupId, setLookupId] = useState(urlOrderId);
  const [lookupPhone, setLookupPhone] = useState('');
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(Boolean(urlOrderId && urlToken));
  const [error, setError] = useState<string | null>(null);

  const [upiRef, setUpiRef] = useState('');
  const [upiStatusMsg, setUpiStatusMsg] = useState<string | null>(null);

  const fetchOrder = useCallback(
    async (id: string, auth: { token?: string; phone?: string }) => {
      setLoading(true);
      setError(null);
      try {
        const qs = new URLSearchParams({ orderId: id.trim() });
        if (auth.token) qs.set('token', auth.token);
        if (auth.phone) qs.set('phone', auth.phone);
        const res = await fetch(`/api/orders?${qs.toString()}`, { cache: 'no-store' });
        const data = (await res.json()) as { order?: OrderRecord; error?: string };
        if (!res.ok || !data.order) {
          setOrder(null);
          setError(data.error || 'Order not found.');
          return;
        }
        setOrder(data.order);
      } catch {
        setError('Unable to load order right now.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (urlOrderId && urlToken) {
      void fetchOrder(urlOrderId, { token: urlToken });
    }
  }, [urlOrderId, urlToken, fetchOrder]);

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    if (!lookupId.trim() || !lookupPhone.trim()) return;
    void fetchOrder(lookupId, { phone: lookupPhone });
  };

  const handleUpiSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!order || !upiRef.trim()) return;
    setUpiStatusMsg(null);
    const res = await fetch('/api/orders-upi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: order.orderId,
        token: order.customerAccessToken,
        upiReference: upiRef.trim(),
      }),
    });
    const data = (await res.json()) as { order?: OrderRecord; error?: string };
    if (!res.ok || !data.order) {
      setUpiStatusMsg(data.error || 'Could not submit UPI reference.');
      return;
    }
    setOrder(data.order);
    setUpiRef('');
    setUpiStatusMsg('Reference submitted. Shop owner will verify and update payment status.');
  };

  return (
    <section className="min-h-[75vh] bg-cream py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10">
        {!order && (
          <div className="rounded-3xl border border-gold/25 bg-surface p-7 shadow-[var(--shadow-card)] sm:p-9">
            <h1 className="font-serif text-2xl font-semibold text-burgundy sm:text-3xl">
              {t.phase2.trackOrderTitle}
            </h1>
            <p className="mt-2 text-sm text-cocoa-muted">{t.phase2.trackOrderSubtitle}</p>

            <form onSubmit={handleLookup} className="mt-6 grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="MRS-2026-0001"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                className="rounded-xl border border-gold/40 bg-cream-light px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
              />
              <input
                type="tel"
                required
                placeholder={t.phase2.primaryMobile}
                value={lookupPhone}
                onChange={(e) => setLookupPhone(e.target.value)}
                className="rounded-xl border border-gold/40 bg-cream-light px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-sm font-medium text-surface hover:bg-burgundy-dark"
              >
                <Search className="h-4 w-4 text-gold-soft" />
                <span>{t.phase2.trackOrderBtn}</span>
              </button>
            </form>

            {error && <p className="mt-4 text-xs font-medium text-burgundy">{error}</p>}
          </div>
        )}

        {order && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-gold/30 bg-surface p-7 shadow-[var(--shadow-card)] sm:p-9">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gold/20 pb-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-burgundy" />
                  <div>
                    <h1 className="font-serif text-2xl font-semibold text-burgundy sm:text-3xl">
                      {t.phase2.orderConfirmedTitle}
                    </h1>
                    <p className="mt-1 text-sm font-semibold text-gold-dark">
                      {t.phase2.orderIdLabel}: {order.orderId}
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-burgundy/25 bg-cream px-4 py-1.5 text-xs font-semibold text-burgundy">
                  {t.phase2.orderStatuses[order.orderStatus] ?? order.orderStatus}
                </span>
              </div>

              {order.priceStatus !== 'PRICED' && (
                <p className="mt-4 rounded-xl border border-gold/40 bg-cream-light px-4 py-2.5 text-center text-xs font-semibold text-burgundy">
                  {t.phase2.testOrderBadge}
                </p>
              )}

              {/* Details Grid */}
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div className="rounded-2xl border border-gold/20 bg-cream-light p-4 text-xs leading-relaxed">
                  <p className="font-semibold text-burgundy uppercase">{t.phase2.step2}</p>
                  <p className="mt-2 font-semibold text-cocoa">{order.customerName}</p>
                  <p className="text-cocoa-muted">{order.primaryPhone}</p>
                  {order.alternatePhone && <p className="text-cocoa-muted">{order.alternatePhone}</p>}
                  <p className="text-cocoa-muted">{order.townVillage}</p>
                  {order.orderNotes && (
                    <p className="mt-2 italic text-cocoa-muted">“{order.orderNotes}”</p>
                  )}
                </div>

                <div className="rounded-2xl border border-gold/20 bg-cream-light p-4 text-xs leading-relaxed">
                  <p className="flex items-center gap-1.5 font-semibold text-burgundy uppercase">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{t.phase2.collectionLocationTitle}</span>
                  </p>
                  <p className="mt-2 font-semibold text-cocoa">{BUSINESS.name}</p>
                  <p className="text-cocoa-muted">{BUSINESS.fullAddress}</p>
                  <p className="mt-2 font-medium text-burgundy">
                    {order.requestedPickupDate} &middot; {formatTime12h(order.requestedPickupTime)}
                  </p>
                  <p className="mt-1 text-[11px] text-cocoa-muted">{t.phase2.pickupSubjectNote}</p>
                </div>
              </div>

              {/* Items */}
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gold/25 text-cocoa-muted">
                      <th className="py-2 pr-3 font-semibold">Item</th>
                      <th className="py-2 pr-3 font-semibold">Qty</th>
                      <th className="py-2 pr-3 font-semibold">Rate / kg</th>
                      <th className="py-2 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item, idx) => (
                      <tr key={idx} className="border-b border-gold/15">
                        <td className="py-2.5 pr-3 font-semibold text-burgundy">
                          {t.sweets.itemNames[item.productId] ?? item.productName}
                        </td>
                        <td className="py-2.5 pr-3 text-cocoa">
                          {formatWeight(item.quantityGrams, language)}
                        </td>
                        <td className="py-2.5 pr-3 text-cocoa-muted">
                          {item.isPriceConfigured && item.unitPricePerKg !== null
                            ? `${formatInr(item.unitPricePerKg)} / kg`
                            : '₹XXXX / kg'}
                        </td>
                        <td className="py-2.5 text-right font-semibold text-cocoa">
                          {item.isPriceConfigured && item.lineTotal !== null
                            ? formatInr(item.lineTotal)
                            : t.phase2.pricePending}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-gold/25 pt-4 text-sm">
                <div>
                  <span className="text-xs text-cocoa-muted">{t.phase2.paymentStatusLabel}: </span>
                  <span className="text-xs font-semibold text-burgundy">
                    {t.phase2.paymentStatuses[order.paymentStatus] ?? order.paymentStatus}
                  </span>
                </div>
                <div className="text-base font-semibold text-burgundy">
                  {t.phase2.finalTotal}:{' '}
                  {order.finalTotal !== null ? formatInr(order.finalTotal) : t.phase2.pricePending}
                </div>
              </div>

              {/* WhatsApp & Invoice Actions */}
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href={buildOrderWhatsAppUrl(order)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1F7A4D] px-6 py-3.5 text-sm font-medium text-surface shadow-sm hover:bg-[#19633E]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.phase2.whatsappBtn}</span>
                </a>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/invoice?id=${encodeURIComponent(order.orderId)}&token=${encodeURIComponent(
                        order.customerAccessToken
                      )}`
                    )
                  }
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3.5 text-sm font-medium text-surface hover:bg-burgundy-dark"
                >
                  <FileText className="h-4 w-4 text-gold-soft" />
                  <span>{t.phase2.viewInvoice}</span>
                </button>
              </div>
              <p className="mt-2.5 text-center text-xs font-medium text-cocoa-muted">
                {t.phase2.whatsappSendNote}
              </p>
            </div>

            {/* Payment Section: Disabled while prices are placeholders */}
            <div className="rounded-3xl border border-gold/25 bg-surface p-6 shadow-xs">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-gold-dark" />
                <h2 className="font-serif text-lg font-semibold text-burgundy">
                  {t.phase2.upiSectionTitle}
                </h2>
              </div>

              {order.priceStatus !== 'PRICED' ? (
                <p className="mt-2 text-xs text-cocoa-muted">{t.phase2.upiDisabledNotice}</p>
              ) : (
                <div className="mt-3 space-y-3 text-xs">
                  {paymentSettings.upiId ? (
                    <>
                      <p className="font-semibold text-cocoa">
                        UPI ID: <span className="text-burgundy">{paymentSettings.upiId}</span>
                      </p>
                      {paymentSettings.paymentInstructions && (
                        <p className="text-cocoa-muted">{paymentSettings.paymentInstructions}</p>
                      )}
                      <form onSubmit={handleUpiSubmit} className="flex flex-wrap gap-2 pt-1">
                        <input
                          type="text"
                          required
                          placeholder={t.phase2.upiRefLabel}
                          value={upiRef}
                          onChange={(e) => setUpiRef(e.target.value)}
                          className="min-w-[220px] flex-1 rounded-xl border border-gold/40 bg-cream-light px-3.5 py-2 text-xs"
                        />
                        <button
                          type="submit"
                          className="cursor-pointer rounded-full bg-burgundy px-5 py-2 text-xs font-medium text-surface"
                        >
                          {t.phase2.upiSubmitBtn}
                        </button>
                      </form>
                      {upiStatusMsg && (
                        <p className="font-medium text-burgundy">{upiStatusMsg}</p>
                      )}
                    </>
                  ) : (
                    <p className="text-cocoa-muted">
                      Please contact the shop on {BUSINESS.primaryPhone.display} or WhatsApp for
                      payment instructions.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
