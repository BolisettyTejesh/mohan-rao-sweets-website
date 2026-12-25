import crypto from 'node:crypto';
import type {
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

export interface SupabaseRestConfig {
  url: string;
  serviceKey: string;
}

export function getSupabaseRestConfig(): SupabaseRestConfig | null {
  const url = (
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    ''
  ).replace(/\/+$/, '');
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    '';
  if (!url || !serviceKey) return null;
  return { url, serviceKey };
}

async function sbFetch<T>(
  cfg: SupabaseRestConfig,
  endpoint: string,
  init: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    apikey: cfg.serviceKey,
    Authorization: `Bearer ${cfg.serviceKey}`,
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };

  const res = await fetch(`${cfg.url}/rest/v1/${endpoint}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Supabase REST error (${res.status}): ${text || res.statusText}`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return undefined as T;
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export async function sbGetCatalog(cfg: SupabaseRestConfig): Promise<{
  products: CatalogProduct[];
  pickupSettings: PickupSettings;
  paymentSettings: PaymentSettings;
  storageMode: 'postgres';
}> {
  const [productRows, optionRows, pickupRows, paymentRows] = await Promise.all([
    sbFetch<Record<string, unknown>[]>(
      cfg,
      'products?is_archived=eq.false&select=*&order=sort_order.asc,name.asc'
    ),
    sbFetch<Record<string, unknown>[]>(
      cfg,
      'product_options?select=*&order=sort_order.asc,option_name.asc'
    ),
    sbFetch<Record<string, unknown>[]>(cfg, 'pickup_settings?id=eq.1&select=*'),
    sbFetch<Record<string, unknown>[]>(cfg, 'payment_settings?id=eq.1&select=*'),
  ]);

  const optionsByProduct = new Map<string, ProductOption[]>();
  for (const r of optionRows) {
    const opt = mapPgProductOption(r);
    if (!optionsByProduct.has(opt.productId)) optionsByProduct.set(opt.productId, []);
    optionsByProduct.get(opt.productId)!.push(opt);
  }

  const pRow = pickupRows[0];
  const payRow = paymentRows[0];

  const mappedProducts = productRows.map((r) =>
    mapPgProduct(r, optionsByProduct.get(String(r.id)) || [])
  );

  return {
    products: sortProductsByHighestPrice(mappedProducts),
    pickupSettings: pRow
      ? {
          openTime: String(pRow.open_time),
          closeTime: String(pRow.close_time),
          slotIntervalMinutes: Number(pRow.slot_interval_minutes),
          prepTimeMinutes: Number(pRow.prep_time_minutes),
          maxOrdersPerSlot:
            pRow.max_orders_per_slot !== undefined && pRow.max_orders_per_slot !== null
              ? Number(pRow.max_orders_per_slot)
              : 20,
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
          gatewayProvider: String(payRow.gateway_provider ?? 'none') as PaymentSettings['gatewayProvider'],
        }
      : { ...DEFAULT_PAYMENT_SETTINGS },
    storageMode: 'postgres',
  };
}

export interface ProductOptionInput {
  id?: string;
  optionName: string;
  description?: string | null;
  originalPrice?: number | null;
  sellingPrice?: number | null;
  isAvailable?: boolean;
  sortOrder?: number;
}

export interface ProductPatchInput {
  id: string;
  name?: string;
  productType?: ProductType;
  description?: string | null;
  image?: string | null;
  pricePerKg?: number | null;
  price250g?: number | null;
  originalPrice250g?: number | null;
  price500g?: number | null;
  originalPrice500g?: number | null;
  price1kg?: number | null;
  originalPrice1kg?: number | null;
  options?: ProductOptionInput[];
  isPriceConfigured?: boolean;
  isAvailable?: boolean;
}

async function sbReplaceProductOptions(
  cfg: SupabaseRestConfig,
  productId: string,
  options: ProductOptionInput[]
): Promise<ProductOption[]> {
  await sbFetch<unknown>(cfg, `product_options?product_id=eq.${encodeURIComponent(productId)}`, {
    method: 'DELETE',
    headers: { Prefer: 'return=minimal' },
  });
  if (options.length === 0) return [];
  const rows = options.map((opt, idx) => {
    const sell = opt.sellingPrice ?? null;
    const orig = opt.originalPrice ?? null;
    const discountActive = Boolean(orig !== null && sell !== null && sell > 0 && orig > sell);
    return {
      id: opt.id?.trim() || `${productId}-opt-${idx + 1}-${crypto.randomBytes(2).toString('hex')}`,
      product_id: productId,
      option_name: opt.optionName.trim(),
      description: opt.description?.trim() || null,
      original_price: orig,
      selling_price: sell,
      discount_active: discountActive,
      is_available: opt.isAvailable ?? true,
      sort_order: opt.sortOrder ?? idx + 1,
    };
  });
  const inserted = await sbFetch<Record<string, unknown>[]>(cfg, 'product_options', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(rows),
  });
  return inserted.map(mapPgProductOption);
}

export async function sbCreateProduct(
  cfg: SupabaseRestConfig,
  input: Omit<ProductPatchInput, 'id'> & { id: string; name: string }
): Promise<CatalogProduct> {
  const existing = await sbFetch<Record<string, unknown>[]>(
    cfg,
    'products?select=sort_order&order=sort_order.desc&limit=1'
  );
  const nextSort = existing[0] ? Number(existing[0].sort_order ?? 0) + 1 : 50;
  const productType: ProductType = input.productType || 'normal';
  const cleanName = stripTypeSuffix(input.name);
  const price1kg = input.price1kg ?? input.pricePerKg ?? null;
  const optionsInput = input.options || [];
  const hasOptionPrice = optionsInput.some(
    (o) => (o.isAvailable ?? true) && o.sellingPrice !== null && o.sellingPrice !== undefined && o.sellingPrice > 0
  );
  const hasNormalPrice = Boolean(
    (price1kg && price1kg > 0) ||
      (input.price500g && input.price500g > 0) ||
      (input.price250g && input.price250g > 0)
  );
  const hasAnyPrice = productType === 'normal' ? hasNormalPrice : hasOptionPrice;
  const nowIso = new Date().toISOString();

  const inserted = await sbFetch<Record<string, unknown>[]>(cfg, 'products', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      id: input.id,
      name: cleanName,
      product_type: productType,
      description: input.description?.trim() || null,
      image: input.image || null,
      is_placeholder: !input.image,
      price_per_kg: price1kg,
      price_250g: input.price250g ?? null,
      original_price_250g: input.originalPrice250g ?? null,
      price_500g: input.price500g ?? null,
      original_price_500g: input.originalPrice500g ?? null,
      price_1kg: price1kg,
      original_price_1kg: input.originalPrice1kg ?? null,
      is_price_configured: input.isPriceConfigured ?? hasAnyPrice,
      is_available: input.isAvailable ?? true,
      is_archived: false,
      sort_order: nextSort,
      created_at: nowIso,
      updated_at: nowIso,
    }),
  });
  const savedOptions =
    productType !== 'normal' ? await sbReplaceProductOptions(cfg, input.id, optionsInput) : [];
  return mapPgProduct(inserted[0], savedOptions);
}

