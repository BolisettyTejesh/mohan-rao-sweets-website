import { type ChangeEvent, type FormEvent, useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Home,
  ImageOff,
  Lock,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ADMIN_TRANSLATIONS, type AdminLang } from '../i18n/adminTranslations';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  AdminStats,
  CatalogProduct,
  OrderRecord,
  OrderStatus,
  PaymentSettings,
  PaymentStatus,
  PickupSettings,
  ProductType,
} from '../types/phase2';
import { prepareProductImageUpload } from '../utils/imageResize';
import { formatTime12h } from '../utils/pickup';
import { getDisplayProductName } from '../utils/productDisplay';
import { computeDiscountPercent, formatInr, formatWeight } from '../utils/quantity';

type AdminTab = 'home' | 'products' | 'add' | 'orders' | 'prices' | 'schedule' | 'settings';

const ADMIN_LANG_KEY = 'mrs_admin_lang';
const TAB_TOKEN_KEY = 'mrs_admin_tab_token';
const RETENTION_MS = 48 * 60 * 60 * 1000;

function getAdminProductDisplayName(
  productId: string,
  baseName: string,
  productType: ProductType,
  lang: AdminLang
): string {
  const localizedBase =
    lang === 'te' ? (TRANSLATIONS.te.sweets.itemNames[productId] ?? baseName) : baseName;
  return getDisplayProductName(localizedBase, productType);
}

