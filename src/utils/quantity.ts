import type { CatalogProduct, WeightUnit } from '../types/phase2';

export const MIN_GRAMS = 50;
export const MAX_GRAMS = 50000; // 50 kg per line item

/**
 * Converts a user-entered weight value + unit into validated integer grams.
 * Returns null if invalid, zero, negative, or out of reasonable bounds.
 */
export function parseToGrams(value: number | string, unit: WeightUnit): number | null {
  const num = typeof value === 'string' ? Number(value.trim()) : value;
  if (!Number.isFinite(num) || num <= 0) return null;

  const grams = unit === 'kg' ? Math.round(num * 1000) : Math.round(num);
  if (grams < MIN_GRAMS || grams > MAX_GRAMS) return null;
  return grams;
}

export function gramsToKg(grams: number): number {
  return Math.round((grams / 1000) * 1000) / 1000;
}

export function formatWeight(grams: number, lang: 'en' | 'te' = 'en'): string {
  if (grams >= 1000) {
    const kg = grams / 1000;
    const formatted = Number.isInteger(kg) ? String(kg) : kg.toFixed(2).replace(/\.?0+$/, '');
    return lang === 'te' ? `${formatted} కిలో` : `${formatted} kg`;
  }
  return lang === 'te' ? `${grams} గ్రా.` : `${grams} g`;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatPricePerKg(product: Pick<CatalogProduct, 'isPriceConfigured' | 'pricePerKg'>): string {
  if (!product.isPriceConfigured || product.pricePerKg === null || product.pricePerKg <= 0) {
    return '₹XXXX / kg';
  }
  return `${formatInr(product.pricePerKg)} / kg`;
}

export function computeLineAmount(
  grams: number,
  product: Pick<CatalogProduct, 'isPriceConfigured' | 'pricePerKg'>
): number | null {
  if (!product.isPriceConfigured || product.pricePerKg === null || product.pricePerKg <= 0) {
    return null;
  }
  return Math.round(product.pricePerKg * (grams / 1000) * 100) / 100;
}

/**
 * Computes cart monetary totals ONLY when every item in the cart has a real configured price.
 * Never returns a fake ₹0 total while any item price is unconfigured.
 */
export function computeCartSummary(
  items: Array<{ product: CatalogProduct; quantityGrams: number }>,
  discountPercent = 0,
  gstPercent = 0
): {
  allPricesConfigured: boolean;
  subtotal: number | null;
  discountAmount: number | null;
  gstAmount: number | null;
  finalTotal: number | null;
} {
  if (items.length === 0) {
    return {
      allPricesConfigured: false,
      subtotal: null,
      discountAmount: null,
      gstAmount: null,
      finalTotal: null,
    };
  }

  let subtotal = 0;
  for (const entry of items) {
    const line = computeLineAmount(entry.quantityGrams, entry.product);
    if (line === null) {
      return {
        allPricesConfigured: false,
        subtotal: null,
        discountAmount: null,
        gstAmount: null,
        finalTotal: null,
      };
    }
    subtotal += line;
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const safeDiscount = Math.max(0, Math.min(100, discountPercent));
  const safeGst = Math.max(0, Math.min(28, gstPercent));

  const discountAmount = Math.round(subtotal * (safeDiscount / 100) * 100) / 100;
  const taxable = Math.max(0, subtotal - discountAmount);
  const gstAmount = Math.round(taxable * (safeGst / 100) * 100) / 100;
  const finalTotal = Math.round((taxable + gstAmount) * 100) / 100;

  return {
    allPricesConfigured: true,
    subtotal,
    discountAmount,
    gstAmount,
    finalTotal,
  };
}
