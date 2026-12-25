import type {
  CatalogProduct,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  PaymentSettings,
  PaymentStatus,
  ProductOption,
  ProductType,
} from '../../src/types/phase2';
import { stripTypeSuffix } from '../../src/utils/productDisplay.js';

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  upiId: '',
  upiQrUrl: '',
  paymentInstructions: '',
  discountPercent: 0,
  gstPercent: 0,
  gatewayProvider: 'none',
};

function toNumOrNull(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

export function mapPgProductOption(row: Record<string, unknown>): ProductOption {
  const orig = toNumOrNull(row.original_price);
  const sell = toNumOrNull(row.selling_price);
  const discountActive = Boolean(
    row.discount_active || (orig !== null && sell !== null && sell > 0 && orig > sell)
  );
  return {
    id: String(row.id),
    productId: String(row.product_id),
    optionName: String(row.option_name),
    description: row.description ? String(row.description) : null,
    originalPrice: orig,
    sellingPrice: sell,
    discountActive,
    isAvailable: row.is_available !== undefined ? Boolean(row.is_available) : true,
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export function mapPgProduct(
  row: Record<string, unknown>,
  options: ProductOption[] = []
): CatalogProduct {
  const productType = (String(row.product_type || 'normal') as ProductType);
  const pricePerKg = toNumOrNull(row.price_per_kg);
  const price250g = toNumOrNull(row.price_250g);
  const originalPrice250g = toNumOrNull(row.original_price_250g);
  const price500g = toNumOrNull(row.price_500g);
  const originalPrice500g = toNumOrNull(row.original_price_500g);
  const price1kg = toNumOrNull(row.price_1kg) ?? pricePerKg;
  const originalPrice1kg = toNumOrNull(row.original_price_1kg);
  const hasOptionPrice = options.some(
    (o) => o.isAvailable && o.sellingPrice !== null && o.sellingPrice > 0
  );
  const hasNormalPrice = Boolean(
    (price1kg && price1kg > 0) ||
      (pricePerKg && pricePerKg > 0) ||
      (price500g && price500g > 0) ||
      (price250g && price250g > 0)
  );
  const hasAnyPrice = productType === 'normal' ? hasNormalPrice : hasOptionPrice;

  return {
    id: String(row.id),
    name: stripTypeSuffix(String(row.name)),
    productType,
    description: row.description ? String(row.description) : null,
    image: row.image ? String(row.image) : null,
    isPlaceholder: Boolean(row.is_placeholder),
    pricePerKg: price1kg ?? pricePerKg,
    price250g,
    originalPrice250g,
    price500g,
    originalPrice500g,
    price1kg,
    originalPrice1kg,
    options,
    isPriceConfigured: hasAnyPrice,
    isAvailable: Boolean(row.is_available),
    isArchived: Boolean(row.is_archived),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: row.created_at ? new Date(String(row.created_at)).toISOString() : undefined,
    updatedAt: row.updated_at ? new Date(String(row.updated_at)).toISOString() : undefined,
  };
}

export function mapPgOrderItem(row: Record<string, unknown>): OrderItemRecord {
  return {
    id: Number(row.id),
    productId: String(row.product_id),
    productName: String(row.product_name),
    productType: (row.product_type ? String(row.product_type) : 'normal') as ProductType,
    selectedOption: row.selected_option ? String(row.selected_option) : null,
    optionDescription: row.option_description ? String(row.option_description) : null,
    quantity: row.quantity !== undefined && row.quantity !== null ? Number(row.quantity) : 1,
    quantityGrams: Number(row.quantity_grams),
    quantityKg: Number(row.quantity_kg),
    unitPricePerKg:
      row.unit_price_per_kg !== null && row.unit_price_per_kg !== undefined
        ? Number(row.unit_price_per_kg)
        : null,
    originalUnitPrice: toNumOrNull(row.original_unit_price),
    discountAmount: toNumOrNull(row.discount_amount),
    isPriceConfigured: Boolean(row.is_price_configured),
    lineTotal:
      row.line_total !== null && row.line_total !== undefined ? Number(row.line_total) : null,
  };
}

export function mapPgOrder(row: Record<string, unknown>, items: OrderItemRecord[]): OrderRecord {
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
    discountAmount:
      row.discount_amount !== null && row.discount_amount !== undefined
        ? Number(row.discount_amount)
        : null,
    gstAmount:
      row.gst_amount !== null && row.gst_amount !== undefined ? Number(row.gst_amount) : null,
    finalTotal:
      row.final_total !== null && row.final_total !== undefined ? Number(row.final_total) : null,
    upiReference: row.upi_reference ? String(row.upi_reference) : null,
    completedAt: row.completed_at ? new Date(String(row.completed_at)).toISOString() : null,
    deleteAt: row.delete_at ? new Date(String(row.delete_at)).toISOString() : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
    items,
  };
}