function getTabToken(): string {
  try {
    return sessionStorage.getItem(TAB_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function setTabToken(token: string): void {
  try {
    if (token) sessionStorage.setItem(TAB_TOKEN_KEY, token);
    else sessionStorage.removeItem(TAB_TOKEN_KEY);
  } catch {
    // ignore
  }
}

interface OptionDraft {
  id?: string;
  optionName: string;
  description: string;
  sellingPrice: string;
  originalPrice: string;
  isAvailable: boolean;
}

function defaultOptionsForType(type: 'box' | 'packet'): OptionDraft[] {
  const label = type === 'box' ? 'Box' : 'Packet';
  return [
    { optionName: `Small ${label}`, description: '', sellingPrice: '', originalPrice: '', isAvailable: true },
    { optionName: `Medium ${label}`, description: '', sellingPrice: '', originalPrice: '', isAvailable: true },
    { optionName: `Large ${label}`, description: '', sellingPrice: '', originalPrice: '', isAvailable: true },
  ];
}

interface ProductFormState {
  editingId: string | null;
  name: string;
  productType: ProductType;
  description: string;
  image: string | null;
  isAvailable: boolean;
  price250g: string;
  originalPrice250g: string;
  price500g: string;
  originalPrice500g: string;
  price1kg: string;
  originalPrice1kg: string;
  options: OptionDraft[];
}

const EMPTY_FORM: ProductFormState = {
  editingId: null,
  name: '',
  productType: 'normal',
  description: '',
  image: null,
  isAvailable: true,
  price250g: '',
  originalPrice250g: '',
  price500g: '',
  originalPrice500g: '',
  price1kg: '',
  originalPrice1kg: '',
  options: [],
};

function toStr(n: number | null | undefined): string {
  return n !== null && n !== undefined && n > 0 ? String(n) : '';
}

function parseNumOrNull(s: string): number | null {
  const trimmed = s.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

function getRetentionInfo(completedAt: string, remainingSuffix: string, dueCleanup: string) {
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
    remainingLabel = dueCleanup;
  } else {
    const totalMinutes = Math.floor(remainingMs / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    remainingLabel = `${hours}h ${mins}m ${remainingSuffix}`;
  }
  return { completedLabel, deleteLabel, remainingLabel };
}

export function AdminPage() {
  const { products, pickupSettings, paymentSettings, refreshCatalog, navigate } = useStore();

  const [adminLang, setAdminLang] = useState<AdminLang>(() => {
    try {
      const saved = localStorage.getItem(ADMIN_LANG_KEY);
      return saved === 'te' ? 'te' : 'en';
    } catch {
      return 'en';
    }
  });

  const changeAdminLang = (next: AdminLang) => {
    setAdminLang(next);
    try {
      localStorage.setItem(ADMIN_LANG_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const at = ADMIN_TRANSLATIONS[adminLang];

  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>('home');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [productSearch, setProductSearch] = useState('');
  const [saveNotice, setSaveNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Add / Edit Product guided form state
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CatalogProduct | null>(null);

  // Pickup & Payment settings
  const [localPickup, setLocalPickup] = useState<PickupSettings>(pickupSettings);
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [localPayment, setLocalPayment] = useState<PaymentSettings>(paymentSettings);

  // Change Admin Password state
  const [showPwdForm, setShowPwdForm] = useState(false);
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwdText, setShowPwdText] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [savingPwd, setSavingPwd] = useState(false);
  const [loginBanner, setLoginBanner] = useState<string | null>(null);

  useEffect(() => setLocalPickup(pickupSettings), [pickupSettings]);
  useEffect(() => setLocalPayment(paymentSettings), [paymentSettings]);

  const flash = (text: string, type: 'ok' | 'err' = 'ok') => {
    setSaveNotice({ type, text });
    window.setTimeout(() => setSaveNotice(null), 3500);
  };

  const adminFetch = useCallback(async (url: string, init: RequestInit = {}) => {
    const token = getTabToken();
    const headers: Record<string, string> = {
      ...((init.headers as Record<string, string>) || {}),
    };
    if (token) headers['X-Admin-Tab-Token'] = token;
    const res = await fetch(url, { ...init, headers, cache: 'no-store' });
    if (res.status === 401) {
      setTabToken('');
      setAuthenticated(false);
    }
    return res;
  }, []);

  const loadOrders = useCallback(async () => {
    const qs = new URLSearchParams();
    if (searchQuery.trim()) qs.set('search', searchQuery.trim());
    if (statusFilter !== 'all') qs.set('status', statusFilter);
    const res = await adminFetch(`/api/admin-orders?${qs.toString()}`);
    if (res.ok) {
      const data = (await res.json()) as { orders: OrderRecord[]; stats: AdminStats };
      setOrders(data.orders);
      setStats(data.stats);
    }
  }, [adminFetch, searchQuery, statusFilter]);

  useEffect(() => {
    void (async () => {
      try {
        const res = await adminFetch('/api/admin-auth');
        const data = (await res.json()) as { authenticated: boolean; configured: boolean };
        setAuthenticated(Boolean(data.authenticated));
        setConfigured(Boolean(data.configured));
      } finally {
        setAuthChecked(true);
      }
    })();
  }, [adminFetch]);

  useEffect(() => {
    if (authenticated) {
      void loadOrders();
    }
  }, [authenticated, loadOrders]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoginBanner(null);
    const res = await fetch('/api/admin-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = (await res.json()) as {
      authenticated?: boolean;
      tabToken?: string;
      error?: string;
    };
    if (!res.ok || !data.authenticated || !data.tabToken) {
      setAuthError(data.error || 'Invalid credentials.');
      return;
    }
    setTabToken(data.tabToken);
    setPassword('');
    setAuthenticated(true);
  };

  const handleLogout = async () => {
    await adminFetch('/api/admin-auth', { method: 'DELETE' });
    setTabToken('');
    setAuthenticated(false);
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    if (newPwd.trim().length < 12) {
      setPwdError(at.settings.minLengthHint);
      return;
    }
    if (newPwd.trim() !== confirmPwd.trim()) {
      setPwdError('New password and confirmation do not match.');
      return;
    }
    setSavingPwd(true);
    try {
      const res = await adminFetch('/api/admin-auth', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: curPwd,
          newPassword: newPwd,
          confirmPassword: confirmPwd,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setPwdError(data.error || 'Unable to change password.');
        return;
      }
      setCurPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setShowPwdForm(false);
      setTabToken('');
      setAuthenticated(false);
      setLoginBanner(at.settings.passwordChangedSuccess);
    } finally {
      setSavingPwd(false);
    }
  };

  const handleImageSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingImg(true);
    try {
      const prepared = await prepareProductImageUpload(file);
      const res = await adminFetch('/api/admin-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prepared),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        flash(data.error || 'Image upload failed.', 'err');
        return;
      }
      setForm((prev) => ({ ...prev, image: data.url! }));
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Unable to upload image.', 'err');
    } finally {
      setUploadingImg(false);
    }
  };

  const startAddNew = () => {
    setForm(EMPTY_FORM);
    setTab('add');
  };

  const startEditProduct = (product: CatalogProduct) => {
    setForm({
      editingId: product.id,
      name: product.name,
      productType: product.productType || 'normal',
      description: product.description || '',
      image: product.image,
      isAvailable: product.isAvailable,
      price250g: toStr(product.price250g),
      originalPrice250g: toStr(product.originalPrice250g),
      price500g: toStr(product.price500g),
      originalPrice500g: toStr(product.originalPrice500g),
      price1kg: toStr(product.price1kg ?? product.pricePerKg),
      originalPrice1kg: toStr(product.originalPrice1kg),
      options: (product.options || []).map((o) => ({
        id: o.id,
        optionName: o.optionName,
        description: o.description || '',
        sellingPrice: toStr(o.sellingPrice),
        originalPrice: toStr(o.originalPrice),
        isAvailable: o.isAvailable,
      })),
    });
    setTab('add');
  };

  const submitProductForm = async (addAnother: boolean) => {
    const cleanName = form.name.trim();
    if (cleanName.length < 2) {
      flash(at.product.errNameRequired, 'err');
      return;
    }
    if (!form.image) {
      flash(at.product.errImageRequired, 'err');
      return;
    }

    const p250 = parseNumOrNull(form.price250g);
    const o250 = parseNumOrNull(form.originalPrice250g);
    const p500 = parseNumOrNull(form.price500g);
    const o500 = parseNumOrNull(form.originalPrice500g);
    const p1k = parseNumOrNull(form.price1kg);
    const o1k = parseNumOrNull(form.originalPrice1kg);

    if (
      (o250 !== null && p250 !== null && p250 > o250) ||
      (o500 !== null && p500 !== null && p500 > o500) ||
      (o1k !== null && p1k !== null && p1k > o1k)
    ) {
      flash(at.product.errDiscountInvalid, 'err');
      return;
    }

    setSavingProduct(true);
    try {
      const payload = {
        ...(form.editingId ? { id: form.editingId } : {}),
        name: cleanName,
        productType: form.productType,
        description: form.description.trim() || null,
        image: form.image,
        isAvailable: form.isAvailable,
        price250g: form.productType === 'normal' ? p250 : null,
        originalPrice250g: form.productType === 'normal' && o250 && p250 ? o250 : null,
        price500g: form.productType === 'normal' ? p500 : null,
        originalPrice500g: form.productType === 'normal' && o500 && p500 ? o500 : null,
        price1kg: form.productType === 'normal' ? p1k : null,
        originalPrice1kg: form.productType === 'normal' && o1k && p1k ? o1k : null,
        options:
          form.productType !== 'normal'
            ? form.options
                .filter((o) => o.optionName.trim())
                .map((o, idx) => ({
                  id: o.id,
                  optionName: o.optionName.trim(),
                  description: o.description.trim() || null,
                  sellingPrice: parseNumOrNull(o.sellingPrice),
                  originalPrice: parseNumOrNull(o.originalPrice),
                  isAvailable: o.isAvailable,
                  sortOrder: idx + 1,
                }))
            : [],
      };

      const res = await adminFetch('/api/admin-products', {
        method: form.editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        flash(data.error || 'Could not save product.', 'err');
        return;
      }

      await refreshCatalog();
      flash(form.editingId ? at.product.updatedSuccess : at.product.addedSuccess, 'ok');

      if (addAnother && !form.editingId) {
        setForm(EMPTY_FORM);
      } else {
        setForm(EMPTY_FORM);
        setTab('products');
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const quickToggleAvailability = async (product: CatalogProduct) => {
    const res = await adminFetch('/api/admin-products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: product.id, isAvailable: !product.isAvailable }),
    });
    if (res.ok) {
      await refreshCatalog();
      flash(at.product.updatedSuccess, 'ok');
    }
  };

  const quickSaveTierPrices = async (
    product: CatalogProduct,
    patch: {
      productType?: ProductType;
      price250g?: number | null;
      originalPrice250g?: number | null;
      price500g?: number | null;
      originalPrice500g?: number | null;
      price1kg?: number | null;
      originalPrice1kg?: number | null;
      options?: Array<{
        id?: string;
        optionName: string;
        description: string | null;
        sellingPrice: number | null;
        originalPrice: number | null;
        isAvailable: boolean;
        sortOrder: number;
      }>;
    }
  ): Promise<boolean> => {
    const res = await adminFetch('/api/admin-products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: product.id, ...patch }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      flash(data.error || 'Could not save prices.', 'err');
      return false;
    }
    await refreshCatalog();
    flash(`${product.name} — ${at.product.pricesUpdatedSuccess}`, 'ok');
    return true;
  };

  const confirmDeleteProduct = async () => {
    if (!deleteTarget) return;
    const res = await adminFetch(`/api/admin-products?id=${encodeURIComponent(deleteTarget.id)}`, {
      method: 'DELETE',
    });
    const data = (await res.json()) as { action?: 'deleted' | 'archived'; error?: string };
    setDeleteTarget(null);
    if (!res.ok) {
      flash(data.error || 'Delete failed.', 'err');
      return;
    }
    await refreshCatalog();
    flash(data.action === 'archived' ? at.product.archivedSuccess : at.product.deletedSuccess, 'ok');
  };

  const updateOrder = async (
    orderId: string,
    patch: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    const res = await adminFetch('/api/admin-orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, ...patch }),
    });
    if (res.ok) {
      await loadOrders();
      flash(`${orderId} updated`, 'ok');
    }
  };

  const savePickup = async (e: FormEvent) => {
    e.preventDefault();
    const res = await adminFetch('/api/admin-orders', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'pickup', pickupSettings: localPickup }),
    });
    if (res.ok) {
      await refreshCatalog();
      flash(at.schedule.saved, 'ok');
    }
  };

  const savePayment = async (e: FormEvent) => {
    e.preventDefault();
    const res = await adminFetch('/api/admin-orders', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'payment', paymentSettings: localPayment }),
    });
    if (res.ok) {
      await refreshCatalog();
      flash(at.settings.saved, 'ok');
    }
  };

  const AdminLangToggle = () => (
    <div className="inline-flex items-center gap-1 rounded-full border border-gold/45 bg-surface p-1 shadow-xs">
      <Globe className="ml-2 h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
      <button
        type="button"
        onClick={() => changeAdminLang('en')}
        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
          adminLang === 'en' ? 'bg-burgundy text-surface' : 'text-cocoa hover:text-burgundy'
        }`}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => changeAdminLang('te')}
        style={{ fontFamily: 'var(--font-telugu)' }}
        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
          adminLang === 'te' ? 'bg-burgundy text-surface' : 'text-cocoa hover:text-burgundy'
        }`}
      >
        తెలుగు
      </button>
    </div>
  );

  if (!authChecked) {
    return (
      <section className="min-h-[70vh] bg-cream py-20 text-center text-sm text-cocoa-muted">
        {at.checkingSession}
      </section>
    );
  }

  if (!authenticated) {
    return (
      <section
        className="min-h-screen bg-cream px-4 py-12"
        style={adminLang === 'te' ? { fontFamily: 'var(--font-telugu)' } : undefined}
      >
        <div className="mx-auto mb-6 flex max-w-md justify-end">
          <AdminLangToggle />
        </div>
        <div className="mx-auto max-w-md rounded-3xl border border-gold/30 bg-surface p-8 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2.5 text-burgundy">
            <Lock className="h-5 w-5 text-gold-dark" />
            <h1 className="font-serif text-2xl font-semibold">{at.loginTitle}</h1>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-cocoa-muted">{at.loginSubtitle}</p>

          {loginBanner && (
            <div className="mt-4 rounded-2xl border border-emerald-300 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-900">
              {loginBanner}
            </div>
          )}

          {!configured && (
            <div className="mt-4 space-y-2 rounded-2xl border border-burgundy/25 bg-burgundy/10 p-4 text-xs text-burgundy">
              <p className="font-semibold">{at.notConfiguredTitle}</p>
              <p className="leading-relaxed text-cocoa">{at.notConfiguredHelp}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-cocoa">
                {at.passwordLabel}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-gold/40 bg-cream-light px-4 py-3 text-base focus:border-burgundy focus:outline-none"
              />
            </div>
            {authError && <p className="text-sm font-medium text-burgundy">{authError}</p>}
            <button
              type="submit"
              disabled={!configured}
              className="w-full cursor-pointer rounded-full bg-burgundy py-3.5 text-base font-semibold text-surface hover:bg-burgundy-dark disabled:opacity-50"
            >
              {at.signIn}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    const teName = (TRANSLATIONS.te.sweets.itemNames[p.id] ?? p.name).toLowerCase();
    return p.name.toLowerCase().includes(q) || teName.includes(q);
  });

  const todayLabel = new Date().toLocaleDateString(adminLang === 'te' ? 'te-IN' : 'en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: at.nav.home, icon: Home },
    { id: 'products', label: at.nav.products, icon: Package },
    { id: 'add', label: at.nav.addProduct, icon: Plus },
    { id: 'orders', label: at.nav.orders, icon: ShoppingBag },
    { id: 'prices', label: at.nav.prices, icon: Tag },
    { id: 'schedule', label: at.nav.schedule, icon: Calendar },
    { id: 'settings', label: at.nav.settings, icon: CreditCard },
  ];

  // Live preview discount helpers for Guided Form
  const preview1kg = parseNumOrNull(form.price1kg);
  const previewOrig1kg = parseNumOrNull(form.originalPrice1kg);
  const preview500g = parseNumOrNull(form.price500g);
  const preview250g = parseNumOrNull(form.price250g);
  const previewDisc1kg = computeDiscountPercent(previewOrig1kg, preview1kg);
  const previewDisc500g = computeDiscountPercent(parseNumOrNull(form.originalPrice500g), preview500g);
  const previewDisc250g = computeDiscountPercent(parseNumOrNull(form.originalPrice250g), preview250g);

  return (
    <section
      className="min-h-screen bg-cream pb-16"
      style={adminLang === 'te' ? { fontFamily: 'var(--font-telugu)' } : undefined}
    >
      {/* Top Burgundy Owner Header */}
      <header className="border-b border-gold/30 bg-burgundy text-surface shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-10">
          <div>
            <p className="text-xs font-semibold tracking-wider text-gold-soft uppercase">
              {at.ownerConsole}
            </p>
            <h1 className="font-serif text-xl font-bold sm:text-2xl">{at.welcomeTitle}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <AdminLangToggle />
            <button
              type="button"
              onClick={() => {
                void loadOrders();
                void refreshCatalog();
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-soft/40 bg-burgundy-dark px-3.5 py-2 text-xs font-semibold text-surface hover:bg-burgundy"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-bold text-burgundy hover:bg-gold-soft"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{at.nav.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-10">
        {/* 8-item Touch-Friendly Navigation */}
        <nav className="flex flex-wrap gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'add') setForm(EMPTY_FORM);
                  setTab(item.id);
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${
                  active
                    ? 'bg-burgundy text-surface shadow-sm'
                    : 'border border-gold/30 bg-surface text-cocoa hover:border-burgundy/40'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-gold-soft' : 'text-gold-dark'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Save / Error Banner */}
        {saveNotice && (
          <div
            className={`mt-5 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold shadow-xs ${
              saveNotice.type === 'ok'
                ? 'border border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border border-burgundy/30 bg-burgundy/10 text-burgundy'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{saveNotice.text}</span>
          </div>
        )}

        {/* TAB 1: HOME */}
        {tab === 'home' && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-gold/30 bg-surface p-6 shadow-xs">
              <div>
                <p className="text-xs font-semibold text-gold-dark">{todayLabel}</p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-burgundy">
                  {at.welcomeTitle}
                </h2>
                <p className="mt-1 text-sm text-cocoa-muted">{at.welcomeSub}</p>
              </div>
              <button
                type="button"
                onClick={startAddNew}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-burgundy px-6 py-3.5 text-sm font-bold text-surface shadow-sm hover:bg-burgundy-dark"
              >
                <Plus className="h-4 w-4 text-gold-soft" />
                <span>{at.product.addNewBtn}</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: at.stats.totalProducts, val: products.length, go: 'products' as AdminTab },
                {
                  label: at.stats.productsWithoutPrices,
                  val: products.filter((p) => !p.isPriceConfigured).length,
                  go: 'prices' as AdminTab,
                },
                { label: at.stats.totalOrders, val: stats?.total ?? 0, go: 'orders' as AdminTab },
                {
                  label: at.stats.awaitingConfirmation,
                  val: stats?.awaitingConfirmation ?? 0,
                  go: 'orders' as AdminTab,
                },
                { label: at.stats.preparing, val: stats?.preparing ?? 0, go: 'orders' as AdminTab },
                {
                  label: at.stats.readyForPickup,
                  val: stats?.readyForPickup ?? 0,
                  go: 'orders' as AdminTab,
                },
                { label: at.stats.completed, val: stats?.completed ?? 0, go: 'orders' as AdminTab },
              ].map((card) => (
                <button
                  key={card.label}
                  type="button"
                  onClick={() => setTab(card.go)}
                  className="cursor-pointer rounded-2xl border border-gold/25 bg-surface p-6 text-left shadow-xs transition-transform hover:-translate-y-0.5 hover:border-burgundy/40"
                >
                  <p className="text-sm font-medium text-cocoa-muted">{card.label}</p>
                  <p className="mt-2 font-serif text-4xl font-bold text-burgundy">{card.val}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {tab === 'products' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="search"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder={at.product.searchPlaceholder}
                className="w-full max-w-sm rounded-2xl border border-gold/40 bg-surface px-4 py-3 text-sm focus:border-burgundy focus:outline-none"
              />
              <button
                type="button"
                onClick={startAddNew}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-bold text-surface shadow-sm hover:bg-burgundy-dark"
              >
                <Plus className="h-4 w-4 text-gold-soft" />
                <span>{at.product.addNewBtn}</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-gold/25 bg-surface shadow-xs"
                >
                  <div className="relative aspect-[4/3] w-full bg-cream-light">
                    {p.image ? (
                      <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-cocoa-muted">
                        <ImageOff className="h-8 w-8" />
                      </div>
                    )}
                    <span
                      className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold ${
                        p.isAvailable
                          ? 'bg-emerald-700 text-white'
                          : 'bg-cocoa/85 text-cream'
                      }`}
                    >
                      {p.isAvailable ? at.product.available : at.product.outOfStock}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-serif text-lg font-bold text-burgundy">
                      {getAdminProductDisplayName(p.id, p.name, p.productType, adminLang)}
                    </h3>
                    {p.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-cocoa-muted">{p.description}</p>
                    )}

                    <div className="mt-3 space-y-1 text-xs text-cocoa">
                      {!p.isPriceConfigured ? (
                        <p className="font-semibold text-gold-dark">{at.product.pricePending}</p>
                      ) : p.productType === 'normal' ? (
                        <>
                          {p.price250g && <p>250 g: <strong>{formatInr(p.price250g)}</strong></p>}
                          {p.price500g && <p>500 g: <strong>{formatInr(p.price500g)}</strong></p>}
                          {(p.price1kg ?? p.pricePerKg) && (
                            <p>1 kg: <strong>{formatInr((p.price1kg ?? p.pricePerKg)!)}</strong></p>
                          )}
                        </>
                      ) : (
                        (p.options || []).map((opt) => (
                          <p key={opt.id}>
                            {opt.optionName}:{' '}
                            <strong>
                              {opt.sellingPrice ? formatInr(opt.sellingPrice) : '₹XXXX'}
                            </strong>
                          </p>
                        ))
                      )}
                    </div>

                    <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                      <button
                        type="button"
                        onClick={() => startEditProduct(p)}
                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-burgundy px-3 py-2.5 text-xs font-semibold text-surface hover:bg-burgundy-dark"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{at.product.edit}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void quickToggleAvailability(p)}
                        className="cursor-pointer rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-xs font-semibold text-cocoa hover:border-burgundy"
                      >
                        {p.isAvailable ? at.product.markOutOfStock : at.product.markAvailable}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="col-span-2 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-burgundy/30 bg-burgundy/5 px-3 py-2 text-xs font-semibold text-burgundy hover:bg-burgundy/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{at.product.delete}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ADD / EDIT PRODUCT (GUIDED 8-STEP FLOW) */}
        {tab === 'add' && (
          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <div className="space-y-5 rounded-3xl border border-gold/30 bg-surface p-6 shadow-xs lg:col-span-7 sm:p-8">
              <h2 className="font-serif text-2xl font-bold text-burgundy">
                {form.editingId ? at.product.editTitle : at.product.addTitle}
              </h2>

              {/* STEP 1 */}
              <div className="space-y-3 rounded-2xl border border-gold/25 bg-cream-light p-4">
                <p className="text-xs font-bold tracking-wide text-gold-dark uppercase">
                  {at.product.step1}
                </p>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-cocoa">
                    Product Type
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'normal', label: 'NORMAL', sub: '250g / 500g / 1kg' },
                        { id: 'box', label: 'BOX', sub: 'Small / Med / Large' },
                        { id: 'packet', label: 'PACKET', sub: 'Small / Med / Large' },
                      ] as const
                    ).map((pt) => {
                      const active = form.productType === pt.id;
                      return (
                        <button
                          key={pt.id}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              productType: pt.id,
                              options:
                                pt.id !== 'normal' && prev.options.length === 0
                                  ? defaultOptionsForType(pt.id)
                                  : prev.options,
                            }))
                          }
                          className={`cursor-pointer rounded-2xl border p-3 text-left transition-all ${
                            active
                              ? 'border-burgundy bg-burgundy text-surface shadow-xs'
                              : 'border-gold/40 bg-surface text-cocoa hover:border-burgundy/40'
                          }`}
                        >
                          <p className="text-xs font-bold tracking-wider">{pt.label}</p>
                          <p
                            className={`mt-0.5 text-[11px] ${
                              active ? 'text-gold-soft' : 'text-cocoa-muted'
                            }`}
                          >
                            {pt.sub}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-cocoa">
                    {at.product.nameLabel}
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={at.product.namePlaceholder}
                    className="w-full rounded-xl border border-gold/40 bg-surface px-4 py-3 text-base focus:border-burgundy focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-cocoa">
                    {at.product.descLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder={at.product.descPlaceholder}
                    className="w-full rounded-xl border border-gold/40 bg-surface px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-cocoa">
                    {at.product.availabilityLabel}
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, isAvailable: true })}
                      className={`flex-1 cursor-pointer rounded-xl py-2.5 text-sm font-semibold ${
                        form.isAvailable
                          ? 'bg-emerald-700 text-white'
                          : 'border border-gold/40 bg-surface text-cocoa'
                      }`}
                    >
                      {at.product.available}
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, isAvailable: false })}
                      className={`flex-1 cursor-pointer rounded-xl py-2.5 text-sm font-semibold ${
                        !form.isAvailable
                          ? 'bg-cocoa text-cream'
                          : 'border border-gold/40 bg-surface text-cocoa'
                      }`}
                    >
                      {at.product.outOfStock}
                    </button>
                  </div>
                </div>
              </div>

              {/* STEP 2 */}
              <div className="space-y-3 rounded-2xl border border-gold/25 bg-cream-light p-4">
                <p className="text-xs font-bold tracking-wide text-gold-dark uppercase">
                  {at.product.step2}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-burgundy px-5 py-3 text-sm font-semibold text-surface hover:bg-burgundy-dark">
                    <Upload className="h-4 w-4 text-gold-soft" />
                    <span>
                      {uploadingImg
                        ? at.product.uploading
                        : form.image
                          ? at.product.replaceImage
                          : at.product.uploadBtn}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageSelect}
                      disabled={uploadingImg}
                      className="hidden"
                    />
                  </label>
                  {form.image && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, image: null })}
                      className="cursor-pointer rounded-full border border-burgundy/30 bg-surface px-4 py-2.5 text-xs font-semibold text-burgundy"
                    >
                      {at.product.removeImage}
                    </button>
                  )}
                </div>
                <p className="text-xs text-cocoa-muted">{at.product.imageHint}</p>
              </div>

              {/* STEPS 3, 4, 5 & 6: NORMAL WEIGHT PRICING OR BOX/PACKET OPTIONS */}
              {form.productType === 'normal' ? (
                <div className="space-y-4 rounded-2xl border border-gold/25 bg-cream-light p-4">
                  <p className="text-xs font-bold tracking-wide text-gold-dark uppercase">
                    {at.product.step3} &middot; {at.product.step4} &middot; {at.product.step5}
                  </p>
                  <p className="text-xs text-cocoa-muted">{at.product.step6}</p>

                  {[
                    {
                      title: at.product.price250gLabel,
                      sellKey: 'price250g' as const,
                      origKey: 'originalPrice250g' as const,
                      disc: previewDisc250g,
                    },
                    {
                      title: at.product.price500gLabel,
                      sellKey: 'price500g' as const,
                      origKey: 'originalPrice500g' as const,
                      disc: previewDisc500g,
                    },
                    {
                      title: at.product.price1kgLabel,
                      sellKey: 'price1kg' as const,
                      origKey: 'originalPrice1kg' as const,
                      disc: previewDisc1kg,
                    },
                  ].map((tier) => (
                    <div
                      key={tier.sellKey}
                      className="rounded-xl border border-gold/30 bg-surface p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-burgundy">{tier.title}</p>
                        {tier.disc > 0 && (
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-burgundy px-2.5 py-0.5 text-xs font-bold text-gold-soft">
                              {tier.disc}
                              {at.product.discountActive}
                            </span>
                            <button
                              type="button"
                              onClick={() => setForm({ ...form, [tier.origKey]: '' })}
                              className="cursor-pointer text-xs font-semibold text-burgundy underline"
                            >
                              {at.product.removeDiscount}
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="mt-2 grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-cocoa">
                            {at.product.offerPriceLabel}
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="1"
                            value={form[tier.sellKey]}
                            onChange={(e) => setForm({ ...form, [tier.sellKey]: e.target.value })}
                            placeholder="₹"
                            className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-cocoa-muted">
                            {at.product.originalPriceLabel}
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="1"
                            value={form[tier.origKey]}
                            onChange={(e) => setForm({ ...form, [tier.origKey]: e.target.value })}
                            placeholder="Optional ₹"
                            className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3 rounded-2xl border border-gold/25 bg-cream-light p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold tracking-wide text-gold-dark uppercase">
                      {form.productType === 'box' ? 'Box Options' : 'Packet Options'}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          options: [
                            ...prev.options,
                            {
                              optionName: '',
                              description: '',
                              sellingPrice: '',
                              originalPrice: '',
                              isAvailable: true,
                            },
                          ],
                        }))
                      }
                      className="cursor-pointer rounded-full bg-burgundy px-3.5 py-1.5 text-xs font-bold text-surface"
                    >
                      + Add Option
                    </button>
                  </div>

                  {form.options.map((opt, idx) => {
                    const disc = computeDiscountPercent(
                      parseNumOrNull(opt.originalPrice),
                      parseNumOrNull(opt.sellingPrice)
                    );
                    return (
                      <div
                        key={idx}
                        className="space-y-2 rounded-xl border border-gold/30 bg-surface p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-burgundy">
                            Option #{idx + 1} {disc > 0 ? `(${disc}% OFF)` : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                options: prev.options.filter((_, i) => i !== idx),
                              }))
                            }
                            className="cursor-pointer text-xs font-semibold text-burgundy underline"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            value={opt.optionName}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                options: prev.options.map((o, i) =>
                                  i === idx ? { ...o, optionName: e.target.value } : o
                                ),
                              }))
                            }
                            placeholder="e.g. Small Box"
                            className="rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-xs"
                          />
                          <input
                            type="text"
                            value={opt.description}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                options: prev.options.map((o, i) =>
                                  i === idx ? { ...o, description: e.target.value } : o
                                ),
                              }))
                            }
                            placeholder="Size/weight (e.g. 500 g)"
                            className="rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-xs"
                          />
                          <input
                            type="number"
                            min={0}
                            value={opt.sellingPrice}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                options: prev.options.map((o, i) =>
                                  i === idx ? { ...o, sellingPrice: e.target.value } : o
                                ),
                              }))
                            }
                            placeholder="Selling Price ₹"
                            className="rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-xs"
                          />
                          <input
                            type="number"
                            min={0}
                            value={opt.originalPrice}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                options: prev.options.map((o, i) =>
                                  i === idx ? { ...o, originalPrice: e.target.value } : o
                                ),
                              }))
                            }
                            placeholder="Original Price ₹ (Optional)"
                            className="rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-xs"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* STEP 8: ACTIONS */}
              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold tracking-wide text-gold-dark uppercase">
                  {at.product.step8}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={savingProduct || uploadingImg}
                    onClick={() => void submitProductForm(false)}
                    className="cursor-pointer rounded-full bg-burgundy px-7 py-3.5 text-sm font-bold text-surface shadow-sm hover:bg-burgundy-dark disabled:opacity-50"
                  >
                    {form.editingId ? at.product.updateProduct : at.product.saveProduct}
                  </button>
                  {!form.editingId && (
                    <button
                      type="button"
                      disabled={savingProduct || uploadingImg}
                      onClick={() => void submitProductForm(true)}
                      className="cursor-pointer rounded-full border border-burgundy bg-cream-light px-6 py-3.5 text-sm font-bold text-burgundy hover:bg-cream-deep disabled:opacity-50"
                    >
                      {at.product.saveAndAddAnother}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setForm(EMPTY_FORM);
                      setTab('products');
                    }}
                    className="cursor-pointer rounded-full border border-gold/40 bg-surface px-6 py-3.5 text-sm font-semibold text-cocoa"
                  >
                    {at.product.cancel}
                  </button>
                </div>
              </div>
            </div>

            {/* STEP 7: LIVE CUSTOMER CARD PREVIEW */}
            <div className="lg:col-span-5">
              <div className="sticky top-6 space-y-3 rounded-3xl border border-gold/30 bg-surface p-6 shadow-xs">
                <p className="text-xs font-bold tracking-wide text-gold-dark uppercase">
                  {at.product.step7}
                </p>
                <p className="text-xs text-cocoa-muted">{at.product.previewTitle}</p>

                <div className="overflow-hidden rounded-3xl border border-gold/25 bg-surface shadow-[var(--shadow-card)]">
                  <div className="relative aspect-[4/3] w-full bg-cream-light">
                    {form.image ? (
                      <img
                        src={form.image}
                        alt={form.name || 'Preview'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-cocoa-muted">
                        <ImageOff className="h-8 w-8" />
                      </div>
                    )}
                    {!form.isAvailable && (
                      <span className="absolute top-3 left-3 rounded-full bg-cocoa/85 px-3 py-1 text-xs font-semibold text-cream">
                        {at.product.outOfStock}
                      </span>
                    )}
                    {form.isAvailable && previewDisc1kg > 0 && (
                      <span className="absolute top-3 right-3 rounded-full bg-burgundy px-3 py-1 text-xs font-bold text-gold-soft">
                        {previewDisc1kg}% OFF
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-serif text-lg font-semibold text-burgundy">
                      {getDisplayProductName(
                        form.name.trim() || at.product.namePlaceholder,
                        form.productType
                      )}
                    </h3>
                    {form.description.trim() && (
                      <p className="mt-1 text-xs text-cocoa-muted">{form.description.trim()}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-baseline gap-2">
                      {preview1kg ? (
                        <>
                          {previewOrig1kg && previewDisc1kg > 0 && (
                            <span className="text-xs text-cocoa-muted line-through">
                              {formatInr(previewOrig1kg)}
                            </span>
                          )}
                          <span className="text-base font-bold text-burgundy">
                            {formatInr(preview1kg)}
                          </span>
                          <span className="text-xs text-cocoa-muted">/ 1 kg</span>
                        </>
                      ) : preview500g ? (
                        <span className="text-base font-bold text-burgundy">
                          {formatInr(preview500g)} / 500 g
                        </span>
                      ) : preview250g ? (
                        <span className="text-base font-bold text-burgundy">
                          {formatInr(preview250g)} / 250 g
                        </span>
                      ) : (
                        <span className="text-sm font-semibold text-gold-dark">₹XXXX / kg</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ORDERS */}
        {tab === 'orders' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={at.orders.searchPlaceholder}
                className="w-full max-w-sm rounded-2xl border border-gold/40 bg-surface px-4 py-3 text-sm"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-2xl border border-gold/40 bg-surface px-4 py-3 text-sm"
              >
                <option value="all">{at.orders.allStatuses}</option>
                {(Object.keys(at.orderStatuses) as OrderStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {at.orderStatuses[st]}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-2xl border border-gold/35 bg-cream-light p-4 text-xs text-cocoa">
              <p className="font-bold text-burgundy">{at.orders.retentionNoticeTitle}</p>
              <p className="mt-1 leading-relaxed text-cocoa-muted">{at.orders.retentionNoticeBody}</p>
            </div>

            {orders.length === 0 ? (
              <p className="rounded-3xl border border-gold/25 bg-surface p-10 text-center text-sm text-cocoa-muted">
                {at.orders.noOrders}
              </p>
            ) : (
              <div className="space-y-4">
                {orders.map((ord) => (
                  <div
                    key={ord.orderId}
                    className="rounded-3xl border border-gold/30 bg-surface p-6 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gold/20 pb-4">
                      <div>
                        <p className="font-serif text-xl font-bold text-burgundy">
                          {ord.orderId} &middot; {ord.customerName}
                        </p>
                        <p className="mt-1 text-sm text-cocoa">
                          <strong>{ord.primaryPhone}</strong> &middot; {ord.townVillage}
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-cocoa-muted">
                          <Clock className="h-3.5 w-3.5 text-gold-dark" />
                          <span>
                            {at.orders.pickupLabel}:{' '}
                            <strong>
                              {ord.requestedPickupDate} {formatTime12h(ord.requestedPickupTime)}
                            </strong>
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-burgundy/10 px-3.5 py-1.5 text-xs font-bold text-burgundy">
                          {at.orderStatuses[ord.orderStatus]}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/invoice?id=${encodeURIComponent(ord.orderId)}&token=${encodeURIComponent(
                                ord.customerAccessToken
                              )}`
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-xs font-semibold text-surface"
                        >
                          <FileText className="h-3.5 w-3.5 text-gold-soft" />
                          <span>{at.orders.invoiceBtn}</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                      {ord.items.map((it, idx) => {
                        const itemDisplay =
                          adminLang === 'te'
                            ? getDisplayProductName(
                                TRANSLATIONS.te.sweets.itemNames[it.productId] ?? it.productName,
                                it.productType || 'normal'
                              )
                            : it.productName;
                        return (
                          <span
                            key={idx}
                            className="rounded-full border border-gold/30 bg-cream-light px-3 py-1.5 font-medium"
                          >
                            {itemDisplay} (
                            {it.productType === 'box' || it.productType === 'packet'
                              ? `${it.selectedOption || 'Option'} × ${it.quantity ?? 1}`
                              : formatWeight(it.quantityGrams, adminLang)}
                            )
                          </span>
                        );
                      })}
                      <span className="ml-auto text-sm font-bold text-burgundy">
                        {ord.finalTotal !== null ? formatInr(ord.finalTotal) : 'Price Pending'}
                      </span>
                    </div>

                    {/* Large Touch-Friendly Action Buttons */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void updateOrder(ord.orderId, { orderStatus: 'confirmed' })}
                        className="cursor-pointer rounded-xl border border-gold/40 bg-cream-light px-4 py-2.5 text-xs font-bold text-burgundy hover:bg-cream-deep"
                      >
                        {at.orders.confirmBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateOrder(ord.orderId, { orderStatus: 'preparing' })}
                        className="cursor-pointer rounded-xl border border-gold/40 bg-cream-light px-4 py-2.5 text-xs font-bold text-burgundy hover:bg-cream-deep"
                      >
                        {at.orders.preparingBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateOrder(ord.orderId, { orderStatus: 'ready_for_pickup' })}
                        className="cursor-pointer rounded-xl bg-gold px-4 py-2.5 text-xs font-bold text-burgundy hover:bg-gold-soft"
                      >
                        {at.orders.readyBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateOrder(ord.orderId, { orderStatus: 'collected_completed' })}
                        className="cursor-pointer rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                      >
                        {at.orders.collectedBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateOrder(ord.orderId, { orderStatus: 'cancelled' })}
                        className="cursor-pointer rounded-xl border border-burgundy/30 bg-surface px-4 py-2.5 text-xs font-semibold text-burgundy hover:bg-burgundy/5"
                      >
                        {at.orders.cancelBtn}
                      </button>
                    </div>

                    {ord.orderStatus === 'collected_completed' &&
                      ord.completedAt &&
                      ord.paymentStatus !== 'refund_pending' &&
                      ord.paymentStatus !== 'refunded' && (() => {
                        const info = getRetentionInfo(
                          ord.completedAt,
                          at.orders.remainingSuffix,
                          at.orders.dueCleanup
                        );
                        return (
                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-gold/30 bg-cream-light px-3.5 py-2 text-xs text-cocoa">
                            <span>
                              {at.orders.completedLabel}: <strong>{info.completedLabel}</strong>
                            </span>
                            <span>
                              {at.orders.scheduledDeletionLabel}: <strong>{info.deleteLabel}</strong>
                            </span>
                            <span className="font-bold text-burgundy">{info.remainingLabel}</span>
                          </div>
                        );
                      })()}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: PRICES & DISCOUNTS */}
        {tab === 'prices' && (
          <div className="mt-6 space-y-4">
            <input
              type="search"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder={at.product.searchPlaceholder}
              className="w-full max-w-sm rounded-2xl border border-gold/40 bg-surface px-4 py-3 text-sm"
            />
            <div className="space-y-3">
              {filteredProducts.map((p) => (
                <QuickPriceRow
                  key={p.id}
                  product={p}
                  at={at}
                  adminLang={adminLang}
                  onSave={quickSaveTierPrices}
                />
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: PICKUP SCHEDULE */}
        {tab === 'schedule' && (
          <form
            onSubmit={savePickup}
            className="mt-6 max-w-2xl space-y-5 rounded-3xl border border-gold/25 bg-surface p-7 shadow-xs"
          >
            <h2 className="font-serif text-xl font-bold text-burgundy">{at.schedule.title}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">{at.schedule.openTime}</label>
                <input
                  type="time"
                  value={localPickup.openTime}
                  onChange={(e) => setLocalPickup({ ...localPickup, openTime: e.target.value })}
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{at.schedule.closeTime}</label>
                <input
                  type="time"
                  value={localPickup.closeTime}
                  onChange={(e) => setLocalPickup({ ...localPickup, closeTime: e.target.value })}
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{at.schedule.prepTime}</label>
                <input
                  type="number"
                  min={0}
                  max={720}
                  value={localPickup.prepTimeMinutes}
                  onChange={(e) =>
                    setLocalPickup({ ...localPickup, prepTimeMinutes: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{at.schedule.slotInterval}</label>
                <input
                  type="number"
                  min={15}
                  max={120}
                  step={15}
                  value={localPickup.slotIntervalMinutes}
                  onChange={(e) =>
                    setLocalPickup({ ...localPickup, slotIntervalMinutes: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {at.schedule.maxOrdersPerSlot}
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={localPickup.maxOrdersPerSlot ?? 20}
                  onChange={(e) =>
                    setLocalPickup({ ...localPickup, maxOrdersPerSlot: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">{at.schedule.blockedDate}</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={newBlockedDate}
                  onChange={(e) => setNewBlockedDate(e.target.value)}
                  className="rounded-xl border border-gold/40 bg-cream-light px-3 py-2 text-sm"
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
                  className="cursor-pointer rounded-xl bg-burgundy px-4 py-2 text-xs font-semibold text-surface"
                >
                  {at.schedule.addDate}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {localPickup.blockedDates.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-cream-light px-3 py-1 text-xs"
                  >
                    <span>{d}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setLocalPickup({
                          ...localPickup,
                          blockedDates: localPickup.blockedDates.filter((x) => x !== d),
                        })
                      }
                      className="cursor-pointer font-bold text-burgundy"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="cursor-pointer rounded-full bg-burgundy px-7 py-3 text-sm font-bold text-surface"
            >
              {at.schedule.save}
            </button>
          </form>
        )}

        {/* TAB 7: SETTINGS */}
        {tab === 'settings' && (
          <div className="mt-6 space-y-6">
            <form
              onSubmit={savePayment}
              className="max-w-2xl space-y-5 rounded-3xl border border-gold/25 bg-surface p-7 shadow-xs"
            >
              <h2 className="font-serif text-xl font-bold text-burgundy">{at.settings.title}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">{at.settings.upiId}</label>
                  <input
                    type="text"
                    value={localPayment.upiId}
                    onChange={(e) => setLocalPayment({ ...localPayment, upiId: e.target.value })}
                    className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">{at.settings.upiQrUrl}</label>
                  <input
                    type="text"
                    value={localPayment.upiQrUrl}
                    onChange={(e) => setLocalPayment({ ...localPayment, upiQrUrl: e.target.value })}
                    className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {at.settings.discountPercent}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    value={localPayment.discountPercent}
                    onChange={(e) =>
                      setLocalPayment({ ...localPayment, discountPercent: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">{at.settings.gstPercent}</label>
                  <input
                    type="number"
                    min={0}
                    max={28}
                    step="0.5"
                    value={localPayment.gstPercent}
                    onChange={(e) =>
                      setLocalPayment({ ...localPayment, gstPercent: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{at.settings.instructions}</label>
                <textarea
                  rows={3}
                  value={localPayment.paymentInstructions}
                  onChange={(e) =>
                    setLocalPayment({ ...localPayment, paymentInstructions: e.target.value })
                  }
                  className="w-full rounded-xl border border-gold/40 bg-cream-light px-3 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-burgundy px-7 py-3 text-sm font-bold text-surface"
              >
                {at.settings.save}
              </button>
            </form>

            {/* Change Admin Password Section */}
            <div className="max-w-2xl rounded-3xl border border-gold/30 bg-surface p-7 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Lock className="h-5 w-5 text-gold-dark" />
                  <h2 className="font-serif text-xl font-bold text-burgundy">
                    {at.settings.changePasswordTitle}
                  </h2>
                </div>
                {!showPwdForm && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowPwdForm(true);
                      setPwdError(null);
                    }}
                    className="cursor-pointer rounded-full bg-burgundy px-5 py-2.5 text-xs font-bold text-surface hover:bg-burgundy-dark"
                  >
                    {at.settings.changePasswordBtn}
                  </button>
                )}
              </div>

              {showPwdForm && (
                <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowPwdText((v) => !v)}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-burgundy"
                    >
                      {showPwdText ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      <span>
                        {showPwdText ? at.settings.hidePasswords : at.settings.showPasswords}
                      </span>
                    </button>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      {at.settings.currentPassword}
                    </label>
                    <input
                      type={showPwdText ? 'text' : 'password'}
                      required
                      value={curPwd}
                      onChange={(e) => setCurPwd(e.target.value)}
                      className="w-full rounded-xl border border-gold/40 bg-cream-light px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      {at.settings.newPassword}
                    </label>
                    <input
                      type={showPwdText ? 'text' : 'password'}
                      required
                      minLength={12}
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      className="w-full rounded-xl border border-gold/40 bg-cream-light px-3.5 py-2.5 text-sm"
                    />
                    <p className="mt-1 text-[11px] text-cocoa-muted">{at.settings.minLengthHint}</p>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      {at.settings.confirmPassword}
                    </label>
                    <input
                      type={showPwdText ? 'text' : 'password'}
                      required
                      minLength={12}
                      value={confirmPwd}
                      onChange={(e) => setConfirmPwd(e.target.value)}
                      className="w-full rounded-xl border border-gold/40 bg-cream-light px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  {pwdError && <p className="text-xs font-semibold text-burgundy">{pwdError}</p>}
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={savingPwd}
                      className="cursor-pointer rounded-full bg-burgundy px-6 py-2.5 text-xs font-bold text-surface hover:bg-burgundy-dark disabled:opacity-50"
                    >
                      {at.settings.changePasswordBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPwdForm(false);
                        setCurPwd('');
                        setNewPwd('');
                        setConfirmPwd('');
                        setPwdError(null);
                      }}
                      className="cursor-pointer rounded-full border border-gold/40 px-5 py-2.5 text-xs font-semibold text-cocoa"
                    >
                      {at.product.cancel}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-gold/35 bg-surface p-7 shadow-xl">
            <h3 className="font-serif text-xl font-bold text-burgundy">
              {at.product.deleteConfirm}
            </h3>
            <p className="mt-2 text-sm text-cocoa-muted">
              {getAdminProductDisplayName(
                deleteTarget.id,
                deleteTarget.name,
                deleteTarget.productType,
                adminLang
              )}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-full border border-gold/40 px-5 py-2.5 text-sm font-semibold text-cocoa"
              >
                {at.product.cancel}
              </button>
              <button
                type="button"
                onClick={() => void confirmDeleteProduct()}
                className="cursor-pointer rounded-full bg-burgundy px-6 py-2.5 text-sm font-bold text-surface hover:bg-burgundy-dark"
              >
                {at.product.yesDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function QuickPriceRow({
  product,
  at,
  adminLang,
  onSave,
}: {
  product: CatalogProduct;
  at: (typeof ADMIN_TRANSLATIONS)['en'];
  adminLang: AdminLang;
  onSave: (
    product: CatalogProduct,
    patch: {
      productType?: ProductType;
      price250g?: number | null;
      originalPrice250g?: number | null;
      price500g?: number | null;
      originalPrice500g?: number | null;
      price1kg?: number | null;
      originalPrice1kg?: number | null;
      options?: Array<{
        id?: string;
        optionName: string;
        description: string | null;
        sellingPrice: number | null;
        originalPrice: number | null;
        isAvailable: boolean;
        sortOrder: number;
      }>;
    }
  ) => Promise<boolean>;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pType, setPType] = useState<ProductType>(product.productType || 'normal');
  const [p250, setP250] = useState(toStr(product.price250g));
  const [o250, setO250] = useState(toStr(product.originalPrice250g));
  const [p500, setP500] = useState(toStr(product.price500g));
  const [o500, setO500] = useState(toStr(product.originalPrice500g));
  const [p1k, setP1k] = useState(toStr(product.price1kg ?? product.pricePerKg));
  const [o1k, setO1k] = useState(toStr(product.originalPrice1kg));
  const [opts, setOpts] = useState<OptionDraft[]>(() =>
    (product.options || []).map((o) => ({
      id: o.id,
      optionName: o.optionName,
      description: o.description || '',
      sellingPrice: toStr(o.sellingPrice),
      originalPrice: toStr(o.originalPrice),
      isAvailable: o.isAvailable,
    }))
  );

  useEffect(() => {
    setPType(product.productType || 'normal');
    setP250(toStr(product.price250g));
    setO250(toStr(product.originalPrice250g));
    setP500(toStr(product.price500g));
    setO500(toStr(product.originalPrice500g));
    setP1k(toStr(product.price1kg ?? product.pricePerKg));
    setO1k(toStr(product.originalPrice1kg));
    setOpts(
      (product.options || []).map((o) => ({
        id: o.id,
        optionName: o.optionName,
        description: o.description || '',
        sellingPrice: toStr(o.sellingPrice),
        originalPrice: toStr(o.originalPrice),
        isAvailable: o.isAvailable,
      }))
    );
  }, [product]);

  const saved1kg = product.price1kg ?? product.pricePerKg ?? null;
  const updatedLabel = product.updatedAt
    ? new Date(product.updatedAt).toLocaleDateString('en-IN', {
        dateStyle: 'medium',
      })
    : '—';

  const handleSave = async () => {
    setSaving(true);
    try {
      const ok = await onSave(product, {
        productType: pType,
        price250g: pType === 'normal' ? parseNumOrNull(p250) : null,
        originalPrice250g: pType === 'normal' ? parseNumOrNull(o250) : null,
        price500g: pType === 'normal' ? parseNumOrNull(p500) : null,
        originalPrice500g: pType === 'normal' ? parseNumOrNull(o500) : null,
        price1kg: pType === 'normal' ? parseNumOrNull(p1k) : null,
        originalPrice1kg: pType === 'normal' ? parseNumOrNull(o1k) : null,
        options:
          pType !== 'normal'
            ? opts
                .filter((o) => o.optionName.trim())
                .map((o, idx) => ({
                  id: o.id,
                  optionName: o.optionName.trim(),
                  description: o.description.trim() || null,
                  sellingPrice: parseNumOrNull(o.sellingPrice),
                  originalPrice: parseNumOrNull(o.originalPrice),
                  isAvailable: o.isAvailable,
                  sortOrder: idx + 1,
                }))
            : [],
      });
      if (ok) setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gold/25 bg-surface p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {product.image && (
            <img
              src={product.image}
              alt={product.name}
              className="h-14 w-14 rounded-xl object-cover"
            />
          )}
          <div>
            <p className="font-serif text-lg font-bold text-burgundy">
              {getAdminProductDisplayName(
                product.id,
                product.name,
                product.productType,
                adminLang
              )}
            </p>
            <p className="text-[11px] text-cocoa-muted">
              {at.product.lastUpdated}: {updatedLabel}
            </p>
          </div>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-burgundy px-5 py-2.5 text-xs font-bold text-surface hover:bg-burgundy-dark"
          >
            <Edit3 className="h-3.5 w-3.5 text-gold-soft" />
            <span>{at.product.editPrice}</span>
          </button>
        )}
      </div>

      {/* Current Saved Price Display */}
      {!editing ? (
        <div className="mt-4">
          <p className="mb-2 text-[11px] font-bold tracking-wider text-gold-dark uppercase">
            {at.product.currentPrice}
          </p>
          {!product.isPriceConfigured ? (
            <p className="text-sm font-semibold text-cocoa-muted">{at.product.noPriceSet}</p>
          ) : product.productType === 'normal' ? (
            <div className="grid gap-2.5 sm:grid-cols-3">
              {[
                { label: '250 g', sell: product.price250g ?? null, orig: product.originalPrice250g ?? null },
                { label: '500 g', sell: product.price500g ?? null, orig: product.originalPrice500g ?? null },
                { label: '1 kg', sell: saved1kg, orig: product.originalPrice1kg ?? null },
              ].map((tier) => {
                const disc = computeDiscountPercent(tier.orig, tier.sell);
                return (
                  <div
                    key={tier.label}
                    className="flex items-center justify-between rounded-xl border border-gold/25 bg-cream-light px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-cocoa">{tier.label}:</span>
                    <div className="flex items-baseline gap-1.5">
                      {tier.sell && tier.sell > 0 ? (
                        <>
                          {disc > 0 && tier.orig && (
                            <span className="text-xs text-cocoa-muted line-through">
                              {formatInr(tier.orig)}
                            </span>
                          )}
                          <span className="font-bold text-burgundy">{formatInr(tier.sell)}</span>
                          {disc > 0 && (
                            <span className="rounded-full bg-burgundy px-2 py-0.5 text-[10px] font-bold text-gold-soft">
                              {disc}% OFF
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-cocoa-muted">—</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-3">
              {(product.options || []).map((opt) => {
                const disc = computeDiscountPercent(opt.originalPrice, opt.sellingPrice);
                return (
                  <div
                    key={opt.id}
                    className="flex items-center justify-between rounded-xl border border-gold/25 bg-cream-light px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-cocoa">{opt.optionName}:</span>
                    <div className="flex items-baseline gap-1.5">
                      {opt.sellingPrice && opt.sellingPrice > 0 ? (
                        <>
                          {disc > 0 && opt.originalPrice && (
                            <span className="text-xs text-cocoa-muted line-through">
                              {formatInr(opt.originalPrice)}
                            </span>
                          )}
                          <span className="font-bold text-burgundy">
                            {formatInr(opt.sellingPrice)}
                          </span>
                          {disc > 0 && (
                            <span className="rounded-full bg-burgundy px-2 py-0.5 text-[10px] font-bold text-gold-soft">
                              {disc}% OFF
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-cocoa-muted">—</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 space-y-3 border-t border-gold/20 pt-4">
          <div className="flex gap-2">
            {(['normal', 'box', 'packet'] as const).map((pt) => (
              <button
                key={pt}
                type="button"
                onClick={() => {
                  setPType(pt);
                  if (pt !== 'normal' && opts.length === 0) {
                    setOpts(defaultOptionsForType(pt));
                  }
                }}
                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold uppercase ${
                  pType === pt
                    ? 'bg-burgundy text-surface'
                    : 'border border-gold/40 bg-cream-light text-cocoa'
                }`}
              >
                {pt}
              </button>
            ))}
          </div>

          {pType === 'normal' ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: '250 g', sell: p250, setSell: setP250, orig: o250, setOrig: setO250 },
                { label: '500 g', sell: p500, setSell: setP500, orig: o500, setOrig: setO500 },
                { label: '1 kg', sell: p1k, setSell: setP1k, orig: o1k, setOrig: setO1k },
              ].map((tier) => {
                const disc = computeDiscountPercent(
                  parseNumOrNull(tier.orig),
                  parseNumOrNull(tier.sell)
                );
                return (
                  <div
                    key={tier.label}
                    className="rounded-xl border border-gold/30 bg-cream-light p-3"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-burgundy">
                      <span>{tier.label}</span>
                      {disc > 0 && <span>{disc}% OFF</span>}
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={0}
                        value={tier.sell}
                        onChange={(e) => tier.setSell(e.target.value)}
                        placeholder="Price ₹"
                        className="w-full rounded-lg border border-gold/40 bg-surface px-2.5 py-2 text-xs"
                      />
                      <input
                        type="number"
                        min={0}
                        value={tier.orig}
                        onChange={(e) => tier.setOrig(e.target.value)}
                        placeholder="Orig ₹"
                        className="w-full rounded-lg border border-gold/40 bg-surface px-2.5 py-2 text-xs"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              {opts.map((o, idx) => (
                <div
                  key={idx}
                  className="grid gap-2 rounded-xl border border-gold/30 bg-cream-light p-2.5 sm:grid-cols-4"
                >
                  <input
                    type="text"
                    value={o.optionName}
                    onChange={(e) =>
                      setOpts((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, optionName: e.target.value } : x))
                      )
                    }
                    placeholder="Option name"
                    className="rounded-lg border border-gold/40 bg-surface px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={o.description}
                    onChange={(e) =>
                      setOpts((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x))
                      )
                    }
                    placeholder="Size/weight"
                    className="rounded-lg border border-gold/40 bg-surface px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    value={o.sellingPrice}
                    onChange={(e) =>
                      setOpts((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, sellingPrice: e.target.value } : x))
                      )
                    }
                    placeholder="Price ₹"
                    className="rounded-lg border border-gold/40 bg-surface px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    value={o.originalPrice}
                    onChange={(e) =>
                      setOpts((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, originalPrice: e.target.value } : x))
                      )
                    }
                    placeholder="Orig ₹"
                    className="rounded-lg border border-gold/40 bg-surface px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setOpts((prev) => [
                    ...prev,
                    {
                      optionName: '',
                      description: '',
                      sellingPrice: '',
                      originalPrice: '',
                      isAvailable: true,
                    },
                  ])
                }
                className="cursor-pointer rounded-full border border-burgundy/40 px-4 py-1.5 text-xs font-semibold text-burgundy"
              >
                + Add Option
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="cursor-pointer rounded-full bg-burgundy px-6 py-2.5 text-xs font-bold text-surface hover:bg-burgundy-dark disabled:opacity-50"
            >
              {at.product.saveChanges}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="cursor-pointer rounded-full border border-gold/40 px-5 py-2.5 text-xs font-semibold text-cocoa"
            >
              {at.product.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
