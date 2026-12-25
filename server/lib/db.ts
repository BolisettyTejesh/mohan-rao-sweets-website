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
} from '../../src/types/phase2';
import { DEFAULT_PICKUP_SETTINGS } from '../../src/utils/pickup.js';

export class DbNotConfiguredError extends Error {
  constructor() {
    super(
      'Database not configured. Add DATABASE_URL (Neon Postgres) in Vercel environment variables.'
    );
    this.name = 'DbNotConfiguredError';
  }
}

const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  upiId: '',
  upiQrUrl: '',
  paymentInstructions: '',
  discountPercent: 0,
  gstPercent: 0,
  gatewayProvider: 'none',
};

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
    image: item.image,
    isPlaceholder: item.isPlaceholder,
    pricePerKg: null,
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
          image TEXT,
          is_placeholder BOOLEAN NOT NULL DEFAULT FALSE,
          price_per_kg NUMERIC(10, 2),
          is_price_configured BOOLEAN NOT NULL DEFAULT FALSE,
          is_available BOOLEAN NOT NULL DEFAULT TRUE,
          sort_order INTEGER NOT NULL DEFAULT 0,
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
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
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

function mapPgProduct(row: Record<string, unknown>): CatalogProduct {
  return {
    id: String(row.id),
    name: String(row.name),
    image: row.image ? String(row.image) : null,
    isPlaceholder: Boolean(row.is_placeholder),
    pricePerKg: row.price_per_kg !== null && row.price_per_kg !== undefined ? Number(row.price_per_kg) : null,
    isPriceConfigured: Boolean(row.is_price_configured),
    isAvailable: Boolean(row.is_available),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: row.updated_at ? new Date(String(row.updated_at)).toISOString() : undefined,
  };
}

function mapPgOrder(row: Record<string, unknown>, items: OrderItemRecord[]): OrderRecord {
  return {
    orderId: String(row.order_id),
    invoiceNumber: String(row.invoice_number),
    customerAccessToken: String(row.customer_access_token),
    customerName: String(row.customer_name),
    townVillage: String(row.town_village),
    primaryPhone: String(row.primary_phone),
    alternatePhone: row.alternate_phone ? String(row.alternate_phone) : null,
    requestedPickupDate: String(row.requested_pickup_date),
    requestedPickupTime: String(row.requested_pickup_time),
    orderNotes: row.order_notes ? String(row.order_notes) : null,
    pickupConfirmedByCustomer: Boolean(row.pickup_confirmed_by_customer),
    priceStatus: String(row.price_status) as OrderRecord['priceStatus'],
    orderStatus: String(row.order_status) as OrderStatus,
    paymentStatus: String(row.payment_status) as PaymentStatus,
    subtotal: row.subtotal !== null && row.subtotal !== undefined ? Number(row.subtotal) : null,
    discountAmount: row.discount_amount !== null && row.discount_amount !== undefined ? Number(row.discount_amount) : null,
    gstAmount: row.gst_amount !== null && row.gst_amount !== undefined ? Number(row.gst_amount) : null,
    finalTotal: row.final_total !== null && row.final_total !== undefined ? Number(row.final_total) : null,
    upiReference: row.upi_reference ? String(row.upi_reference) : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
    items,
  };
}

// ---------- Public Repository API ----------

