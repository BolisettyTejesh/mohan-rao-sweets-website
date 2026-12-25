import type { IncomingMessage, ServerResponse } from 'node:http';
import { isAdminAuthenticated } from '../server/lib/auth.js';
import { dbCreateProduct, dbDeleteProduct, dbUpdateProduct } from '../server/lib/db.js';
import { getQueryParam, handleApiError, readJsonBody, sendJson } from '../server/lib/http.js';
import type { ProductOptionInput } from '../server/lib/supabaseRest.js';
import type { ProductType } from '../src/types/phase2.js';

interface ProductRequestBody {
  id?: string;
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

function validateProductOptions(
  rawOptions: ProductOptionInput[] | undefined
): { ok: true; options?: ProductOptionInput[] } | { ok: false; err: string } {
  if (rawOptions === undefined) return { ok: true, options: undefined };
  if (!Array.isArray(rawOptions)) return { ok: false, err: 'Options must be an array.' };
  const cleaned: ProductOptionInput[] = [];
  for (let i = 0; i < rawOptions.length; i++) {
    const o = rawOptions[i];
    const optName = (o.optionName || '').trim();
    if (!optName) return { ok: false, err: `Option #${i + 1} name is required.` };
    const sellCheck = parseOptionalPrice(o.sellingPrice, `${optName} selling price`);
    if (!sellCheck.ok) return sellCheck;
    const origCheck = parseOptionalPrice(o.originalPrice, `${optName} original price`);
    if (!origCheck.ok) return origCheck;
    const discErr = validateDiscountPair(sellCheck.val, origCheck.val, optName);
    if (discErr) return { ok: false, err: discErr };
    cleaned.push({
      id: o.id,
      optionName: optName,
      description: o.description?.trim() || null,
      sellingPrice: sellCheck.val ?? null,
      originalPrice: origCheck.val ?? null,
      isAvailable: o.isAvailable ?? true,
      sortOrder: o.sortOrder ?? i + 1,
    });
  }
  return { ok: true, options: cleaned };
}

function parseOptionalPrice(value: unknown, label: string): { ok: true; val: number | null | undefined } | { ok: false; err: string } {
  if (value === undefined) return { ok: true, val: undefined };
  if (value === null || value === '') return { ok: true, val: null };
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 100000) {
    return { ok: false, err: `${label} must be a valid positive number.` };
  }
  return { ok: true, val: n === 0 ? null : Math.round(n * 100) / 100 };
}

