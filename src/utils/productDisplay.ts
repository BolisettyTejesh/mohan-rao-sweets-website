import type { CatalogProduct, ProductType } from '../types/phase2';

/**
 * Strips any existing (Box) or (Packet) suffix from a stored name so
 * duplicate suffixes are never generated, then appends the dynamic suffix.
 */
export function stripTypeSuffix(name: string): string {
  return name.replace(/\s*\((Box|Packet)\)\s*$/i, '').trim();
}

export function getDisplayProductName(baseName: string, productType: ProductType = 'normal'): string {
  const clean = stripTypeSuffix(baseName);
  if (productType === 'box') return `${clean} (Box)`;
  if (productType === 'packet') return `${clean} (Packet)`;
  return clean;
}

function getActiveSellingPrices(product: CatalogProduct): number[] {
  const candidates: number[] = [];

  if (product.productType === 'box' || product.productType === 'packet') {
    for (const opt of product.options || []) {
      if (opt.isAvailable && opt.sellingPrice !== null && opt.sellingPrice > 0) {
        candidates.push(opt.sellingPrice);
      }
    }
  } else {
    if (product.price250g && product.price250g > 0) candidates.push(product.price250g);
    if (product.price500g && product.price500g > 0) candidates.push(product.price500g);
    const p1k = product.price1kg ?? product.pricePerKg;
    if (p1k && p1k > 0) candidates.push(p1k);
  }

  return candidates;
}

/**
 * Returns the lowest active (discounted) selling price for a product.
 * Returns null if no real price is configured (never treats ₹XXXX as a number).
 */
export function getLowestActiveSellingPrice(product: CatalogProduct): number | null {
  const candidates = getActiveSellingPrices(product);
  if (candidates.length === 0) return null;
  return Math.min(...candidates);
}

/**
 * Returns the highest active (discounted) selling price for a product.
 * Returns null if no real price is configured (never treats ₹XXXX as a number).
 */
export function getHighestActiveSellingPrice(product: CatalogProduct): number | null {
  const candidates = getActiveSellingPrices(product);
  if (candidates.length === 0) return null;
  return Math.max(...candidates);
}

/**
 * Automatically sorts products from highest active price to lowest.
 * Unpriced products appear after priced products. Equal prices preserve order.
 */
export function sortProductsByHighestPrice(products: CatalogProduct[]): CatalogProduct[] {
  return products
    .map((p, index) => ({
      product: p,
      index,
      highest: getHighestActiveSellingPrice(p),
    }))
    .sort((a, b) => {
      if (a.highest === null && b.highest === null) return a.index - b.index;
      if (a.highest === null) return 1;
      if (b.highest === null) return -1;
      if (a.highest !== b.highest) return b.highest - a.highest;
      return a.index - b.index;
    })
    .map((entry) => entry.product);
}

/**
 * Automatically sorts products from lowest active price to highest.
 * Unpriced products appear after priced products. Equal prices preserve order.
 */
export function sortProductsByLowestPrice(products: CatalogProduct[]): CatalogProduct[] {
  return products
    .map((p, index) => ({
      product: p,
      index,
      lowest: getLowestActiveSellingPrice(p),
    }))
    .sort((a, b) => {
      if (a.lowest === null && b.lowest === null) return a.index - b.index;
      if (a.lowest === null) return 1;
      if (b.lowest === null) return -1;
      if (a.lowest !== b.lowest) return a.lowest - b.lowest;
      return a.index - b.index;
    })
    .map((entry) => entry.product);
}
