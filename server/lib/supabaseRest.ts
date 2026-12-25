import crypto from 'node:crypto';
import type {
  CatalogProduct,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  PaymentSettings,
  PaymentStatus,
  PickupSettings,
} from '../../src/types/phase2';
import { DEFAULT_PICKUP_SETTINGS } from '../../src/utils/pickup.js';
import {
  DEFAULT_PAYMENT_SETTINGS,
  mapPgOrder,
  mapPgOrderItem,
  mapPgProduct,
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
  const [productRows, pickupRows, paymentRows] = await Promise.all([
    sbFetch<Record<string, unknown>[]>(cfg, 'products?select=*&order=sort_order.asc,name.asc'),
    sbFetch<Record<string, unknown>[]>(cfg, 'pickup_settings?id=eq.1&select=*'),
    sbFetch<Record<string, unknown>[]>(cfg, 'payment_settings?id=eq.1&select=*'),
  ]);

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
          gatewayProvider: String(payRow.gateway_provider ?? 'none') as PaymentSettings['gatewayProvider'],
        }
      : { ...DEFAULT_PAYMENT_SETTINGS },
    storageMode: 'postgres',
  };
}

export async function sbUpdateProduct(
  cfg: SupabaseRestConfig,
  input: {
    id: string;
    name?: string;
    image?: string | null;
    pricePerKg?: number | null;
    isPriceConfigured?: boolean;
    isAvailable?: boolean;
  }
): Promise<CatalogProduct | null> {
  const existing = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `products?id=eq.${encodeURIComponent(input.id)}&select=*`
  );
  if (existing.length === 0) return null;
  const cur = mapPgProduct(existing[0]);

  const nextName = input.name !== undefined ? input.name.trim() : cur.name;
  const nextImage = input.image !== undefined ? input.image : cur.image;
  const nextPlaceholder = input.image !== undefined ? !input.image : cur.isPlaceholder;
  let nextPrice = input.pricePerKg !== undefined ? input.pricePerKg : cur.pricePerKg;
  const nextConfigured =
    input.isPriceConfigured !== undefined
      ? input.isPriceConfigured
      : input.pricePerKg !== undefined
        ? Boolean(input.pricePerKg !== null && input.pricePerKg > 0)
        : cur.isPriceConfigured;
  if (!nextConfigured) nextPrice = null;
  const nextAvailable = input.isAvailable !== undefined ? input.isAvailable : cur.isAvailable;

  const updated = await sbFetch<Record<string, unknown>[]>(
    cfg,
    `products?id=eq.${encodeURIComponent(input.id)}`,
    {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        name: nextName,
        image: nextImage,
        is_placeholder: nextPlaceholder,
        price_per_kg: nextPrice,
        is_price_configured: nextConfigured,
        is_available: nextAvailable,
        updated_at: new Date().toISOString(),
      }),
    }
  );
  return updated[0] ? mapPgProduct(updated[0]) : null;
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
          quantity_grams: item.quantityGrams,
          quantity_kg: item.quantityKg,
          unit_price_per_kg: item.unitPricePerKg,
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
  if (params.orderStatus !== undefined) {
    if (params.orderStatus === 'collected_completed') {
      nextCompletedAt = nextCompletedAt || nowIso;
    } else {
      nextCompletedAt = null;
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