export async function sbUpdateProduct(
  cfg: SupabaseRestConfig,
  input: ProductPatchInput
): Promise<CatalogProduct | null> {
  const existing = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `products?id=eq.${encodeURIComponent(input.id)}&select=*`
  );
  if (existing.length === 0) return null;
  const existingOptRows = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `product_options?product_id=eq.${encodeURIComponent(input.id)}&select=*&order=sort_order.asc`
  );
  const cur = mapPgProduct(existing[0], existingOptRows.map(mapPgProductOption));

  const nextType: ProductType = input.productType ?? cur.productType;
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

  let savedOptions = cur.options || [];
  if (input.options !== undefined) {
    savedOptions = await sbReplaceProductOptions(cfg, input.id, input.options);
  }

  const hasNormalPrice = Boolean(
    (nextPrice1kg && nextPrice1kg > 0) ||
      (nextPrice500g && nextPrice500g > 0) ||
      (nextPrice250g && nextPrice250g > 0)
  );
  const hasOptionPrice = savedOptions.some(
    (o) => o.isAvailable && o.sellingPrice !== null && o.sellingPrice > 0
  );
  const hasAnyPrice = nextType === 'normal' ? hasNormalPrice : hasOptionPrice;
  const nextConfigured =
    input.isPriceConfigured !== undefined ? input.isPriceConfigured && hasAnyPrice : hasAnyPrice;
  const nextAvailable = input.isAvailable !== undefined ? input.isAvailable : cur.isAvailable;

  const updated = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `products?id=eq.${encodeURIComponent(input.id)}`,
    {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        name: nextName,
        product_type: nextType,
        description: nextDescription,
        image: nextImage,
        is_placeholder: nextPlaceholder,
        price_per_kg: nextPrice1kg,
        price_250g: nextPrice250g,
        original_price_250g: nextOrig250g,
        price_500g: nextPrice500g,
        original_price_500g: nextOrig500g,
        price_1kg: nextPrice1kg,
        original_price_1kg: nextOrig1kg,
        is_price_configured: nextConfigured,
        is_available: nextAvailable,
        updated_at: new Date().toISOString(),
      }),
    }
  );
  return updated[0] ? mapPgProduct(updated[0], savedOptions) : null;
}

