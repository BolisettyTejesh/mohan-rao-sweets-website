import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';
import { MENU_ITEMS } from '../../src/data/menu.js';
import type {
  AdminStats,
  CatalogProduct,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  PaymentSettings,
  PaymentStatus,
  PickupSettings,
  ProductOption,
  ProductType,
} from '../../src/types/phase2';
import { DEFAULT_PICKUP_SETTINGS } from '../../src/utils/pickup.js';
import { sortProductsByHighestPrice, stripTypeSuffix } from '../../src/utils/productDisplay.js';

import {
  DEFAULT_PAYMENT_SETTINGS,
  mapPgOrder,
  mapPgOrderItem,
  mapPgProduct,
  mapPgProductOption,
} from './mappers.js';
import {
  getSupabaseRestConfig,
  type ProductOptionInput,
  type ProductPatchInput,
  sbAdminListAllOrders,
  sbAdminUpdateOrder,
  sbAdminUpdatePaymentSettings,
  sbAdminUpdatePickupSettings,
  sbCleanupExpiredCompletedOrders,
  sbCountSlotOrders,
  sbCreateAdminSession,
  sbCreateOrder,
  sbCreateProduct,
  sbDeleteProduct,
  sbGetAdminAuthRow,
  sbGetCatalog,
  sbGetOrderForCustomer,
  sbIsAdminSessionValid,
  sbRevokeAdminSession,
  sbSubmitUpiReference,
  sbUpdateProduct,
  sbUploadProductImage,
  sbUpsertAdminAuthHash,
} from './supabaseRest.js';

export class DbNotConfiguredError extends Error {
  constructor() {
    super(
      'Database not configured. Add SUPABASE_SERVICE_ROLE_KEY (with SUPABASE_URL) or DATABASE_URL in Vercel environment variables.'
    );
    this.name = 'DbNotConfiguredError';
  }
}

function getDatabaseUrl(): string | null {
  return (
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    process.env.NEON_DATABASE_URL?.trim() ||
    null
  );
}

// ---------- Local JSON fallback ONLY for local non-Vercel dev/testing ----------
interface LocalStoreData {
  products: CatalogProduct[];
  pickupSettings: PickupSettings;
  paymentSettings: PaymentSettings;
  orders: OrderRecord[];
  idempotencyMap: Record<string, string>;
  orderCounter: number;
  adminAuth?: { passwordHash: string; tokenVersion: number } | null;
  adminSessions?: Record<string, { tokenVersion: number; expiresAt: string; revoked: boolean }>;
}

function getLocalStorePath(): string {
  return (
    process.env.MRS_LOCAL_DB_PATH ||
    path.join(process.cwd(), '.local-data', 'mohan-rao-sweets-db.json')
  );
}

function seedProducts(): CatalogProduct[] {
  return MENU_ITEMS.map((item, idx) => ({
    id: item.id,
    name: item.name,
    productType: 'normal' as ProductType,
    image: item.image,
    isPlaceholder: item.isPlaceholder,
    pricePerKg: null,
    options: [],
    isPriceConfigured: false,
    isAvailable: true,
    sortOrder: idx + 1,
  }));
}

function readLocalStore(): LocalStoreData {
  const filePath = getLocalStorePath();
  if (!fs.existsSync(filePath)) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const initial: LocalStoreData = {
      products: seedProducts(),
      pickupSettings: { ...DEFAULT_PICKUP_SETTINGS },
      paymentSettings: { ...DEFAULT_PAYMENT_SETTINGS },
      orders: [],
      idempotencyMap: {},
      orderCounter: 0,
    };
    fs.writeFileSync(filePath, JSON.stringify(initial, null, 2));
    return initial;
  }
  const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as LocalStoreData;
  // Sync any newly added menu items without overwriting owner prices
  const existingIds = new Set(parsed.products.map((p) => p.id));
  let dirty = false;
  MENU_ITEMS.forEach((item, idx) => {
    if (!existingIds.has(item.id)) {
      parsed.products.push({
        id: item.id,
        name: item.name,
        image: item.image,
        isPlaceholder: item.isPlaceholder,
        pricePerKg: null,
        isPriceConfigured: false,
        isAvailable: true,
        sortOrder: idx + 1,
      });
      dirty = true;
    }
  });
  if (dirty) writeLocalStore(parsed);
  return parsed;
}