export async function dbGetCatalog(): Promise<{
  products: CatalogProduct[];
  pickupSettings: PickupSettings;
  paymentSettings: PaymentSettings;
  storageMode: 'postgres' | 'local-json';
}> {
  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    return {
      products: [...store.products].sort((a, b) => a.sortOrder - b.sortOrder),
      pickupSettings: store.pickupSettings,
      paymentSettings: store.paymentSettings,
      storageMode: 'local-json',
    };
  }

  await ensurePgSchemaAndSeed(sql);
  const productRows = (await sql`SELECT * FROM products ORDER BY sort_order ASC, name ASC`) as Record<string, unknown>[];
  const pickupRows = (await sql`SELECT * FROM pickup_settings WHERE id = 1`) as Record<string, unknown>[];
  const paymentRows = (await sql`SELECT * FROM payment_settings WHERE id = 1`) as Record<string, unknown>[];

  const pRow = pickupRows[0];
  const payRow = paymentRows[0];

  return {
    products: productRows.map(mapPgProduct),
    pickupSettings: pRow
      ? {
          openTime: String(pRow.open_time),
          closeTime: String(pRow.close_time),
          slotIntervalMinutes: Number(pRow.slot_interval_minutes),
          prepTimeMinutes: Number(pRow.prep_time_minutes),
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

export async function dbUpdateProduct(input: {
  id: string;
  name?: string;
  image?: string | null;
  pricePerKg?: number | null;
  isPriceConfigured?: boolean;
  isAvailable?: boolean;
}): Promise<CatalogProduct | null> {
  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const target = store.products.find((p) => p.id === input.id);
    if (!target) return null;
    if (input.name !== undefined) target.name = input.name.trim();
    if (input.image !== undefined) {
      target.image = input.image;
      target.isPlaceholder = !input.image;
    }
    if (input.pricePerKg !== undefined) {
      target.pricePerKg = input.pricePerKg;
      target.isPriceConfigured = Boolean(input.pricePerKg !== null && input.pricePerKg > 0);
    }
    if (input.isPriceConfigured !== undefined) {
      target.isPriceConfigured = input.isPriceConfigured;
      if (!input.isPriceConfigured) target.pricePerKg = null;
    }
    if (input.isAvailable !== undefined) target.isAvailable = input.isAvailable;
    target.updatedAt = new Date().toISOString();
    writeLocalStore(store);
    return target;
  }

  await ensurePgSchemaAndSeed(sql);
  const existing = (await sql`SELECT * FROM products WHERE id = ${input.id}`) as Record<string, unknown>[];
  if (existing.length === 0) return null;
  const cur = mapPgProduct(existing[0]);

  const nextName = input.name !== undefined ? input.name.trim() : cur.name;
  const nextImage = input.image !== undefined ? input.image : cur.image;
  const nextPlaceholder = input.image !== undefined ? !input.image : cur.isPlaceholder;
  let nextPrice = input.pricePerKg !== undefined ? input.pricePerKg : cur.pricePerKg;
  let nextConfigured =
    input.isPriceConfigured !== undefined
      ? input.isPriceConfigured
      : input.pricePerKg !== undefined
        ? Boolean(input.pricePerKg !== null && input.pricePerKg > 0)
        : cur.isPriceConfigured;
  if (!nextConfigured) nextPrice = null;
  const nextAvailable = input.isAvailable !== undefined ? input.isAvailable : cur.isAvailable;

  const updated = (await sql`
    UPDATE products
    SET name = ${nextName},
        image = ${nextImage},
        is_placeholder = ${nextPlaceholder},
        price_per_kg = ${nextPrice},
        is_price_configured = ${nextConfigured},
        is_available = ${nextAvailable},
        updated_at = NOW()
    WHERE id = ${input.id}
    RETURNING *
  `) as Record<string, unknown>[];

  return mapPgProduct(updated[0]);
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
        order_id, product_id, product_name, quantity_grams, quantity_kg,
        unit_price_per_kg, is_price_configured, line_total
      ) VALUES (
        ${orderId}, ${item.productId}, ${item.productName}, ${item.quantityGrams},
        ${item.quantityKg}, ${item.unitPricePerKg}, ${item.isPriceConfigured}, ${item.lineTotal}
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
  const sql = getSql();
  if (!sql) {
    const store = readLocalStore();
    const target = store.orders.find((o) => o.orderId === params.orderId);
    if (!target) return null;
    if (params.orderStatus) target.orderStatus = params.orderStatus;
    if (params.paymentStatus) target.paymentStatus = params.paymentStatus;
    target.updatedAt = new Date().toISOString();
    writeLocalStore(store);
    return target;
  }

  await ensurePgSchemaAndSeed(sql);
  const existing = (await sql`SELECT * FROM orders WHERE order_id = ${params.orderId}`) as Record<string, unknown>[];
  if (existing.length === 0) return null;
  const cur = existing[0];
  const nextOrderStatus = params.orderStatus ?? String(cur.order_status);
  const nextPaymentStatus = params.paymentStatus ?? String(cur.payment_status);

  const updated = (await sql`
    UPDATE orders
    SET order_status = ${nextOrderStatus},
        payment_status = ${nextPaymentStatus},
        updated_at = NOW()
    WHERE order_id = ${params.orderId}
    RETURNING *
  `) as Record<string, unknown>[];
  const itemRows = (await sql`SELECT * FROM order_items WHERE order_id = ${params.orderId} ORDER BY id ASC`) as Record<string, unknown>[];
  return mapPgOrder(updated[0], itemRows.map(mapPgOrderItem));
}

export async function dbAdminUpdatePickupSettings(settings: PickupSettings): Promise<PickupSettings> {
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
        blocked_dates = ${blockedJson}::jsonb,
        updated_at = NOW()
    WHERE id = 1
  `;
  return settings;
}

export async function dbAdminUpdatePaymentSettings(settings: PaymentSettings): Promise<PaymentSettings> {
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