export async function sbCountSlotOrders(
  cfg: SupabaseRestConfig,
  pickupDate: string,
  pickupTime: string
): Promise<number> {
  const rows = await sbFetch<Array<{ order_id: string }>>(
    cfg,
    `orders?requested_pickup_date=eq.${encodeURIComponent(
      pickupDate
    )}&requested_pickup_time=eq.${encodeURIComponent(pickupTime)}&order_status=neq.cancelled&select=order_id`
  );
  return rows.length;
}

export async function sbDeleteProduct(
  cfg: SupabaseRestConfig,
  id: string
): Promise<{ action: 'deleted' | 'archived' } | null> {
  const existing = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `products?id=eq.${encodeURIComponent(id)}&select=id`
  );
  if (existing.length === 0) return null;

  const refs = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `order_items?product_id=eq.${encodeURIComponent(id)}&select=id&limit=1`
  );
  if (refs.length > 0) {
    await sbFetch<unknown>(cfg, `products?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        is_archived: true,
        is_available: false,
        updated_at: new Date().toISOString(),
      }),
    });
    return { action: 'archived' };
  }

  await sbFetch<unknown>(cfg, `products?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Prefer: 'return=minimal' },
  });
  return { action: 'deleted' };
}

export async function sbUploadProductImage(
  cfg: SupabaseRestConfig,
  params: { objectPath: string; contentType: string; bytes: Uint8Array }
): Promise<string> {
  const res = await fetch(
    `${cfg.url}/storage/v1/object/product-images/${params.objectPath}`,
    {
      method: 'POST',
      headers: {
        apikey: cfg.serviceKey,
        Authorization: `Bearer ${cfg.serviceKey}`,
        'Content-Type': params.contentType,
        'x-upsert': 'true',
      },
      body: Buffer.from(params.bytes),
    }
  );
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Supabase Storage upload failed (${res.status}): ${text || res.statusText}`);
  }
  return `${cfg.url}/storage/v1/object/public/product-images/${params.objectPath}`;
}

export async function sbCreateOrder(
  cfg: SupabaseRestConfig,
  params: {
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
  }
): Promise<OrderRecord> {
  const existing = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `orders?idempotency_key=eq.${encodeURIComponent(params.idempotencyKey)}&select=*`
  );
  if (existing.length > 0) {
    const existingOrderId = String(existing[0].order_id);
    const itemRows = await sbFetch<Record<string, unknown>[]>(
      cfg,
      `order_items?order_id=eq.${encodeURIComponent(existingOrderId)}&select=*&order=id.asc`
    );
    return mapPgOrder(existing[0], itemRows.map(mapPgOrderItem));
  }

  const seqVal = await sbFetch<number>(cfg, 'rpc/next_order_seq', {
    method: 'POST',
    body: '{}',
  });
  const year = new Date().getFullYear();
  const seqNum = String(Number(seqVal)).padStart(4, '0');
  const orderId = `MRS-${year}-${seqNum}`;
  const invoiceNumber = `INV-${year}-${seqNum}`;
  const accessToken = crypto.randomBytes(16).toString('hex');

  const inserted = await sbFetch<Record<string, unknown>[]>(cfg, 'orders', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      order_id: orderId,
      invoice_number: invoiceNumber,
      idempotency_key: params.idempotencyKey,
      customer_access_token: accessToken,
      customer_name: params.customerName,
      town_village: params.townVillage,
      primary_phone: params.primaryPhone,
      alternate_phone: params.alternatePhone,
      requested_pickup_date: params.requestedPickupDate,
      requested_pickup_time: params.requestedPickupTime,
      order_notes: params.orderNotes,
      pickup_confirmed_by_customer: params.pickupConfirmedByCustomer,
      price_status: params.priceStatus,
      order_status: params.orderStatus,
      payment_status: params.paymentStatus,
      subtotal: params.subtotal,
      discount_amount: params.discountAmount,
      gst_amount: params.gstAmount,
      final_total: params.finalTotal,
    }),
  });

  if (params.items.length > 0) {
    await sbFetch<unknown>(cfg, 'order_items', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify(
        params.items.map((item) => ({
          order_id: orderId,
          product_id: item.productId,
          product_name: item.productName,
          product_type: item.productType || 'normal',
          selected_option: item.selectedOption ?? null,
          option_description: item.optionDescription ?? null,
          quantity: item.quantity ?? 1,
          quantity_grams: item.quantityGrams,
          quantity_kg: item.quantityKg,
          unit_price_per_kg: item.unitPricePerKg,
          original_unit_price: item.originalUnitPrice ?? null,
          discount_amount: item.discountAmount ?? null,
          is_price_configured: item.isPriceConfigured,
          line_total: item.lineTotal,
        }))
      ),
    });
  }

  return mapPgOrder(inserted[0], params.items);
}

export async function sbGetOrderForCustomer(
  cfg: SupabaseRestConfig,
  params: { orderId: string; token?: string; phone?: string }
): Promise<OrderRecord | null> {
  const cleanId = params.orderId.trim().toUpperCase();
  const cleanPhone = params.phone?.replace(/\D/g, '').slice(-10);

  const rows = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `orders?order_id=ilike.${encodeURIComponent(cleanId)}&select=*`
  );
  if (rows.length === 0) return null;
  const row = rows[0];

  const tokenMatch = params.token && String(row.customer_access_token) === params.token;
  const phoneMatch =
    cleanPhone && String(row.primary_phone).replace(/\D/g, '').slice(-10) === cleanPhone;
  if (!tokenMatch && !phoneMatch) return null;

  const itemRows = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `order_items?order_id=eq.${encodeURIComponent(String(row.order_id))}&select=*&order=id.asc`
  );
  return mapPgOrder(row, itemRows.map(mapPgOrderItem));
}

export async function sbSubmitUpiReference(
  cfg: SupabaseRestConfig,
  params: { orderId: string; token: string; upiReference: string }
): Promise<{ ok: boolean; error?: string; order?: OrderRecord }> {
  const order = await sbGetOrderForCustomer(cfg, {
    orderId: params.orderId,
    token: params.token,
  });
  if (!order) return { ok: false, error: 'Order not found or unauthorized.' };
  if (order.priceStatus !== 'PRICED' || order.finalTotal === null) {
    return {
      ok: false,
      error: 'Payments are disabled while product prices are placeholders.',
    };
  }

  const updated = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `orders?order_id=eq.${encodeURIComponent(order.orderId)}`,
    {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        upi_reference: params.upiReference.trim(),
        payment_status: 'verification_pending',
        updated_at: new Date().toISOString(),
      }),
    }
  );
  return { ok: true, order: mapPgOrder(updated[0], order.items) };
}

export async function sbAdminListAllOrders(cfg: SupabaseRestConfig): Promise<OrderRecord[]> {
  const orderRows = await sbFetch<Record<string, unknown>[]>(
    cfg,
    'orders?select=*&order=created_at.desc&limit=250'
  );
  if (orderRows.length === 0) return [];

  const orderIds = orderRows.map((r) => String(r.order_id));
  const itemRows = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `order_items?order_id=in.(${orderIds.map((id) => `"${id}"`).join(',')})&select=*&order=id.asc`
  );
  const byOrder = new Map<string, OrderItemRecord[]>();
  for (const r of itemRows) {
    const oid = String(r.order_id);
    if (!byOrder.has(oid)) byOrder.set(oid, []);
    byOrder.get(oid)!.push(mapPgOrderItem(r));
  }
  return orderRows.map((r) => mapPgOrder(r, byOrder.get(String(r.order_id)) || []));
}

export async function sbAdminUpdateOrder(
  cfg: SupabaseRestConfig,
  params: { orderId: string; orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
): Promise<OrderRecord | null> {
  const existing = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `orders?order_id=eq.${encodeURIComponent(params.orderId)}&select=*`
  );
  if (existing.length === 0) return null;
  const cur = existing[0];

  const nextOrderStatus = params.orderStatus ?? String(cur.order_status);
  const nowIso = new Date().toISOString();
  let nextCompletedAt: string | null = cur.completed_at ? String(cur.completed_at) : null;
  let nextDeleteAt: string | null = cur.delete_at ? String(cur.delete_at) : null;
  if (params.orderStatus !== undefined) {
    if (params.orderStatus === 'collected_completed') {
      nextCompletedAt = nextCompletedAt || nowIso;
      nextDeleteAt = new Date(new Date(nextCompletedAt).getTime() + 48 * 60 * 60 * 1000).toISOString();
    } else {
      nextCompletedAt = null;
      nextDeleteAt = null;
    }
  }

  const updated = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `orders?order_id=eq.${encodeURIComponent(params.orderId)}`,
    {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        order_status: nextOrderStatus,
        payment_status: params.paymentStatus ?? String(cur.payment_status),
        completed_at: nextCompletedAt,
        delete_at: nextDeleteAt,
        updated_at: nowIso,
      }),
    }
  );
  const itemRows = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `order_items?order_id=eq.${encodeURIComponent(params.orderId)}&select=*&order=id.asc`
  );
  return mapPgOrder(updated[0], itemRows.map(mapPgOrderItem));
}

export async function sbCleanupExpiredCompletedOrders(
  cfg: SupabaseRestConfig,
  nowIso?: string
): Promise<{ deletedCount: number; ranAt: string }> {
  const ranAtDate = nowIso ? new Date(nowIso) : new Date();
  const cutoffIso = new Date(ranAtDate.getTime() - 48 * 60 * 60 * 1000).toISOString();

  const deleted = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `orders?order_status=eq.collected_completed&completed_at=not.is.null&completed_at=lte.${encodeURIComponent(
      cutoffIso
    )}&payment_status=not.in.(refund_pending,refunded)`,
    {
      method: 'DELETE',
      headers: { Prefer: 'return=representation' },
    }
  );

  return {
    deletedCount: Array.isArray(deleted) ? deleted.length : 0,
    ranAt: ranAtDate.toISOString(),
  };
}

export async function sbAdminUpdatePickupSettings(
  cfg: SupabaseRestConfig,
  settings: PickupSettings
): Promise<PickupSettings> {
  await sbFetch<unknown>(cfg, 'pickup_settings?id=eq.1', {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      open_time: settings.openTime,
      close_time: settings.closeTime,
      slot_interval_minutes: settings.slotIntervalMinutes,
      prep_time_minutes: settings.prepTimeMinutes,
      max_orders_per_slot: settings.maxOrdersPerSlot ?? 20,
      blocked_dates: settings.blockedDates,
      updated_at: new Date().toISOString(),
    }),
  });
  return settings;
}

export async function sbAdminUpdatePaymentSettings(
  cfg: SupabaseRestConfig,
  settings: PaymentSettings
): Promise<PaymentSettings> {
  await sbFetch<unknown>(cfg, 'payment_settings?id=eq.1', {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      upi_id: settings.upiId,
      upi_qr_url: settings.upiQrUrl,
      payment_instructions: settings.paymentInstructions,
      discount_percent: settings.discountPercent,
      gst_percent: settings.gstPercent,
      gateway_provider: settings.gatewayProvider,
      updated_at: new Date().toISOString(),
    }),
  });
  return settings;
}

export async function sbGetAdminAuthRow(
  cfg: SupabaseRestConfig
): Promise<{ passwordHash: string; tokenVersion: number } | null> {
  const rows = await sbFetch<Record<string, unknown>[]>(
    cfg,
    'admin_auth?id=eq.1&select=password_hash,token_version'
  );
  if (rows.length === 0) return null;
  return {
    passwordHash: String(rows[0].password_hash),
    tokenVersion: Number(rows[0].token_version ?? 1),
  };
}

export async function sbUpsertAdminAuthHash(
  cfg: SupabaseRestConfig,
  passwordHash: string
): Promise<number> {
  const cur = await sbGetAdminAuthRow(cfg);
  const nextVersion = cur ? cur.tokenVersion + 1 : 2;
  await sbFetch<unknown>(cfg, 'admin_auth?on_conflict=id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      id: 1,
      password_hash: passwordHash,
      token_version: nextVersion,
      updated_at: new Date().toISOString(),
    }),
  });
  await sbFetch<unknown>(cfg, 'admin_sessions?revoked=eq.false', {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ revoked: true }),
  });
  return nextVersion;
}

export async function sbCreateAdminSession(
  cfg: SupabaseRestConfig,
  params: { jti: string; tokenVersion: number; expiresAt: string }
): Promise<void> {
  await sbFetch<unknown>(cfg, 'admin_sessions', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      jti: params.jti,
      token_version: params.tokenVersion,
      expires_at: params.expiresAt,
      revoked: false,
    }),
  });
}

export async function sbIsAdminSessionValid(
  cfg: SupabaseRestConfig,
  jti: string,
  tokenVersion: number
): Promise<boolean> {
  const rows = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `admin_sessions?jti=eq.${encodeURIComponent(jti)}&select=token_version,expires_at,revoked`
  );
  if (rows.length === 0) return false;
  const row = rows[0];
  if (Boolean(row.revoked)) return false;
  if (Number(row.token_version) !== tokenVersion) return false;
  if (new Date(String(row.expires_at)).getTime() <= Date.now()) return false;
  const authRow = await sbGetAdminAuthRow(cfg);
  const currentVersion = authRow ? authRow.tokenVersion : 1;
  return tokenVersion === currentVersion;
}

export async function sbRevokeAdminSession(cfg: SupabaseRestConfig, jti: string): Promise<void> {
  await sbFetch<unknown>(cfg, `admin_sessions?jti=eq.${encodeURIComponent(jti)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ revoked: true }),
  });
}
