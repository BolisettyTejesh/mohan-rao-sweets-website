/**
 * Shared Phase 2 Data Contracts for Mohan Rao Sweets.
 * Used identically across frontend components, API handlers, and tests.
 */

export type ProductType = 'normal' | 'box' | 'packet';

export type OrderStatus =
  | 'awaiting_whatsapp_submission'
  | 'new_order'
  | 'awaiting_owner_confirmation'
  | 'confirmed'
  | 'awaiting_payment'
  | 'paid'
  | 'preparing'
  | 'ready_for_pickup'
  | 'collected_completed'
  | 'cancelled'
  | 'refund_pending'
  | 'refunded';

export type PaymentStatus =
  | 'not_payable_test_order'
  | 'unpaid'
  | 'verification_pending'
  | 'paid'
  | 'refund_pending'
  | 'refunded';

export type PriceStatus = 'TEST_ORDER_PRICE_NOT_CONFIGURED' | 'PRICED';

export type WeightUnit = 'g' | 'kg';

export interface ProductOption {
  id: string;
  productId: string;
  optionName: string;
  description?: string | null;
  originalPrice: number | null;
  sellingPrice: number | null;
  discountActive: boolean;
  isAvailable: boolean;
  sortOrder: number;
}

export interface CatalogProduct {
  id: string;
  name: string;
  productType: ProductType;
  description?: string | null;
  image: string | null;
  isPlaceholder: boolean;
  /** Legacy/1kg selling price in INR; null when unconfigured (displays ₹XXXX / kg). */
  pricePerKg: number | null;
  price250g?: number | null;
  originalPrice250g?: number | null;
  price500g?: number | null;
  originalPrice500g?: number | null;
  price1kg?: number | null;
  originalPrice1kg?: number | null;
  options?: ProductOption[];
  isPriceConfigured: boolean;
  isAvailable: boolean;
  isArchived?: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  productId: string;
  /** Always stored in grams as integer >= 1 for Normal items (or 1000 placeholder for Box/Packet). */
  quantityGrams: number;
  /** Selected option ID for Box or Packet products. */
  optionId?: string;
  /** Unit count (>= 1) for Box or Packet products. */
  quantity?: number;
}

export interface PickupSettings {
  openTime: string; // HH:mm e.g. "08:00"
  closeTime: string; // HH:mm e.g. "22:30"
  slotIntervalMinutes: number; // e.g. 30
  prepTimeMinutes: number; // e.g. 60
  maxOrdersPerSlot?: number; // e.g. 20
  blockedDates: string[]; // YYYY-MM-DD[]
}

export interface PaymentSettings {
  upiId: string;
  upiQrUrl: string;
  paymentInstructions: string;
  discountPercent: number;
  gstPercent: number;
  gatewayProvider: 'none' | 'razorpay' | 'cashfree';
}

export interface OrderItemRecord {
  id?: number;
  productId: string;
  productName: string;
  productType?: ProductType;
  selectedOption?: string | null;
  optionDescription?: string | null;
  quantity?: number;
  quantityGrams: number;
  quantityKg: number;
  unitPricePerKg: number | null;
  originalUnitPrice?: number | null;
  discountAmount?: number | null;
  isPriceConfigured: boolean;
  lineTotal: number | null;
}

export interface OrderRecord {
  orderId: string; // e.g. MRS-2026-0001
  invoiceNumber: string; // e.g. INV-2026-0001
  customerAccessToken: string;
  customerName: string;
  townVillage: string;
  primaryPhone: string;
  alternatePhone: string | null;
  requestedPickupDate: string; // YYYY-MM-DD
  requestedPickupTime: string; // HH:mm
  orderNotes: string | null;
  pickupConfirmedByCustomer: boolean;
  priceStatus: PriceStatus;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number | null;
  discountAmount: number | null;
  gstAmount: number | null;
  finalTotal: number | null;
  upiReference: string | null;
  completedAt: string | null;
  deleteAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItemRecord[];
}

export interface CreateOrderPayload {
  idempotencyKey: string;
  customerName: string;
  townVillage: string;
  primaryPhone: string;
  alternatePhone?: string;
  requestedPickupDate: string;
  requestedPickupTime: string;
  orderNotes?: string;
  pickupConfirmedByCustomer: boolean;
  items: CartItem[];
}

export interface AdminStats {
  total: number;
  newOrder: number;
  awaitingConfirmation: number;
  confirmed: number;
  paid: number;
  preparing: number;
  readyForPickup: number;
  completed: number;
  cancelled: number;
}
