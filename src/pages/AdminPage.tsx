import { type FormEvent, useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CreditCard,
  FileText,
  Lock,
  LogOut,
  Package,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../i18n/LanguageContext';
import type {
  AdminStats,
  CatalogProduct,
  OrderRecord,
  OrderStatus,
  PaymentSettings,
  PaymentStatus,
  PickupSettings,
} from '../types/phase2';
import { formatTime12h } from '../utils/pickup';
import { formatInr, formatWeight } from '../utils/quantity';

type AdminTab = 'overview' | 'products' | 'orders' | 'schedule' | 'payments';

const ALL_ORDER_STATUSES: OrderStatus[] = [
  'new_order',
  'awaiting_owner_confirmation',
  'confirmed',
  'awaiting_payment',
  'paid',
  'preparing',
  'ready_for_pickup',
  'collected_completed',
  'cancelled',
  'refund_pending',
  'refunded',
];

const ALL_PAYMENT_STATUSES: PaymentStatus[] = [
  'not_payable_test_order',
  'unpaid',
  'verification_pending',
  'paid',
  'refund_pending',
  'refunded',
];

const RETENTION_MS = 48 * 60 * 60 * 1000;

function getRetentionInfo(completedAt: string) {
  const completedMs = new Date(completedAt).getTime();
  const deleteAtMs = completedMs + RETENTION_MS;
  const remainingMs = deleteAtMs - Date.now();
  const completedLabel = new Date(completedMs).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const deleteLabel = new Date(deleteAtMs).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  let remainingLabel: string;
  if (remainingMs <= 0) {
    remainingLabel = 'Scheduled for next cleanup';
  } else {
    const totalMinutes = Math.floor(remainingMs / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    remainingLabel = `${hours}h ${mins}m remaining`;
  }
  return { completedLabel, deleteLabel, remainingLabel };
}

export function AdminPage() {
  const { t } = useLanguage();
  const { products, pickupSettings, paymentSettings, refreshCatalog, navigate } = useStore();

  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [productSearch, setProductSearch] = useState('');
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  // Local editable settings state
  const [localPickup, setLocalPickup] = useState<PickupSettings>(pickupSettings);
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [localPayment, setLocalPayment] = useState<PaymentSettings>(paymentSettings);

  useEffect(() => setLocalPickup(pickupSettings), [pickupSettings]);
  useEffect(() => setLocalPayment(paymentSettings), [paymentSettings]);

  const loadOrders = useCallback(async () => {
    const qs = new URLSearchParams();
    if (searchQuery.trim()) qs.set('search', searchQuery.trim());
    if (statusFilter !== 'all') qs.set('status', statusFilter);
    const res = await fetch(`/api/admin-orders?${qs.toString()}`, { cache: 'no-store' });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as { orders: OrderRecord[]; stats: AdminStats };
      setOrders(data.orders);
      setStats(data.stats);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/admin-auth', { cache: 'no-store' });
        const data = (await res.json()) as { authenticated: boolean; configured: boolean };
        setAuthenticated(Boolean(data.authenticated));
        setConfigured(Boolean(data.configured));
      } finally {
        setAuthChecked(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (authenticated) {
      void loadOrders();
    }
  }, [authenticated, loadOrders]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch('/api/admin-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = (await res.json()) as { authenticated?: boolean; error?: string };
    if (!res.ok || !data.authenticated) {
      setAuthError(data.error || 'Invalid credentials.');
      return;
    }
    setPassword('');
    setAuthenticated(true);
  };

  const handleLogout = async () => {
    await fetch('/api/admin-auth', { method: 'DELETE' });
    setAuthenticated(false);
  };

  const flash = (msg: string) => {
    setSaveNotice(msg);
    window.setTimeout(() => setSaveNotice(null), 2600);
  };

  const saveProduct = async (
    product: CatalogProduct,
    patch: { pricePerKg?: number | null; isPriceConfigured?: boolean; isAvailable?: boolean; name?: string }
  ) => {
    const res = await fetch('/api/admin-products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: product.id, ...patch }),
    });
    if (res.ok) {
      await refreshCatalog();
      flash(`Saved ${product.name}`);
    }
  };

  const updateOrder = async (
    orderId: string,
    patch: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    const res = await fetch('/api/admin-orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, ...patch }),
    });
    if (res.ok) {
      await loadOrders();
      flash(`Updated ${orderId}`);
    }
  };

  const savePickup = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin-orders', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'pickup', pickupSettings: localPickup }),
    });
    if (res.ok) {
      await refreshCatalog();
      flash('Pickup schedule saved.');
    }
  };

  const savePayment = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin-orders', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'payment', paymentSettings: localPayment }),
    });
    if (res.ok) {
      await refreshCatalog();
      flash('Payment & tax settings saved.');
    }
  };

  if (!authChecked) {
    return (
      <section className="min-h-[70vh] bg-cream py-20 text-center text-sm text-cocoa-muted">
        Checking owner session...
      </section>
    );
  }

  if (!authenticated) {
    return (
      <section className="min-h-[75vh] bg-cream py-16">
        <div className="mx-auto max-w-md rounded-3xl border border-gold/30 bg-surface p-8 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2.5 text-burgundy">
            <Lock className="h-5 w-5 text-gold-dark" />
            <h1 className="font-serif text-2xl font-semibold">Owner Admin Login</h1>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-cocoa-muted">
            Restricted to authorized Mohan Rao Sweets owners.
          </p>

          {!configured && (
            <div className="mt-4 space-y-2 rounded-xl border border-burgundy/25 bg-burgundy/10 p-3.5 text-xs text-burgundy">
              <p className="font-semibold">
                ADMIN_PASSWORD environment variable is not configured on the server yet.
              </p>
              <p className="leading-relaxed text-cocoa">
                To enable owner login: open <strong>Vercel Project Settings &rarr; Environment Variables</strong>,
                add <code>ADMIN_PASSWORD</code> with your chosen strong password, enable it for{' '}
                <strong>Production</strong>, and redeploy.
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cocoa">Owner Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-gold/40 bg-cream-light px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
              />
            </div>
            {authError && <p className="text-xs font-medium text-burgundy">{authError}</p>}
            <button
              type="submit"
              disabled={!configured}
              className="w-full cursor-pointer rounded-full bg-burgundy py-3 text-sm font-medium text-surface hover:bg-burgundy-dark disabled:opacity-50"
            >
              Sign In
            </button>
          </form>
        </div>
      </section>
    );
  }

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(productSearch.trim().toLowerCase())
  );

  return (
    <section className="min-h-screen bg-cream py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/30 pb-5">
          <div>
            <p className="text-xs font-semibold tracking-wider text-gold-dark uppercase">
              Mohan Rao Sweets &middot; Owner Console
            </p>
            <h1 className="font-serif text-3xl font-semibold text-burgundy">Admin Dashboard</h1>
          </div>

          <div className="flex items-center gap-2.5">
            {saveNotice && (
              <span className="rounded-full bg-burgundy px-3.5 py-1.5 text-xs font-medium text-surface">
                {saveNotice}
              </span>
            )}
            <button
              type="button"
              onClick={() => void loadOrders()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/40 bg-surface px-4 py-2 text-xs font-medium text-burgundy"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-burgundy/25 bg-surface px-4 py-2 text-xs font-medium text-burgundy hover:bg-burgundy hover:text-surface"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {(
            [
              ['overview', 'Overview', Package],
              ['products', 'Products & Prices', ShoppingBag],
              ['orders', 'Orders & Invoices', FileText],
              ['schedule', 'Pickup Schedule', Calendar],
              ['payments', 'Payment & Tax', CreditCard],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                tab === id
                  ? 'border-burgundy bg-burgundy text-surface'
                  : 'border-gold/35 bg-surface text-cocoa hover:border-burgundy/40'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Overview */}
        {tab === 'overview' && stats && (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {(
              [
                ['Total Orders', stats.total],
                ['New Orders', stats.newOrder],
                ['Awaiting Confirmation', stats.awaitingConfirmation],
                ['Confirmed', stats.confirmed],
                ['Paid', stats.paid],
                ['Preparing', stats.preparing],
                ['Ready for Pickup', stats.readyForPickup],
                ['Completed', stats.completed],
                ['Cancelled', stats.cancelled],
              ] as const
            ).map(([label, val]) => (
              <div
                key={label}
                className="rounded-2xl border border-gold/25 bg-surface p-5 shadow-xs"
              >
                <p className="text-xs text-cocoa-muted">{label}</p>
                <p className="mt-2 font-serif text-3xl font-bold text-burgundy">{val}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Products & Prices */}
        {tab === 'products' && (
          <div className="mt-8 rounded-3xl border border-gold/25 bg-surface p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-xl font-semibold text-burgundy">
                Manage 49 Products &amp; Per-Kg Prices
              </h2>
              <input
                type="search"
                placeholder="Search product..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-64 rounded-xl border border-gold/40 bg-cream-light px-3.5 py-2 text-xs"
              />
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gold/30 text-cocoa-muted">
                    <th className="py-2 pr-3">Product</th>
                    <th className="py-2 pr-3">Price / kg (₹)</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <ProductRow key={p.id} product={p} onSave={saveProduct} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Orders */}
        {tab === 'orders' && (
          <div className="mt-8 space-y-5">
            <div className="flex flex-wrap gap-3">
              <input
                type="search"
                placeholder="Search Order ID or Customer Name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-72 rounded-xl border border-gold/40 bg-surface px-4 py-2 text-xs"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-gold/40 bg-surface px-3.5 py-2 text-xs"
              >
                <option value="all">All Statuses</option>
                {ALL_ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {t.phase2.orderStatuses[st]}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-2xl border border-gold/35 bg-cream-light p-4 text-xs text-cocoa">
              <p className="font-semibold text-burgundy">
                Completed orders are automatically removed after 48 hours.
              </p>
              <p className="mt-1 leading-relaxed text-cocoa-muted">
                When you mark an order as <strong>Collected / Completed</strong>, a 48-hour retention
                countdown starts from the completion time. After 48 hours, the order and its customer
                details are permanently deleted (unless a refund is pending or completed). Active orders
                are never automatically deleted.
              </p>
            </div>

            {orders.length === 0 ? (
              <p className="rounded-2xl border border-gold/25 bg-surface p-8 text-center text-sm text-cocoa-muted">
                No matching orders yet.
              </p>
            ) : (
              <div className="space-y-4">
                {orders.map((ord) => (
                  <div
                    key={ord.orderId}
                    className="rounded-2xl border border-gold/25 bg-surface p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gold/20 pb-3">
                      <div>
                        <p className="font-serif text-lg font-semibold text-burgundy">
                          {ord.orderId} &middot; {ord.customerName}
                        </p>
                        <p className="text-xs text-cocoa-muted">
                          {ord.primaryPhone} &middot; {ord.townVillage} &middot; Pickup:{' '}
                          <strong>
                            {ord.requestedPickupDate} {formatTime12h(ord.requestedPickupTime)}
                          </strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={ord.orderStatus}
                          onChange={(e) =>
                            void updateOrder(ord.orderId, {
                              orderStatus: e.target.value as OrderStatus,
                            })
                          }
                          className="rounded-lg border border-gold/40 bg-cream-light px-2.5 py-1.5 text-xs font-medium"
                        >
                          {ALL_ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {t.phase2.orderStatuses[st]}
                            </option>
                          ))}
                        </select>

                        <select
                          value={ord.paymentStatus}
                          onChange={(e) =>
                            void updateOrder(ord.orderId, {
                              paymentStatus: e.target.value as PaymentStatus,
                            })
                          }
                          className="rounded-lg border border-gold/40 bg-cream-light px-2.5 py-1.5 text-xs font-medium"
                        >
                          {ALL_PAYMENT_STATUSES.map((pst) => (
                            <option key={pst} value={pst}>
                              {t.phase2.paymentStatuses[pst]}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/invoice?id=${encodeURIComponent(ord.orderId)}&token=${encodeURIComponent(
                                ord.customerAccessToken
                              )}`
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-burgundy px-3.5 py-1.5 text-xs font-medium text-surface"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>Invoice</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      {ord.items.map((it, idx) => (
                        <span
                          key={idx}
                          className="rounded-full border border-gold/30 bg-cream-light px-3 py-1"
                        >
                          {it.productName} ({formatWeight(it.quantityGrams, 'en')})
                        </span>
                      ))}
                      <span className="ml-auto font-semibold text-burgundy">
                        {ord.finalTotal !== null ? formatInr(ord.finalTotal) : 'Price Pending'}
                      </span>
                    </div>
                    {ord.upiReference && (
                      <p className="mt-2 text-xs text-burgundy">
                        Submitted UPI Ref: <strong>{ord.upiReference}</strong>
                      </p>
                    )}
                    {ord.orderStatus === 'collected_completed' &&
                      ord.completedAt &&
                      ord.paymentStatus !== 'refund_pending' &&
                      ord.paymentStatus !== 'refunded' && (() => {
                        const info = getRetentionInfo(ord.completedAt);
                        return (
                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-gold/30 bg-cream-light px-3.5 py-2 text-[11px] text-cocoa">
                            <span>
                              Completed: <strong>{info.completedLabel}</strong>
                            </span>
                            <span>
                              Scheduled Deletion: <strong>{info.deleteLabel}</strong>
                            </span>
                            <span className="font-semibold text-burgundy">
                              {info.remainingLabel}
                            </span>
                          </div>
                        );
                      })()}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Pickup Schedule */}
        {tab === 'schedule' && (
          <form
            onSubmit={savePickup}
            className="mt-8 max-w-2xl space-y-5 rounded-3xl border border-gold/25 bg-surface p-7 shadow-xs"
          >
            <h2 className="font-serif text-xl font-semibold text-burgundy">
              Pickup Hours &amp; Holidays
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Open Time</label>
                <input
                  type="time"
                  value={localPickup.openTime}
                  onChange={(e) => setLocalPickup({ ...localPickup, openTime: e.target.value })}
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Close Time</label>
                <input
                  type="time"
                  value={localPickup.closeTime}
                  onChange={(e) => setLocalPickup({ ...localPickup, closeTime: e.target.value })}
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Prep Time (minutes)</label>
                <input
                  type="number"
                  min={0}
                  max={720}
                  value={localPickup.prepTimeMinutes}
                  onChange={(e) =>
                    setLocalPickup({ ...localPickup, prepTimeMinutes: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Slot Interval (minutes)</label>
                <input
                  type="number"
                  min={15}
                  max={120}
                  step={15}
                  value={localPickup.slotIntervalMinutes}
                  onChange={(e) =>
                    setLocalPickup({ ...localPickup, slotIntervalMinutes: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Block Holiday / Closed Date</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={newBlockedDate}
                  onChange={(e) => setNewBlockedDate(e.target.value)}
                  className="rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newBlockedDate && !localPickup.blockedDates.includes(newBlockedDate)) {
                      setLocalPickup({
                        ...localPickup,
                        blockedDates: [...localPickup.blockedDates, newBlockedDate],
                      });
                      setNewBlockedDate('');
                    }
                  }}
                  className="cursor-pointer rounded-full border border-burgundy/30 px-4 py-2 text-xs font-medium text-burgundy"
                >
                  Block Date
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {localPickup.blockedDates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() =>
                      setLocalPickup({
                        ...localPickup,
                        blockedDates: localPickup.blockedDates.filter((x) => x !== d),
                      })
                    }
                    className="cursor-pointer rounded-full bg-cream px-3 py-1 text-xs text-burgundy"
                  >
                    {d} &times;
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="cursor-pointer rounded-full bg-burgundy px-6 py-2.5 text-sm font-medium text-surface"
            >
              Save Pickup Schedule
            </button>
          </form>
        )}

        {/* Tab 5: Payment & Tax */}
        {tab === 'payments' && (
          <form
            onSubmit={savePayment}
            className="mt-8 max-w-2xl space-y-4 rounded-3xl border border-gold/25 bg-surface p-7 shadow-xs"
          >
            <h2 className="font-serif text-xl font-semibold text-burgundy">
              Future UPI, Discount &amp; GST Configuration
            </h2>
            <p className="text-xs text-cocoa-muted">
              Payments remain disabled automatically for orders containing unpriced (₹XXXX) items.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">UPI ID</label>
                <input
                  type="text"
                  value={localPayment.upiId}
                  onChange={(e) => setLocalPayment({ ...localPayment, upiId: e.target.value })}
                  placeholder="shopname@upi"
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Discount (%)</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step={0.5}
                  value={localPayment.discountPercent}
                  onChange={(e) =>
                    setLocalPayment({ ...localPayment, discountPercent: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">GST (%)</label>
                <input
                  type="number"
                  min={0}
                  max={28}
                  step={0.5}
                  value={localPayment.gstPercent}
                  onChange={(e) =>
                    setLocalPayment({ ...localPayment, gstPercent: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Payment Instructions</label>
              <textarea
                rows={2}
                value={localPayment.paymentInstructions}
                onChange={(e) =>
                  setLocalPayment({ ...localPayment, paymentInstructions: e.target.value })
                }
                className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-full bg-burgundy px-6 py-2.5 text-sm font-medium text-surface"
            >
              Save Settings
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

function ProductRow({
  product,
  onSave,
}: {
  product: CatalogProduct;
  onSave: (
    p: CatalogProduct,
    patch: { pricePerKg?: number | null; isPriceConfigured?: boolean; isAvailable?: boolean }
  ) => Promise<void>;
}) {
  const [priceInput, setPriceInput] = useState(
    product.isPriceConfigured && product.pricePerKg !== null ? String(product.pricePerKg) : ''
  );

  useEffect(() => {
    setPriceInput(
      product.isPriceConfigured && product.pricePerKg !== null ? String(product.pricePerKg) : ''
    );
  }, [product.isPriceConfigured, product.pricePerKg]);

  return (
    <tr className="border-b border-gold/15">
      <td className="py-2.5 pr-3 font-semibold text-burgundy">{product.name}</td>
      <td className="py-2.5 pr-3">
        <input
          type="number"
          min={0}
          step={1}
          placeholder="XXXX"
          value={priceInput}
          onChange={(e) => setPriceInput(e.target.value)}
          className="w-28 rounded-lg border border-gold/40 bg-cream-light px-2.5 py-1 text-xs"
        />
      </td>
      <td className="py-2.5 pr-3">
        <button
          type="button"
          onClick={() => void onSave(product, { isAvailable: !product.isAvailable })}
          className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold ${
            product.isAvailable ? 'bg-cream text-burgundy' : 'bg-cocoa/15 text-cocoa-muted'
          }`}
        >
          {product.isAvailable ? 'Available' : 'Out of Stock'}
        </button>
      </td>
      <td className="py-2.5 text-right">
        <button
          type="button"
          onClick={() => {
            const val = priceInput.trim() === '' ? null : Number(priceInput);
            void onSave(product, {
              pricePerKg: val,
              isPriceConfigured: Boolean(val !== null && val > 0),
            });
          }}
          className="cursor-pointer rounded-full bg-burgundy px-3.5 py-1 text-[11px] font-medium text-surface hover:bg-burgundy-dark"
        >
          Save
        </button>
      </td>
    </tr>
  );
}
