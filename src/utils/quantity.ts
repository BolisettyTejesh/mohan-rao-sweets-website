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

export function computeDiscountPercent(
  originalPrice: number | null | undefined,
  sellingPrice: number | null | undefined
): number {
  if (
    originalPrice === null ||
    originalPrice === undefined ||
    sellingPrice === null ||
    sellingPrice === undefined ||
    originalPrice <= 0 ||
    sellingPrice <= 0 ||
    sellingPrice >= originalPrice
  ) {
    return 0;
  }
  return Math.round(((originalPrice - sellingPrice) / originalPrice) * 100);
}

export function getEffective1KgPrice(
  product: Pick<CatalogProduct, 'pricePerKg' | 'price1kg' | 'price500g' | 'price250g'>
): number | null {
  if (product.price1kg && product.price1kg > 0) return product.price1kg;
  if (product.pricePerKg && product.pricePerKg > 0) return product.pricePerKg;
  if (product.price500g && product.price500g > 0) return Math.round(product.price500g * 2 * 100) / 100;
  if (product.price250g && product.price250g > 0) return Math.round(product.price250g * 4 * 100) / 100;
  return null;
}

export function getWeightPricing(
  product: Pick<
    CatalogProduct,
    | 'isPriceConfigured'
    | 'pricePerKg'
    | 'price250g'
    | 'originalPrice250g'
    | 'price500g'
    | 'originalPrice500g'
    | 'price1kg'
    | 'originalPrice1kg'
  >,
  grams: number
): {
  sellingPrice: number | null;
  originalPrice: number | null;
  discountPercent: number;
} {
  if (grams === 250 && product.price250g && product.price250g > 0) {
    const discountPercent = computeDiscountPercent(product.originalPrice250g, product.price250g);
    return {
      sellingPrice: product.price250g,
      originalPrice: discountPercent > 0 ? product.originalPrice250g! : null,
      discountPercent,
    };
  }
  if (grams === 500 && product.price500g && product.price500g > 0) {
    const discountPercent = computeDiscountPercent(product.originalPrice500g, product.price500g);
    return {
      sellingPrice: product.price500g,
      originalPrice: discountPercent > 0 ? product.originalPrice500g! : null,
      discountPercent,
    };
  }
  if (grams === 1000) {
    const p1kg = product.price1kg ?? product.pricePerKg;
    if (p1kg && p1kg > 0) {
      const discountPercent = computeDiscountPercent(product.originalPrice1kg, p1kg);
      return {
        sellingPrice: p1kg,
        originalPrice: discountPercent > 0 ? product.originalPrice1kg! : null,
        discountPercent,
      };
    }
  }

  const effective1kg = getEffective1KgPrice(product);
  if (effective1kg === null) {
    return { sellingPrice: null, originalPrice: null, discountPercent: 0 };
  }

  const sellingPrice = Math.round(effective1kg * (grams / 1000) * 100) / 100;
  let originalPrice: number | null = null;
  if (product.originalPrice1kg && product.originalPrice1kg > effective1kg) {
    originalPrice = Math.round(product.originalPrice1kg * (grams / 1000) * 100) / 100;
  }
  const discountPercent = computeDiscountPercent(originalPrice, sellingPrice);
  return {
    sellingPrice,
    originalPrice: discountPercent > 0 ? originalPrice : null,
    discountPercent,
  };
}

export function formatPricePerKg(
  product: Pick<CatalogProduct, 'isPriceConfigured' | 'pricePerKg' | 'price1kg' | 'price500g' | 'price250g'>
): string {
  const effective = getEffective1KgPrice(product);
  if (effective === null) {
    return '₹XXXX / kg';
  }
  return `${formatInr(effective)} / kg`;
}

export function computeLineAmount(
  grams: number,
  product: Pick<
    CatalogProduct,
    | 'isPriceConfigured'
    | 'pricePerKg'
    | 'price250g'
    | 'originalPrice250g'
    | 'price500g'
    | 'originalPrice500g'
    | 'price1kg'
    | 'originalPrice1kg'
  >
): number | null {
  return getWeightPricing(product, grams).sellingPrice;
}

export function getCartEntryPricing(
  product: CatalogProduct,
  entry: { quantityGrams: number; optionId?: string; quantity?: number }
): {
  unitSellingPrice: number | null;
  unitOriginalPrice: number | null;
  discountPercent: number;
  lineSellingTotal: number | null;
  lineOriginalTotal: number | null;
  lineDiscountTotal: number | null;
  optionLabel: string | null;
  optionDescription: string | null;
} {
  if (product.productType === 'box' || product.productType === 'packet') {
    const opt = (product.options || []).find((o) => o.id === entry.optionId);
    const qty = Math.max(1, Math.round(entry.quantity ?? 1));
    if (!opt || !opt.isAvailable) {
      return {
        unitSellingPrice: null,
        unitOriginalPrice: null,
        discountPercent: 0,
        lineSellingTotal: null,
        lineOriginalTotal: null,
        lineDiscountTotal: null,
        optionLabel: opt?.optionName ?? null,
        optionDescription: opt?.description ?? null,
      };
    }
    const unitSell = opt.sellingPrice !== null && opt.sellingPrice > 0 ? opt.sellingPrice : null;
    const disc = unitSell ? computeDiscountPercent(opt.originalPrice, unitSell) : 0;
    const unitOrig = disc > 0 ? opt.originalPrice : null;
    const lineSell = unitSell !== null ? Math.round(unitSell * qty * 100) / 100 : null;
    const lineOrig = unitOrig !== null ? Math.round(unitOrig * qty * 100) / 100 : null;
    const lineDisc =
      lineSell !== null && lineOrig !== null ? Math.round((lineOrig - lineSell) * 100) / 100 : null;
    return {
      unitSellingPrice: unitSell,
      unitOriginalPrice: unitOrig,
      discountPercent: disc,
      lineSellingTotal: lineSell,
      lineOriginalTotal: lineOrig,
      lineDiscountTotal: lineDisc,
      optionLabel: opt.optionName,
      optionDescription: opt.description ?? null,
    };
  }

  const wp = getWeightPricing(product, entry.quantityGrams);
  const lineDisc =
    wp.sellingPrice !== null && wp.originalPrice !== null
      ? Math.round((wp.originalPrice - wp.sellingPrice) * 100) / 100
      : null;
  return {
    unitSellingPrice: wp.sellingPrice,
    unitOriginalPrice: wp.originalPrice,
    discountPercent: wp.discountPercent,
    lineSellingTotal: wp.sellingPrice,
    lineOriginalTotal: wp.originalPrice,
    lineDiscountTotal: lineDisc,
    optionLabel: formatWeight(entry.quantityGrams, 'en'),
    optionDescription: null,
  };
}

/**
 * Computes cart monetary totals ONLY when every item in the cart has a real configured price.
 * Never returns a fake ₹0 total while any item price is unconfigured.
 */
export function computeCartSummary(
  items: Array<{ product: CatalogProduct; quantityGrams: number; optionId?: string; quantity?: number }>,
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
    const line = getCartEntryPricing(entry.product, entry).lineSellingTotal;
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