function writeLocalStore(data: LocalStoreData): void {
  const filePath = getLocalStorePath();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// ---------- PostgreSQL (Neon) initialization ----------
let schemaReadyPromise: Promise<void> | null = null;

async function ensurePgSchemaAndSeed(sql: ReturnType<typeof neon>): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS products (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          description TEXT,
          image TEXT,
          is_placeholder BOOLEAN NOT NULL DEFAULT FALSE,
          price_per_kg NUMERIC(10, 2),
          price_250g NUMERIC(10, 2),
          original_price_250g NUMERIC(10, 2),
          price_500g NUMERIC(10, 2),
          original_price_500g NUMERIC(10, 2),
          price_1kg NUMERIC(10, 2),
          original_price_1kg NUMERIC(10, 2),
          is_price_configured BOOLEAN NOT NULL DEFAULT FALSE,
          is_available BOOLEAN NOT NULL DEFAULT TRUE,
          is_archived BOOLEAN NOT NULL DEFAULT FALSE,
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS description TEXT`;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS price_250g NUMERIC(10, 2)`;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS original_price_250g NUMERIC(10, 2)`;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS price_500g NUMERIC(10, 2)`;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS original_price_500g NUMERIC(10, 2)`;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS price_1kg NUMERIC(10, 2)`;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS original_price_1kg NUMERIC(10, 2)`;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT FALSE`;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS product_type TEXT NOT NULL DEFAULT 'normal'`;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`;
      await sql`
        CREATE TABLE IF NOT EXISTS product_options (
          id TEXT PRIMARY KEY,
          product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
          option_name TEXT NOT NULL,
          description TEXT,
          original_price NUMERIC(10, 2),
          selling_price NUMERIC(10, 2),
          discount_active BOOLEAN NOT NULL DEFAULT FALSE,
          is_available BOOLEAN NOT NULL DEFAULT TRUE,
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS pickup_settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          open_time TEXT NOT NULL DEFAULT '08:00',
          close_time TEXT NOT NULL DEFAULT '22:30',
          slot_interval_minutes INTEGER NOT NULL DEFAULT 30,
          prep_time_minutes INTEGER NOT NULL DEFAULT 60,
          blocked_dates JSONB NOT NULL DEFAULT '[]'::jsonb,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS payment_settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          upi_id TEXT NOT NULL DEFAULT '',
          upi_qr_url TEXT NOT NULL DEFAULT '',
          payment_instructions TEXT NOT NULL DEFAULT '',
          discount_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
          gst_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
          gateway_provider TEXT NOT NULL DEFAULT 'none',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`CREATE SEQUENCE IF NOT EXISTS order_seq START 1`;
      await sql`
        CREATE TABLE IF NOT EXISTS orders (
          id SERIAL PRIMARY KEY,
          order_id TEXT UNIQUE NOT NULL,
          invoice_number TEXT UNIQUE NOT NULL,
          idempotency_key TEXT UNIQUE NOT NULL,
          customer_access_token TEXT NOT NULL,
          customer_name TEXT NOT NULL,
          town_village TEXT NOT NULL,
          primary_phone TEXT NOT NULL,
          alternate_phone TEXT,
          requested_pickup_date TEXT NOT NULL,
          requested_pickup_time TEXT NOT NULL,
          order_notes TEXT,
          pickup_confirmed_by_customer BOOLEAN NOT NULL DEFAULT FALSE,
          price_status TEXT NOT NULL,
          order_status TEXT NOT NULL,
          payment_status TEXT NOT NULL,
          subtotal NUMERIC(10, 2),
          discount_amount NUMERIC(10, 2),
          gst_amount NUMERIC(10, 2),
          final_total NUMERIC(10, 2),
          upi_reference TEXT,
          completed_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ`;
      await sql`
        CREATE TABLE IF NOT EXISTS order_items (
          id SERIAL PRIMARY KEY,
          order_id TEXT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
          product_id TEXT NOT NULL,
          product_name TEXT NOT NULL,
          quantity_grams INTEGER NOT NULL CHECK (quantity_grams > 0),
          quantity_kg NUMERIC(10, 3) NOT NULL,
          unit_price_per_kg NUMERIC(10, 2),
          is_price_configured BOOLEAN NOT NULL DEFAULT FALSE,
          line_total NUMERIC(10, 2)
        )
      `;

      // Seed singleton settings rows
      await sql`
        INSERT INTO pickup_settings (id, open_time, close_time, slot_interval_minutes, prep_time_minutes, blocked_dates)
        VALUES (1, '08:00', '22:30', 30, 60, '[]'::jsonb)
        ON CONFLICT (id) DO NOTHING
      `;
      await sql`
        INSERT INTO payment_settings (id) VALUES (1)
        ON CONFLICT (id) DO NOTHING
      `;

      // Seed any missing menu items
      for (let i = 0; i < MENU_ITEMS.length; i++) {
        const item = MENU_ITEMS[i];
        await sql`
          INSERT INTO products (id, name, image, is_placeholder, sort_order)
          VALUES (${item.id}, ${item.name}, ${item.image}, ${item.isPlaceholder}, ${i + 1})
          ON CONFLICT (id) DO NOTHING
        `;
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
}

function getSql() {
  const url = getDatabaseUrl();
  if (!url) {
    if (process.env.VERCEL === '1') {
      throw new DbNotConfiguredError();
    }
    return null;
  }
  return neon(url);
}

// ---------- Public Repository API ----------

export async function dbGetCatalog(): Promise<{
  products: CatalogProduct[];
  pickupSettings: PickupSettings;
  paymentSettings: PaymentSettings;
  storageMode: 'postgres' | 'local-json';
}> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbGetCatalog(sb);

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const visible = [...store.products]
      .filter((p) => !p.isArchived)
      .map((p) => ({
        ...p,
        productType: (p.productType || 'normal') as ProductType,
        options: p.options || [],
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
    return {
      products: sortProductsByHighestPrice(visible),
      pickupSettings: store.pickupSettings,
      paymentSettings: store.paymentSettings,
      storageMode: 'local-json',
    };
  }

  await ensurePgSchemaAndSeed(sql);
  const productRows = (await sql`
    SELECT * FROM products WHERE COALESCE(is_archived, FALSE) = FALSE ORDER BY sort_order ASC, name ASC
  `) as Record<string, unknown>[];
  const optionRows = (await sql`SELECT * FROM product_options ORDER BY sort_order ASC, option_name ASC`) as Record<string, unknown>[];
  const optsByProduct = new Map<string, ProductOption[]>();
  for (const r of optionRows) {
    const opt = mapPgProductOption(r);
    if (!optsByProduct.has(opt.productId)) optsByProduct.set(opt.productId, []);
    optsByProduct.get(opt.productId)!.push(opt);
  }
  const pickupRows = (await sql`SELECT * FROM pickup_settings WHERE id = 1`) as Record<string, unknown>[];
  const paymentRows = (await sql`SELECT * FROM payment_settings WHERE id = 1`) as Record<string, unknown>[];

  const pRow = pickupRows[0];
  const payRow = paymentRows[0];

  return {
    products: sortProductsByHighestPrice(
      productRows.map((r) => mapPgProduct(r, optsByProduct.get(String(r.id)) || []))
    ),
    pickupSettings: pRow
      ? {
          openTime: String(pRow.open_time),
          closeTime: String(pRow.close_time),
          slotIntervalMinutes: Number(pRow.slot_interval_minutes),
          prepTimeMinutes: Number(pRow.prep_time_minutes),
          maxOrdersPerSlot: pRow.max_orders_per_slot ? Number(pRow.max_orders_per_slot) : 20,
          blockedDates: Array.isArray(pRow.blocked_dates) ? (pRow.blocked_dates as string[]) : [],
        }
      : { ...DEFAULT_PICKUP_SETTINGS },
    paymentSettings: payRow
      ? {
          upiId: String(payRow.upi_id ?? ''),
          upiQrUrl: String(payRow.upi_qr_url ?? ''),
          paymentInstructions: String(payRow.payment_instructions ?? ''),
          discountPercent: Number(payRow.discount_percent ?? 0),
          gstPercent: Number(payRow.gst_percent ?? 0),
          gatewayProvider: (String(payRow.gateway_provider ?? 'none') as PaymentSettings['gatewayProvider']),
        }
      : { ...DEFAULT_PAYMENT_SETTINGS },
    storageMode: 'postgres',
  };
}

function buildLocalOptions(productId: string, inputs: ProductOptionInput[]): ProductOption[] {
  return inputs.map((opt, idx) => {
    const sell = opt.sellingPrice ?? null;
    const orig = opt.originalPrice ?? null;
    return {
      id: opt.id?.trim() || `${productId}-opt-${idx + 1}-${crypto.randomBytes(2).toString('hex')}`,
      productId,
      optionName: opt.optionName.trim(),
      description: opt.description?.trim() || null,
      originalPrice: orig,
      sellingPrice: sell,
      discountActive: Boolean(orig !== null && sell !== null && sell > 0 && orig > sell),
      isAvailable: opt.isAvailable ?? true,
      sortOrder: opt.sortOrder ?? idx + 1,
    };
  });
}

export async function dbCreateProduct(
  input: Omit<ProductPatchInput, 'id'> & { name: string }
): Promise<CatalogProduct> {
  const cleanName = stripTypeSuffix(input.name);
  const baseSlug = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'sweet';
  const id = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;

  const sb = getSupabaseRestConfig();
  if (sb) return sbCreateProduct(sb, { ...input, id, name: cleanName });

  const productType: ProductType = input.productType || 'normal';
  const price1kg = input.price1kg ?? input.pricePerKg ?? null;
  const localOpts = productType !== 'normal' ? buildLocalOptions(id, input.options || []) : [];
  const hasOptionPrice = localOpts.some(
    (o) => o.isAvailable && o.sellingPrice !== null && o.sellingPrice > 0
  );
  const hasNormalPrice = Boolean(
    (price1kg && price1kg > 0) ||
      (input.price500g && input.price500g > 0) ||
      (input.price250g && input.price250g > 0)
  );
  const hasAnyPrice = productType === 'normal' ? hasNormalPrice : hasOptionPrice;
  const nowIso = new Date().toISOString();

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const maxSort = store.products.reduce((m, p) => Math.max(m, p.sortOrder), 0);
    const created: CatalogProduct = {
      id,
      name: cleanName,
      productType,
      description: input.description?.trim() || null,
      image: input.image || null,
      isPlaceholder: !input.image,
      pricePerKg: price1kg,
      price250g: input.price250g ?? null,
      originalPrice250g: input.originalPrice250g ?? null,
      price500g: input.price500g ?? null,
      originalPrice500g: input.originalPrice500g ?? null,
      price1kg,
      originalPrice1kg: input.originalPrice1kg ?? null,
      options: localOpts,
      isPriceConfigured: input.isPriceConfigured ?? hasAnyPrice,
      isAvailable: input.isAvailable ?? true,
      isArchived: false,
      sortOrder: maxSort + 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    store.products.push(created);
    writeLocalStore(store);
    return created;
  }

  await ensurePgSchemaAndSeed(sql);
  const sortRows = (await sql`SELECT COALESCE(MAX(sort_order), 0) AS m FROM products`) as Array<{ m: number }>;
  const nextSort = Number(sortRows[0]?.m ?? 0) + 1;
  const inserted = (await sql`
    INSERT INTO products (
      id, name, product_type, description, image, is_placeholder,
      price_per_kg, price_250g, original_price_250g,
      price_500g, original_price_500g, price_1kg, original_price_1kg,
      is_price_configured, is_available, is_archived, sort_order
    ) VALUES (
      ${id}, ${cleanName}, ${productType}, ${input.description?.trim() || null}, ${input.image || null}, ${!input.image},
      ${price1kg}, ${input.price250g ?? null}, ${input.originalPrice250g ?? null},
      ${input.price500g ?? null}, ${input.originalPrice500g ?? null}, ${price1kg}, ${input.originalPrice1kg ?? null},
      ${input.isPriceConfigured ?? hasAnyPrice}, ${input.isAvailable ?? true}, FALSE, ${nextSort}
    )
    RETURNING *
  `) as Record<string, unknown>[];
  for (const o of localOpts) {
    await sql`
      INSERT INTO product_options (
        id, product_id, option_name, description, original_price, selling_price, discount_active, is_available, sort_order
      ) VALUES (
        ${o.id}, ${id}, ${o.optionName}, ${o.description ?? null}, ${o.originalPrice}, ${o.sellingPrice}, ${o.discountActive}, ${o.isAvailable}, ${o.sortOrder}
      )
    `;
  }
  return mapPgProduct(inserted[0], localOpts);
}

export async function dbUpdateProduct(input: ProductPatchInput): Promise<CatalogProduct | null> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbUpdateProduct(sb, input);

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const target = store.products.find((p) => p.id === input.id);
    if (!target) return null;
    if (input.name !== undefined) target.name = stripTypeSuffix(input.name);
    if (input.productType !== undefined) target.productType = input.productType;
    if (input.description !== undefined) target.description = input.description?.trim() || null;
    if (input.image !== undefined) {
      target.image = input.image;
      target.isPlaceholder = !input.image;
    }
    if (input.price250g !== undefined) target.price250g = input.price250g;
    if (input.originalPrice250g !== undefined) target.originalPrice250g = input.originalPrice250g;
    if (input.price500g !== undefined) target.price500g = input.price500g;
    if (input.originalPrice500g !== undefined) target.originalPrice500g = input.originalPrice500g;
    if (input.price1kg !== undefined) {
      target.price1kg = input.price1kg;
      target.pricePerKg = input.price1kg;
    } else if (input.pricePerKg !== undefined) {
      target.pricePerKg = input.pricePerKg;
      target.price1kg = input.pricePerKg;
    }
    if (input.originalPrice1kg !== undefined) target.originalPrice1kg = input.originalPrice1kg;
    if (input.options !== undefined) {
      target.options = buildLocalOptions(input.id, input.options);
    }

    if (input.isPriceConfigured === false) {
      target.pricePerKg = null;
      target.price250g = null;
      target.originalPrice250g = null;
      target.price500g = null;
      target.originalPrice500g = null;
      target.price1kg = null;
      target.originalPrice1kg = null;
      target.isPriceConfigured = false;
    } else {
      const pType = target.productType || 'normal';
      const hasNormal = Boolean(
        (target.price1kg && target.price1kg > 0) ||
          (target.pricePerKg && target.pricePerKg > 0) ||
          (target.price500g && target.price500g > 0) ||
          (target.price250g && target.price250g > 0)
      );
      const hasOpt = (target.options || []).some(
        (o) => o.isAvailable && o.sellingPrice !== null && o.sellingPrice > 0
      );
      const hasAny = pType === 'normal' ? hasNormal : hasOpt;
      target.isPriceConfigured =
        input.isPriceConfigured !== undefined ? input.isPriceConfigured && hasAny : hasAny;
    }

    if (input.isAvailable !== undefined) target.isAvailable = input.isAvailable;
    target.updatedAt = new Date().toISOString();
    writeLocalStore(store);
    return target;
  }

  await ensurePgSchemaAndSeed(sql);
  const existing = (await sql`SELECT * FROM products WHERE id = ${input.id}`) as Record<string, unknown>[];
  if (existing.length === 0) return null;
  const existingOpts = (await sql`SELECT * FROM product_options WHERE product_id = ${input.id} ORDER BY sort_order ASC`) as Record<string, unknown>[];
  const cur = mapPgProduct(existing[0], existingOpts.map(mapPgProductOption));

  const nextType = input.productType ?? cur.productType;
  const nextName = input.name !== undefined ? stripTypeSuffix(input.name) : cur.name;
  const nextDescription =
    input.description !== undefined ? input.description?.trim() || null : (cur.description ?? null);
  const nextImage = input.image !== undefined ? input.image : cur.image;
  const nextPlaceholder = input.image !== undefined ? !input.image : cur.isPlaceholder;

  let nextPrice250g = input.price250g !== undefined ? input.price250g : (cur.price250g ?? null);
  let nextOrig250g =
    input.originalPrice250g !== undefined ? input.originalPrice250g : (cur.originalPrice250g ?? null);
  let nextPrice500g = input.price500g !== undefined ? input.price500g : (cur.price500g ?? null);
  let nextOrig500g =
    input.originalPrice500g !== undefined ? input.originalPrice500g : (cur.originalPrice500g ?? null);
  let nextPrice1kg =
    input.price1kg !== undefined
      ? input.price1kg
      : input.pricePerKg !== undefined
        ? input.pricePerKg
        : (cur.price1kg ?? cur.pricePerKg ?? null);
  let nextOrig1kg =
    input.originalPrice1kg !== undefined ? input.originalPrice1kg : (cur.originalPrice1kg ?? null);

  if (input.isPriceConfigured === false) {
    nextPrice250g = null;
    nextOrig250g = null;
    nextPrice500g = null;
    nextOrig500g = null;
    nextPrice1kg = null;
    nextOrig1kg = null;
  }

  let savedOpts = cur.options || [];
  if (input.options !== undefined) {
    await sql`DELETE FROM product_options WHERE product_id = ${input.id}`;
    savedOpts = buildLocalOptions(input.id, input.options);
    for (const o of savedOpts) {
      await sql`
        INSERT INTO product_options (
          id, product_id, option_name, description, original_price, selling_price, discount_active, is_available, sort_order
        ) VALUES (
          ${o.id}, ${input.id}, ${o.optionName}, ${o.description ?? null}, ${o.originalPrice}, ${o.sellingPrice}, ${o.discountActive}, ${o.isAvailable}, ${o.sortOrder}
        )
      `;
    }
  }

  const hasNormal = Boolean(
    (nextPrice1kg && nextPrice1kg > 0) ||
      (nextPrice500g && nextPrice500g > 0) ||
      (nextPrice250g && nextPrice250g > 0)
  );
  const hasOpt = savedOpts.some(
    (o) => o.isAvailable && o.sellingPrice !== null && o.sellingPrice > 0
  );
  const hasAny = nextType === 'normal' ? hasNormal : hasOpt;
  const nextConfigured =
    input.isPriceConfigured !== undefined ? input.isPriceConfigured && hasAny : hasAny;
  const nextAvailable = input.isAvailable !== undefined ? input.isAvailable : cur.isAvailable;

  const updated = (await sql`
    UPDATE products
    SET name = ${nextName},
        product_type = ${nextType},
        description = ${nextDescription},
        image = ${nextImage},
        is_placeholder = ${nextPlaceholder},
        price_per_kg = ${nextPrice1kg},
        price_250g = ${nextPrice250g},
        original_price_250g = ${nextOrig250g},
        price_500g = ${nextPrice500g},
        original_price_500g = ${nextOrig500g},
        price_1kg = ${nextPrice1kg},
        original_price_1kg = ${nextOrig1kg},
        is_price_configured = ${nextConfigured},
        is_available = ${nextAvailable},
        updated_at = NOW()
    WHERE id = ${input.id}
    RETURNING *
  `) as Record<string, unknown>[];

  return mapPgProduct(updated[0], savedOpts);
}

export async function dbCountSlotOrders(
  pickupDate: string,
  pickupTime: string
): Promise<number> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbCountSlotOrders(sb, pickupDate, pickupTime);

  const sql = getSql();
  if (!sql) {
    return readLocalStore().orders.filter(
      (o) =>
        o.requestedPickupDate === pickupDate &&
        o.requestedPickupTime === pickupTime &&
        o.orderStatus !== 'cancelled'
    ).length;
  }
  await ensurePgSchemaAndSeed(sql);
  const rows = (await sql`
    SELECT COUNT(*)::int AS c FROM orders
    WHERE requested_pickup_date = ${pickupDate}
      AND requested_pickup_time = ${pickupTime}
      AND order_status <> 'cancelled'
  `) as Array<{ c: number }>;
  return Number(rows[0]?.c ?? 0);
}

export async function dbDeleteProduct(
  id: string
): Promise<{ action: 'deleted' | 'archived' } | null> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbDeleteProduct(sb, id);

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const idx = store.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const hasOrders = store.orders.some((o) => o.items.some((it) => it.productId === id));
    if (hasOrders) {
      store.products[idx].isArchived = true;
      store.products[idx].isAvailable = false;
      store.products[idx].updatedAt = new Date().toISOString();
      writeLocalStore(store);
      return { action: 'archived' };
    }
    store.products.splice(idx, 1);
    writeLocalStore(store);
    return { action: 'deleted' };
  }

  await ensurePgSchemaAndSeed(sql);
  const existing = (await sql`SELECT id FROM products WHERE id = ${id}`) as Record<string, unknown>[];
  if (existing.length === 0) return null;
  const refs = (await sql`SELECT id FROM order_items WHERE product_id = ${id} LIMIT 1`) as Record<string, unknown>[];
  if (refs.length > 0) {
    await sql`UPDATE products SET is_archived = TRUE, is_available = FALSE, updated_at = NOW() WHERE id = ${id}`;
    return { action: 'archived' };
  }
  await sql`DELETE FROM products WHERE id = ${id}`;
  return { action: 'deleted' };
}

export async function dbUploadProductImage(params: {
  filename: string;
  contentType: string;
  base64Data: string;
}): Promise<string> {
  const ext =
    params.contentType === 'image/png'
      ? 'png'
      : params.contentType === 'image/webp'
        ? 'webp'
        : 'jpg';
  const safeBase = params.filename
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'product';
  const objectPath = `${safeBase}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.${ext}`;
  const bytes = Buffer.from(params.base64Data, 'base64');

  const sb = getSupabaseRestConfig();
  if (sb) {
    return sbUploadProductImage(sb, {
      objectPath,
      contentType: params.contentType,
      bytes,
    });
  }

  if (process.env.VERCEL === '1') {
    throw new DbNotConfiguredError();
  }

  // Local non-Vercel dev fallback
  return `data:${params.contentType};base64,${params.base64Data}`;
}

export async function dbCreateOrder(params: {
  idempotencyKey: string;
  customerName: string;
  townVillage: string;
  primaryPhone: string;
  alternatePhone: string | null;
  requestedPickupDate: string;
  requestedPickupTime: string;
  orderNotes: string | null;
  pickupConfirmedByCustomer: boolean;
  priceStatus: OrderRecord['priceStatus'];
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number | null;
  discountAmount: number | null;
  gstAmount: number | null;
  finalTotal: number | null;
  items: OrderItemRecord[];
}): Promise<OrderRecord> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbCreateOrder(sb, params);

  const accessToken = crypto.randomBytes(16).toString('hex');
  const year = new Date().getFullYear();

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const existingOrderId = store.idempotencyMap[params.idempotencyKey];
    if (existingOrderId) {
      const found = store.orders.find((o) => o.orderId === existingOrderId);
      if (found) return found;
    }

    store.orderCounter += 1;
    const seq = String(store.orderCounter).padStart(4, '0');
    const orderId = `MRS-${year}-${seq}`;
    const invoiceNumber = `INV-${year}-${seq}`;
    const now = new Date().toISOString();

    const record: OrderRecord = {
      orderId,
      invoiceNumber,
      customerAccessToken: accessToken,
      customerName: params.customerName,
      townVillage: params.townVillage,
      primaryPhone: params.primaryPhone,
      alternatePhone: params.alternatePhone,
      requestedPickupDate: params.requestedPickupDate,
      requestedPickupTime: params.requestedPickupTime,
      orderNotes: params.orderNotes,
      pickupConfirmedByCustomer: params.pickupConfirmedByCustomer,
      priceStatus: params.priceStatus,
      orderStatus: params.orderStatus,
      paymentStatus: params.paymentStatus,
      subtotal: params.subtotal,
      discountAmount: params.discountAmount,
      gstAmount: params.gstAmount,
      finalTotal: params.finalTotal,
      upiReference: null,
      completedAt: null,
      deleteAt: null,
      createdAt: now,
      updatedAt: now,
      items: params.items,
    };

    store.orders.unshift(record);
    store.idempotencyMap[params.idempotencyKey] = orderId;
    writeLocalStore(store);
    return record;
  }

  await ensurePgSchemaAndSeed(sql);
  // Idempotency check
  const existing = (await sql`
    SELECT * FROM orders WHERE idempotency_key = ${params.idempotencyKey}
  `) as Record<string, unknown>[];
  if (existing.length > 0) {
    const existingOrderId = String(existing[0].order_id);
    const itemRows = (await sql`
      SELECT * FROM order_items WHERE order_id = ${existingOrderId} ORDER BY id ASC
    `) as Record<string, unknown>[];
    return mapPgOrder(existing[0], itemRows.map(mapPgOrderItem));
  }

  const seqRows = (await sql`SELECT nextval('order_seq') AS n`) as Array<{ n: string | number }>;
  const seqNum = String(Number(seqRows[0].n)).padStart(4, '0');
  const orderId = `MRS-${year}-${seqNum}`;
  const invoiceNumber = `INV-${year}-${seqNum}`;

  const inserted = (await sql`
    INSERT INTO orders (
      order_id, invoice_number, idempotency_key, customer_access_token,
      customer_name, town_village, primary_phone, alternate_phone,
      requested_pickup_date, requested_pickup_time, order_notes,
      pickup_confirmed_by_customer, price_status, order_status, payment_status,
      subtotal, discount_amount, gst_amount, final_total
    ) VALUES (
      ${orderId}, ${invoiceNumber}, ${params.idempotencyKey}, ${accessToken},
      ${params.customerName}, ${params.townVillage}, ${params.primaryPhone}, ${params.alternatePhone},
      ${params.requestedPickupDate}, ${params.requestedPickupTime}, ${params.orderNotes},
      ${params.pickupConfirmedByCustomer}, ${params.priceStatus}, ${params.orderStatus}, ${params.paymentStatus},
      ${params.subtotal}, ${params.discountAmount}, ${params.gstAmount}, ${params.finalTotal}
    )
    RETURNING *
  `) as Record<string, unknown>[];

  for (const item of params.items) {
    await sql`
      INSERT INTO order_items (
        order_id, product_id, product_name, product_type, selected_option, option_description,
        quantity, quantity_grams, quantity_kg, unit_price_per_kg, original_unit_price,
        discount_amount, is_price_configured, line_total
      ) VALUES (
        ${orderId}, ${item.productId}, ${item.productName}, ${item.productType || 'normal'},
        ${item.selectedOption ?? null}, ${item.optionDescription ?? null}, ${item.quantity ?? 1},
        ${item.quantityGrams}, ${item.quantityKg}, ${item.unitPricePerKg},
        ${item.originalUnitPrice ?? null}, ${item.discountAmount ?? null},
        ${item.isPriceConfigured}, ${item.lineTotal}
      )
    `;
  }

  return mapPgOrder(inserted[0], params.items);
}

function mapPgOrderItem(row: Record<string, unknown>): OrderItemRecord {
  return {
    id: Number(row.id),
    productId: String(row.product_id),
    productName: String(row.product_name),
    quantityGrams: Number(row.quantity_grams),
    quantityKg: Number(row.quantity_kg),
    unitPricePerKg: row.unit_price_per_kg !== null && row.unit_price_per_kg !== undefined ? Number(row.unit_price_per_kg) : null,
    isPriceConfigured: Boolean(row.is_price_configured),
    lineTotal: row.line_total !== null && row.line_total !== undefined ? Number(row.line_total) : null,
  };
}

export async function dbGetOrderForCustomer(params: {
  orderId: string;
  token?: string;
  phone?: string;
}): Promise<OrderRecord | null> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbGetOrderForCustomer(sb, params);

  const cleanId = params.orderId.trim().toUpperCase();
  const cleanPhone = params.phone?.replace(/\D/g, '').slice(-10);

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const found = store.orders.find((o) => o.orderId.toUpperCase() === cleanId);
    if (!found) return null;
    const tokenMatch = params.token && found.customerAccessToken === params.token;
    const phoneMatch = cleanPhone && found.primaryPhone.replace(/\D/g, '').slice(-10) === cleanPhone;
    if (!tokenMatch && !phoneMatch) return null;
    return found;
  }

  await ensurePgSchemaAndSeed(sql);
  const rows = (await sql`SELECT * FROM orders WHERE UPPER(order_id) = ${cleanId}`) as Record<string, unknown>[];
  if (rows.length === 0) return null;
  const row = rows[0];
  const tokenMatch = params.token && String(row.customer_access_token) === params.token;
  const phoneMatch =
    cleanPhone && String(row.primary_phone).replace(/\D/g, '').slice(-10) === cleanPhone;
  if (!tokenMatch && !phoneMatch) return null;

  const itemRows = (await sql`
    SELECT * FROM order_items WHERE order_id = ${String(row.order_id)} ORDER BY id ASC
  `) as Record<string, unknown>[];
  return mapPgOrder(row, itemRows.map(mapPgOrderItem));
}

export async function dbSubmitUpiReference(params: {
  orderId: string;
  token: string;
  upiReference: string;
}): Promise<{ ok: boolean; error?: string; order?: OrderRecord }> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbSubmitUpiReference(sb, params);

  const order = await dbGetOrderForCustomer({ orderId: params.orderId, token: params.token });
  if (!order) return { ok: false, error: 'Order not found or unauthorized.' };
  if (order.priceStatus !== 'PRICED' || order.finalTotal === null) {
    return {
      ok: false,
      error: 'Payments are disabled while product prices are placeholders.',
    };
  }

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const target = store.orders.find((o) => o.orderId === order.orderId)!;
    target.upiReference = params.upiReference.trim();
    target.paymentStatus = 'verification_pending';
    target.updatedAt = new Date().toISOString();
    writeLocalStore(store);
    return { ok: true, order: target };
  }

  await ensurePgSchemaAndSeed(sql);
  const updated = (await sql`
    UPDATE orders
    SET upi_reference = ${params.upiReference.trim()},
        payment_status = 'verification_pending',
        updated_at = NOW()
    WHERE order_id = ${order.orderId}
    RETURNING *
  `) as Record<string, unknown>[];

  return { ok: true, order: mapPgOrder(updated[0], order.items) };
}

export async function dbAdminListOrders(filters?: {
  search?: string;
  status?: OrderStatus | 'all';
}): Promise<{ orders: OrderRecord[]; stats: AdminStats }> {
  let allOrders: OrderRecord[];

  const sb = getSupabaseRestConfig();
  if (sb) {
    allOrders = await sbAdminListAllOrders(sb);
  } else {
    const sql = getSql();
    if (!sql) {
      allOrders = readLocalStore().orders;
    } else {
      await ensurePgSchemaAndSeed(sql);
      const orderRows = (await sql`SELECT * FROM orders ORDER BY created_at DESC LIMIT 250`) as Record<string, unknown>[];
      const itemRows = (await sql`SELECT * FROM order_items ORDER BY id ASC`) as Record<string, unknown>[];
      const byOrder = new Map<string, OrderItemRecord[]>();
      for (const r of itemRows) {
        const oid = String(r.order_id);
        if (!byOrder.has(oid)) byOrder.set(oid, []);
        byOrder.get(oid)!.push(mapPgOrderItem(r));
      }
      allOrders = orderRows.map((r) => mapPgOrder(r, byOrder.get(String(r.order_id)) || []));
    }
  }

  const stats: AdminStats = {
    total: allOrders.length,
    newOrder: allOrders.filter((o) => o.orderStatus === 'new_order').length,
    awaitingConfirmation: allOrders.filter((o) => o.orderStatus === 'awaiting_owner_confirmation').length,
    confirmed: allOrders.filter((o) => o.orderStatus === 'confirmed').length,
    paid: allOrders.filter((o) => o.paymentStatus === 'paid' || o.orderStatus === 'paid').length,
    preparing: allOrders.filter((o) => o.orderStatus === 'preparing').length,
    readyForPickup: allOrders.filter((o) => o.orderStatus === 'ready_for_pickup').length,
    completed: allOrders.filter((o) => o.orderStatus === 'collected_completed').length,
    cancelled: allOrders.filter((o) => o.orderStatus === 'cancelled').length,
  };

  let filtered = allOrders;
  if (filters?.status && filters.status !== 'all') {
    filtered = filtered.filter((o) => o.orderStatus === filters.status);
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    filtered = filtered.filter(
      (o) =>
        o.orderId.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.primaryPhone.includes(q)
    );
  }

  return { orders: filtered, stats };
}

export async function dbAdminUpdateOrder(params: {
  orderId: string;
  orderStatus?: OrderStatus;
  paymentStatus?: PaymentStatus;
}): Promise<OrderRecord | null> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbAdminUpdateOrder(sb, params);

  const nowIso = new Date().toISOString();
  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const target = store.orders.find((o) => o.orderId === params.orderId);
    if (!target) return null;
    if (params.orderStatus !== undefined) {
      target.orderStatus = params.orderStatus;
      if (params.orderStatus === 'collected_completed') {
        target.completedAt = target.completedAt || nowIso;
        target.deleteAt = new Date(
          new Date(target.completedAt).getTime() + 48 * 60 * 60 * 1000
        ).toISOString();
      } else {
        target.completedAt = null;
        target.deleteAt = null;
      }
    }
    if (params.paymentStatus) target.paymentStatus = params.paymentStatus;
    target.updatedAt = nowIso;
    writeLocalStore(store);
    return target;
  }

  await ensurePgSchemaAndSeed(sql);
  const existing = (await sql`SELECT * FROM orders WHERE order_id = ${params.orderId}`) as Record<string, unknown>[];
  if (existing.length === 0) return null;
  const cur = existing[0];
  const nextOrderStatus = params.orderStatus ?? String(cur.order_status);
  const nextPaymentStatus = params.paymentStatus ?? String(cur.payment_status);
  let nextCompletedAt: string | null = cur.completed_at ? new Date(String(cur.completed_at)).toISOString() : null;
  let nextDeleteAt: string | null = cur.delete_at ? new Date(String(cur.delete_at)).toISOString() : null;
  if (params.orderStatus !== undefined) {
    if (params.orderStatus === 'collected_completed') {
      nextCompletedAt = nextCompletedAt || nowIso;
      nextDeleteAt = new Date(
        new Date(nextCompletedAt).getTime() + 48 * 60 * 60 * 1000
      ).toISOString();
    } else {
      nextCompletedAt = null;
      nextDeleteAt = null;
    }
  }

  const updated = (await sql`
    UPDATE orders
    SET order_status = ${nextOrderStatus},
        payment_status = ${nextPaymentStatus},
        completed_at = ${nextCompletedAt},
        delete_at = ${nextDeleteAt},
        updated_at = NOW()
    WHERE order_id = ${params.orderId}
    RETURNING *
  `) as Record<string, unknown>[];
  const itemRows = (await sql`SELECT * FROM order_items WHERE order_id = ${params.orderId} ORDER BY id ASC`) as Record<string, unknown>[];
  return mapPgOrder(updated[0], itemRows.map(mapPgOrderItem));
}

export async function dbCleanupExpiredCompletedOrders(
  nowIso?: string
): Promise<{ deletedCount: number; ranAt: string }> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbCleanupExpiredCompletedOrders(sb, nowIso);

  const ranAtDate = nowIso ? new Date(nowIso) : new Date();
  const cutoffMs = ranAtDate.getTime() - 48 * 60 * 60 * 1000;
  const cutoffIso = new Date(cutoffMs).toISOString();

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const beforeCount = store.orders.length;
    const keptOrders: OrderRecord[] = [];
    const removedIds = new Set<string>();

    for (const ord of store.orders) {
      const isCompleted = ord.orderStatus === 'collected_completed';
      const hasCompletedAt = Boolean(ord.completedAt);
      const isRefundProtected =
        ord.paymentStatus === 'refund_pending' || ord.paymentStatus === 'refunded';
      const isExpired = hasCompletedAt && new Date(ord.completedAt!).getTime() <= cutoffMs;

      if (isCompleted && isExpired && !isRefundProtected) {
        removedIds.add(ord.orderId);
      } else {
        keptOrders.push(ord);
      }
    }

    if (removedIds.size > 0) {
      store.orders = keptOrders;
      for (const [idemKey, oid] of Object.entries(store.idempotencyMap)) {
        if (removedIds.has(oid)) {
          delete store.idempotencyMap[idemKey];
        }
      }
      writeLocalStore(store);
    }

    return {
      deletedCount: beforeCount - keptOrders.length,
      ranAt: ranAtDate.toISOString(),
    };
  }

  await ensurePgSchemaAndSeed(sql);
  const deletedRows = (await sql`
    DELETE FROM orders
    WHERE order_status = 'collected_completed'
      AND completed_at IS NOT NULL
      AND completed_at <= ${cutoffIso}::timestamptz
      AND payment_status NOT IN ('refund_pending', 'refunded')
    RETURNING order_id
  `) as Record<string, unknown>[];

  return {
    deletedCount: deletedRows.length,
    ranAt: ranAtDate.toISOString(),
  };
}

export async function dbAdminUpdatePickupSettings(settings: PickupSettings): Promise<PickupSettings> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbAdminUpdatePickupSettings(sb, settings);

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    store.pickupSettings = settings;
    writeLocalStore(store);
    return settings;
  }

  await ensurePgSchemaAndSeed(sql);
  const blockedJson = JSON.stringify(settings.blockedDates);
  await sql`
    UPDATE pickup_settings
    SET open_time = ${settings.openTime},
        close_time = ${settings.closeTime},
        slot_interval_minutes = ${settings.slotIntervalMinutes},
        prep_time_minutes = ${settings.prepTimeMinutes},
        max_orders_per_slot = ${settings.maxOrdersPerSlot ?? 20},
        blocked_dates = ${blockedJson}::jsonb,
        updated_at = NOW()
    WHERE id = 1
  `;
  return settings;
}

export async function dbAdminUpdatePaymentSettings(settings: PaymentSettings): Promise<PaymentSettings> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbAdminUpdatePaymentSettings(sb, settings);

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    store.paymentSettings = settings;
    writeLocalStore(store);
    return settings;
  }

  await ensurePgSchemaAndSeed(sql);
  await sql`
    UPDATE payment_settings
    SET upi_id = ${settings.upiId},
        upi_qr_url = ${settings.upiQrUrl},
        payment_instructions = ${settings.paymentInstructions},
        discount_percent = ${settings.discountPercent},
        gst_percent = ${settings.gstPercent},
        gateway_provider = ${settings.gatewayProvider},
        updated_at = NOW()
    WHERE id = 1
  `;
  return settings;
}

export async function dbGetAdminAuthState(): Promise<{
  passwordHash: string | null;
  tokenVersion: number;
}> {
  const sb = getSupabaseRestConfig();
  if (sb) {
    const row = await sbGetAdminAuthRow(sb);
    return row ? { passwordHash: row.passwordHash, tokenVersion: row.tokenVersion } : { passwordHash: null, tokenVersion: 1 };
  }

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    return store.adminAuth
      ? { passwordHash: store.adminAuth.passwordHash, tokenVersion: store.adminAuth.tokenVersion }
      : { passwordHash: null, tokenVersion: 1 };
  }

  await ensurePgSchemaAndSeed(sql);
  await sql`
    CREATE TABLE IF NOT EXISTS admin_auth (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      token_version INTEGER NOT NULL DEFAULT 1,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  const rows = (await sql`SELECT password_hash, token_version FROM admin_auth WHERE id = 1`) as Record<string, unknown>[];
  if (rows.length === 0) return { passwordHash: null, tokenVersion: 1 };
  return { passwordHash: String(rows[0].password_hash), tokenVersion: Number(rows[0].token_version ?? 1) };
}

export async function dbSetAdminPasswordHash(passwordHash: string): Promise<number> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbUpsertAdminAuthHash(sb, passwordHash);

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const nextVersion = (store.adminAuth?.tokenVersion ?? 1) + 1;
    store.adminAuth = { passwordHash, tokenVersion: nextVersion };
    if (store.adminSessions) {
      for (const s of Object.values(store.adminSessions)) s.revoked = true;
    }
    writeLocalStore(store);
    return nextVersion;
  }

  await ensurePgSchemaAndSeed(sql);
  const cur = await dbGetAdminAuthState();
  const nextVersion = cur.tokenVersion + 1;
  await sql`
    INSERT INTO admin_auth (id, password_hash, token_version, updated_at)
    VALUES (1, ${passwordHash}, ${nextVersion}, NOW())
    ON CONFLICT (id) DO UPDATE
      SET password_hash = EXCLUDED.password_hash,
          token_version = EXCLUDED.token_version,
          updated_at = NOW()
  `;
  await sql`UPDATE admin_sessions SET revoked = TRUE WHERE revoked = FALSE`;
  return nextVersion;
}

export async function dbCreateAdminSession(params: {
  jti: string;
  tokenVersion: number;
  expiresAt: string;
}): Promise<void> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbCreateAdminSession(sb, params);

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    store.adminSessions = store.adminSessions || {};
    store.adminSessions[params.jti] = {
      tokenVersion: params.tokenVersion,
      expiresAt: params.expiresAt,
      revoked: false,
    };
    writeLocalStore(store);
    return;
  }

  await ensurePgSchemaAndSeed(sql);
  await sql`
    CREATE TABLE IF NOT EXISTS admin_sessions (
      jti TEXT PRIMARY KEY,
      token_version INTEGER NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      revoked BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    INSERT INTO admin_sessions (jti, token_version, expires_at, revoked)
    VALUES (${params.jti}, ${params.tokenVersion}, ${params.expiresAt}::timestamptz, FALSE)
  `;
}

