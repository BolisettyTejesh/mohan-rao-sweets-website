import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { MENU_ITEMS } from '../data/menu';
import type {
  CartItem,
  CatalogProduct,
  PaymentSettings,
  PickupSettings,
} from '../types/phase2';
import { DEFAULT_PICKUP_SETTINGS } from '../utils/pickup';
import { computeCartSummary, MAX_GRAMS, MIN_GRAMS } from '../utils/quantity';

const CART_STORAGE_KEY = 'mrs-cart-v2';

function fallbackProducts(): CatalogProduct[] {
  return MENU_ITEMS.map((item, idx) => ({
    id: item.id,
    name: item.name,
    productType: 'normal',
    image: item.image,
    isPlaceholder: item.isPlaceholder,
    pricePerKg: null,
    options: [],
    isPriceConfigured: false,
    isAvailable: true,
    sortOrder: idx + 1,
  }));
}

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is CartItem =>
        Boolean(x) &&
        typeof (x as CartItem).productId === 'string' &&
        typeof (x as CartItem).quantityGrams === 'number' &&
        (x as CartItem).quantityGrams >= MIN_GRAMS
    );
  } catch {
    return [];
  }
}

interface StoreContextValue {
  products: CatalogProduct[];
  pickupSettings: PickupSettings;
  paymentSettings: PaymentSettings;
  catalogLoading: boolean;
  dbReady: boolean;
  refreshCatalog: () => Promise<void>;

  cart: CartItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addToCart: (productId: string, quantityGrams: number, optionId?: string, quantity?: number) => void;
  setItemQuantity: (productId: string, quantityGrams: number, optionId?: string, quantity?: number) => void;
  removeFromCart: (productId: string, optionId?: string) => void;
  clearCart: () => void;
  cartCount: number;
  enrichedCart: Array<{
    product: CatalogProduct;
    quantityGrams: number;
    optionId?: string;
    quantity?: number;
  }>;
  cartSummary: ReturnType<typeof computeCartSummary>;

  routePath: string;
  routeSearch: string;
  navigate: (to: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<CatalogProduct[]>(fallbackProducts);
  const [pickupSettings, setPickupSettings] = useState<PickupSettings>(DEFAULT_PICKUP_SETTINGS);
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    upiId: '',
    upiQrUrl: '',
    paymentInstructions: '',
    discountPercent: 0,
    gstPercent: 0,
    gatewayProvider: 'none',
  });
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [dbReady, setDbReady] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [locationState, setLocationState] = useState(() => ({
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  }));

  useEffect(() => {
    const onPopState = () => {
      setLocationState({
        pathname: window.location.pathname || '/',
        search: window.location.search || '',
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const [pathAndQuery, hash] = to.split('#');
    const [pathname, searchPart] = (pathAndQuery || '/').split('?');
    const nextPath = pathname || '/';
    const nextSearch = searchPart ? `?${searchPart}` : '';
    const fullUrl = `${nextPath}${nextSearch}${hash ? `#${hash}` : ''}`;

    window.history.pushState({}, '', fullUrl);
    setLocationState({ pathname: nextPath, search: nextSearch });
    setDrawerOpen(false);

    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/catalog', { cache: 'no-store' });
      if (!res.ok) {
        setDbReady(false);
        return;
      }
      const data = (await res.json()) as {
        products?: CatalogProduct[];
        pickupSettings?: PickupSettings;
        paymentSettings?: PaymentSettings;
      };
      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
      }
      if (data.pickupSettings) setPickupSettings(data.pickupSettings);
      if (data.paymentSettings) setPaymentSettings(data.paymentSettings);
      setDbReady(true);
    } catch {
      setDbReady(false);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore restricted storage errors.
    }
  }, [cart]);

  const addToCart = useCallback(
    (productId: string, quantityGrams: number, optionId?: string, quantity = 1) => {
      const safeGrams = Math.max(MIN_GRAMS, Math.min(MAX_GRAMS, Math.round(quantityGrams)));
      const safeQty = Math.max(1, Math.min(100, Math.round(quantity)));
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === productId && (i.optionId || '') === (optionId || '')
        );
        if (idx === -1) {
          return [...prev, { productId, quantityGrams: safeGrams, optionId, quantity: safeQty }];
        }
        const next = [...prev];
        if (optionId) {
          next[idx] = {
            ...next[idx],
            quantity: Math.min(100, (next[idx].quantity ?? 1) + safeQty),
          };
        } else {
          next[idx] = {
            ...next[idx],
            quantityGrams: Math.min(MAX_GRAMS, next[idx].quantityGrams + safeGrams),
          };
        }
        return next;
      });
    },
    []
  );

  const setItemQuantity = useCallback(
    (productId: string, quantityGrams: number, optionId?: string, quantity?: number) => {
      const safeGrams = Math.max(MIN_GRAMS, Math.min(MAX_GRAMS, Math.round(quantityGrams)));
      const safeQty = quantity !== undefined ? Math.max(1, Math.min(100, Math.round(quantity))) : undefined;
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId && (item.optionId || '') === (optionId || '')
            ? { ...item, quantityGrams: safeGrams, ...(safeQty !== undefined ? { quantity: safeQty } : {}) }
            : item
        )
      );
    },
    []
  );

  const removeFromCart = useCallback((productId: string, optionId?: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && (item.optionId || '') === (optionId || ''))
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const enrichedCart = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return cart
      .map((item) => {
        const product = map.get(item.productId);
        return product
          ? {
              product,
              quantityGrams: item.quantityGrams,
              optionId: item.optionId,
              quantity: item.quantity ?? 1,
            }
          : null;
      })
      .filter(
        (
          x
        ): x is {
          product: CatalogProduct;
          quantityGrams: number;
          optionId: string | undefined;
          quantity: number;
        } => x !== null
      );
  }, [cart, products]);

  const cartSummary = useMemo(
    () =>
      computeCartSummary(
        enrichedCart,
        paymentSettings.discountPercent,
        paymentSettings.gstPercent
      ),
    [enrichedCart, paymentSettings.discountPercent, paymentSettings.gstPercent]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      pickupSettings,
      paymentSettings,
      catalogLoading,
      dbReady,
      refreshCatalog,
      cart,
      drawerOpen,
      setDrawerOpen,
      addToCart,
      setItemQuantity,
      removeFromCart,
      clearCart,
      cartCount: enrichedCart.length,
      enrichedCart,
      cartSummary,
      routePath: locationState.pathname,
      routeSearch: locationState.search,
      navigate,
    }),
    [
      products,
      pickupSettings,
      paymentSettings,
      catalogLoading,
      dbReady,
      refreshCatalog,
      cart,
      drawerOpen,
      addToCart,
      setItemQuantity,
      removeFromCart,
      clearCart,
      enrichedCart,
      cartSummary,
      locationState.pathname,
      locationState.search,
      navigate,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