function validateDiscountPair(
  selling: number | null | undefined,
  original: number | null | undefined,
  label: string
): string | null {
  if (original !== undefined && original !== null) {
    if (original <= 0) return `${label} original price must be greater than zero.`;
    if (selling === null || selling === undefined || selling <= 0) {
      return `${label} discounted selling price is required when original price is set.`;
    }
    if (selling > original) {
      return `${label} discounted price cannot be higher than the original price.`;
    }
  }
  return null;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!(await isAdminAuthenticated(req))) {
    sendJson(res, 401, { error: 'Unauthorized. Owner login required.' });
    return;
  }

  try {
    if (req.method === 'POST') {
      const body = await readJsonBody<ProductRequestBody>(req);
      const name = (body.name || '').trim();
      const image = body.image ? String(body.image).trim() : '';
      if (name.length < 2) {
        sendJson(res, 400, { error: 'Product name is required.' });
        return;
      }
      if (!image) {
        sendJson(res, 400, { error: 'Product image is required.' });
        return;
      }

      const p250 = parseOptionalPrice(body.price250g, '250g price');
      const o250 = parseOptionalPrice(body.originalPrice250g, '250g original price');
      const p500 = parseOptionalPrice(body.price500g, '500g price');
      const o500 = parseOptionalPrice(body.originalPrice500g, '500g original price');
      const p1k = parseOptionalPrice(body.price1kg ?? body.pricePerKg, '1kg price');
      const o1k = parseOptionalPrice(body.originalPrice1kg, '1kg original price');

      for (const chk of [p250, o250, p500, o500, p1k, o1k]) {
        if (!chk.ok) {
          sendJson(res, 400, { error: chk.err });
          return;
        }
      }

      const discErr =
        validateDiscountPair((p250 as { val: number | null | undefined }).val, (o250 as { val: number | null | undefined }).val, '250g') ||
        validateDiscountPair((p500 as { val: number | null | undefined }).val, (o500 as { val: number | null | undefined }).val, '500g') ||
        validateDiscountPair((p1k as { val: number | null | undefined }).val, (o1k as { val: number | null | undefined }).val, '1kg');
      if (discErr) {
        sendJson(res, 400, { error: discErr });
        return;
      }

      const optCheck = validateProductOptions(body.options);
      if (!optCheck.ok) {
        sendJson(res, 400, { error: optCheck.err });
        return;
      }

      const productType: ProductType =
        body.productType === 'box' || body.productType === 'packet' ? body.productType : 'normal';

      const created = await dbCreateProduct({
        name,
        productType,
        description: body.description,
        image,
        price250g: (p250 as { val: number | null | undefined }).val ?? null,
        originalPrice250g: (o250 as { val: number | null | undefined }).val ?? null,
        price500g: (p500 as { val: number | null | undefined }).val ?? null,
        originalPrice500g: (o500 as { val: number | null | undefined }).val ?? null,
        price1kg: (p1k as { val: number | null | undefined }).val ?? null,
        originalPrice1kg: (o1k as { val: number | null | undefined }).val ?? null,
        options: optCheck.options,
        isAvailable: body.isAvailable ?? true,
      });
      sendJson(res, 201, { product: created });
      return;
    }

    if (req.method === 'PATCH') {
      const body = await readJsonBody<ProductRequestBody>(req);
      const id = (body.id || '').trim();
      if (!id) {
        sendJson(res, 400, { error: 'Product id is required.' });
        return;
      }

      const p250 = parseOptionalPrice(body.price250g, '250g price');
      const o250 = parseOptionalPrice(body.originalPrice250g, '250g original price');
      const p500 = parseOptionalPrice(body.price500g, '500g price');
      const o500 = parseOptionalPrice(body.originalPrice500g, '500g original price');
      const p1k = parseOptionalPrice(
        body.price1kg !== undefined ? body.price1kg : body.pricePerKg,
        '1kg price'
      );
      const o1k = parseOptionalPrice(body.originalPrice1kg, '1kg original price');

      for (const chk of [p250, o250, p500, o500, p1k, o1k]) {
        if (!chk.ok) {
          sendJson(res, 400, { error: chk.err });
          return;
        }
      }

      const discErr =
        validateDiscountPair((p250 as { val: number | null | undefined }).val, (o250 as { val: number | null | undefined }).val, '250g') ||
        validateDiscountPair((p500 as { val: number | null | undefined }).val, (o500 as { val: number | null | undefined }).val, '500g') ||
        validateDiscountPair((p1k as { val: number | null | undefined }).val, (o1k as { val: number | null | undefined }).val, '1kg');
      if (discErr) {
        sendJson(res, 400, { error: discErr });
        return;
      }

      const optCheck = validateProductOptions(body.options);
      if (!optCheck.ok) {
        sendJson(res, 400, { error: optCheck.err });
        return;
      }

      const nextType: ProductType | undefined =
        body.productType === 'normal' || body.productType === 'box' || body.productType === 'packet'
          ? body.productType
          : undefined;

      const updated = await dbUpdateProduct({
        id,
        name: body.name,
        productType: nextType,
        description: body.description,
        image: body.image,
        price250g: (p250 as { val: number | null | undefined }).val,
        originalPrice250g: (o250 as { val: number | null | undefined }).val,
        price500g: (p500 as { val: number | null | undefined }).val,
        originalPrice500g: (o500 as { val: number | null | undefined }).val,
        price1kg: (p1k as { val: number | null | undefined }).val,
        originalPrice1kg: (o1k as { val: number | null | undefined }).val,
        options: optCheck.options,
        isPriceConfigured: body.isPriceConfigured,
        isAvailable: body.isAvailable,
      });

      if (!updated) {
        sendJson(res, 404, { error: 'Product not found.' });
        return;
      }

      sendJson(res, 200, { product: updated });
      return;
    }

    if (req.method === 'DELETE') {
      const id = getQueryParam(req, 'id');
      if (!id) {
        sendJson(res, 400, { error: 'Product id is required.' });
        return;
      }
      const result = await dbDeleteProduct(id);
      if (!result) {
        sendJson(res, 404, { error: 'Product not found.' });
        return;
      }
      sendJson(res, 200, result);
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    handleApiError(res, err);
  }
}
