import { useEffect, useState } from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../i18n/LanguageContext';
import type { OrderRecord } from '../types/phase2';
import { formatTime12h } from '../utils/pickup';
import { formatInr, formatWeight } from '../utils/quantity';

export function InvoicePage() {
  const { t, language } = useLanguage();
  const { routeSearch, navigate } = useStore();

  const params = new URLSearchParams(routeSearch);
  const id = params.get('id') || '';
  const token = params.get('token') || '';

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !token) {
      setError('Missing order ID or access token.');
      return;
    }
    void (async () => {
      try {
        // Internal invoice is restricted to authenticated admin sessions
        const tabToken = sessionStorage.getItem('mrs_admin_tab_token') || '';
        const authRes = await fetch('/api/admin-auth', {
          headers: tabToken ? { 'X-Admin-Tab-Token': tabToken } : {},
          cache: 'no-store',
        });
        const authData = (await authRes.json()) as { authenticated?: boolean };
        if (!authData.authenticated) {
          setError('Internal invoice is restricted to the Admin Dashboard.');
          return;
        }

        const res = await fetch(
          `/api/orders?orderId=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`,
          { cache: 'no-store' }
        );
        const data = (await res.json()) as { order?: OrderRecord; error?: string };
        if (!res.ok || !data.order) {
          setError(data.error || 'Invoice not found.');
          return;
        }
        setOrder(data.order);
      } catch {
        setError('Unable to load invoice.');
      }
    })();
  }, [id, token]);

  if (error) {
    return (
      <section className="min-h-[60vh] bg-cream py-16 text-center">
        <p className="text-sm font-medium text-burgundy">{error}</p>
        <button
          type="button"
          onClick={() => navigate('/order')}
          className="mt-4 cursor-pointer rounded-full bg-burgundy px-6 py-2.5 text-xs font-medium text-surface"
        >
          {t.phase2.trackOrderBtn}
        </button>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="min-h-[60vh] bg-cream py-16 text-center text-sm text-cocoa-muted">
        Loading invoice...
      </section>
    );
  }

  const isDraft = order.priceStatus !== 'PRICED';

  return (
    <section className="min-h-screen bg-cream py-10 print:bg-surface print:py-0">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-burgundy hover:text-gold-dark"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Admin</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-xs font-medium text-surface shadow-xs hover:bg-burgundy-dark"
          >
            <Printer className="h-4 w-4 text-gold-soft" />
            <span>{t.phase2.printInvoice}</span>
          </button>
        </div>

        <div className="rounded-3xl border border-gold/35 bg-surface p-7 shadow-[var(--shadow-card)] print:rounded-none print:border-0 print:p-4 print:shadow-none sm:p-10">
          {isDraft && (
            <div className="mb-6 rounded-xl border border-burgundy/40 bg-burgundy/5 px-4 py-2.5 text-center text-xs font-bold tracking-wider text-burgundy uppercase">
              DRAFT / TEST INVOICE – NOT PAYABLE &middot; {t.phase2.testOrderBadge}
            </div>
          )}

          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gold/30 pb-6">
            <div>
              <h1 className="font-serif text-2xl font-bold text-burgundy sm:text-3xl">
                {BUSINESS.name}
              </h1>
              <p className="text-sm font-semibold text-gold-dark" style={{ fontFamily: 'var(--font-telugu)' }}>
                మోహన్ రావు స్వీట్స్ &middot; మిఠాయి కొట్టు
              </p>
              <p className="mt-1 text-xs text-cocoa-muted" style={{ fontFamily: 'var(--font-telugu)' }}>
                ప్రతి మిఠాయిలో ఆనందం
              </p>
              <p className="mt-2 text-xs text-cocoa-muted">
                {BUSINESS.fullAddress}
                <br />
                {BUSINESS.primaryPhone.display} / {BUSINESS.secondaryPhone.display}
              </p>
            </div>

            <div className="text-left text-xs sm:text-right">
              <p className="font-semibold text-burgundy uppercase">
                {isDraft ? 'Draft Invoice' : 'Pickup Invoice'}
              </p>
              <p className="mt-1 font-semibold text-cocoa">Invoice: {order.invoiceNumber}</p>
              <p className="text-cocoa-muted">Order ID: {order.orderId}</p>
              <p className="text-cocoa-muted">
                Date: {new Date(order.createdAt).toLocaleDateString('en-IN')}
              </p>
            </div>
          </div>

          {/* Customer & Pickup */}
          <div className="mt-6 grid gap-4 text-xs sm:grid-cols-2">
            <div>
              <p className="font-semibold text-gold-dark uppercase">Customer Details</p>
              <p className="mt-1 font-semibold text-cocoa">{order.customerName}</p>
              <p className="text-cocoa-muted">{order.primaryPhone}</p>
              {order.alternatePhone && <p className="text-cocoa-muted">{order.alternatePhone}</p>}
              <p className="text-cocoa-muted">{order.townVillage}</p>
            </div>
            <div className="sm:text-right">
              <p className="font-semibold text-gold-dark uppercase">Shop Pickup Schedule</p>
              <p className="mt-1 font-semibold text-cocoa">
                {order.requestedPickupDate} at {formatTime12h(order.requestedPickupTime)}
              </p>
              <p className="text-cocoa-muted">In-Store Pickup Only (Repalle)</p>
              <p className="mt-1 font-semibold text-burgundy">
                Payment: {t.phase2.paymentStatuses[order.paymentStatus] ?? order.paymentStatus}
              </p>
            </div>
          </div>

          {/* Line Items */}
          <table className="mt-7 w-full text-left text-xs">
            <thead>
              <tr className="border-y border-gold/30 bg-cream-light text-cocoa-muted">
                <th className="px-2 py-2.5 font-semibold">#</th>
                <th className="px-2 py-2.5 font-semibold">Product</th>
                <th className="px-2 py-2.5 font-semibold">Quantity</th>
                <th className="px-2 py-2.5 font-semibold">Price / kg</th>
                <th className="px-2 py-2.5 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={i} className="border-b border-gold/15">
                  <td className="px-2 py-2.5 text-cocoa-muted">{i + 1}</td>
                  <td className="px-2 py-2.5 font-semibold text-burgundy">{item.productName}</td>
                  <td className="px-2 py-2.5 text-cocoa">
                    {formatWeight(item.quantityGrams, language)}
                  </td>
                  <td className="px-2 py-2.5 text-cocoa-muted">
                    {item.isPriceConfigured && item.unitPricePerKg !== null
                      ? formatInr(item.unitPricePerKg)
                      : '₹XXXX'}
                  </td>
                  <td className="px-2 py-2.5 text-right font-semibold text-cocoa">
                    {item.isPriceConfigured && item.lineTotal !== null
                      ? formatInr(item.lineTotal)
                      : 'Price Pending'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="mt-6 flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-cocoa-muted">Subtotal</span>
                <span className="font-semibold text-cocoa">
                  {order.subtotal !== null ? formatInr(order.subtotal) : 'Price Pending'}
                </span>
              </div>
              {order.discountAmount !== null && order.discountAmount > 0 && (
                <div className="flex justify-between text-gold-dark">
                  <span>Discount</span>
                  <span>-{formatInr(order.discountAmount)}</span>
                </div>
              )}
              {order.gstAmount !== null && order.gstAmount > 0 && (
                <div className="flex justify-between text-cocoa-muted">
                  <span>GST</span>
                  <span>{formatInr(order.gstAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-gold/30 pt-2.5 text-sm font-bold text-burgundy">
                <span>Final Total</span>
                <span>
                  {order.finalTotal !== null ? formatInr(order.finalTotal) : 'Price Pending'}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-8 border-t border-gold/20 pt-4 text-center text-[11px] text-cocoa-muted">
            Your order is for shop pickup only at {BUSINESS.name}, {BUSINESS.fullAddress}.
          </p>
        </div>
      </div>
    </section>
  );
}