export async function dbIsAdminSessionValid(jti: string, tokenVersion: number): Promise<boolean> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbIsAdminSessionValid(sb, jti, tokenVersion);

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const sess = store.adminSessions?.[jti];
    if (!sess || sess.revoked) return false;
    if (sess.tokenVersion !== tokenVersion) return false;
    if (new Date(sess.expiresAt).getTime() <= Date.now()) return false;
    const authState = await dbGetAdminAuthState();
    return tokenVersion === authState.tokenVersion;
  }

  await ensurePgSchemaAndSeed(sql);
  const rows = (await sql`
    SELECT token_version, expires_at, revoked FROM admin_sessions WHERE jti = ${jti}
  `) as Record<string, unknown>[];
  if (rows.length === 0) return false;
  const r = rows[0];
  if (Boolean(r.revoked)) return false;
  if (Number(r.token_version) !== tokenVersion) return false;
  if (new Date(String(r.expires_at)).getTime() <= Date.now()) return false;
  const authState = await dbGetAdminAuthState();
  return tokenVersion === authState.tokenVersion;
}

export async function dbRevokeAdminSession(jti: string): Promise<void> {
  const sb = getSupabaseRestConfig();
  if (sb) return sbRevokeAdminSession(sb, jti);

  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    if (store.adminSessions?.[jti]) {
      store.adminSessions[jti].revoked = true;
      writeLocalStore(store);
    }
    return;
  }

  await ensurePgSchemaAndSeed(sql);
  await sql`UPDATE admin_sessions SET revoked = TRUE WHERE jti = ${jti}`;
}
