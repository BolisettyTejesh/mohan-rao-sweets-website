import type { IncomingMessage, ServerResponse } from 'node:http';
import { dbCountSlotOrders, dbCreateOrder, dbGetCatalog, dbGetOrderForCustomer } from '../server/lib/db.js';
import { getQueryParam, handleApiError, readJsonBody, sendJson } from '../server/lib/http.js';
import type { CreateOrderPayload, OrderItemRecord } from '../src/types/phase2.js';
import { isPickupSlotValid } from '../src/utils/pickup.js';
import { getDisplayProductName } from '../src/utils/productDisplay.js';
import { computeCartSummary, getCartEntryPricing, gramsToKg, MAX_GRAMS, MIN_GRAMS } from '../src/utils/quantity.js';

function cleanPhone(raw: string | undefined): string {
  return (raw || '').replace(/[^\d+]/g, '').trim();
}

function isValidIndianMobile(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    if (req.method === 'GET') {
      const orderId = getQueryParam(req, 'orderId');
      const token = getQueryParam(req, 'token');
      const phone = getQueryParam(req, 'phone');

      if (!orderId || (!token && !phone)) {
        sendJson(res, 400, { error: 'Provide orderId and either access token or primary mobile number.' });
        return;
      }

      const order = await dbGetOrderForCustomer({ orderId, token, phone });
      if (!order) {
        sendJson(res, 404, { error: 'Order not found or credentials do not match.' });
        return;
      }

      sendJson(res, 200, { order });
      return;
    }

    if (req.method === 'POST') {
      const body = await readJsonBody<CreateOrderPayload>(req);

      const idempotencyKey = (body.idempotencyKey || '').trim();
      if (!idempotencyKey || idempotencyKey.length < 8) {
        sendJson(res, 400, { error: 'Missing idempotencyKey.' });
        return;
      }

      const customerName = (body.customerName || '').trim();
      const townVillage = (body.townVillage || '').trim();
      const primaryPhone = cleanPhone(body.primaryPhone);
      const alternatePhone = cleanPhone(body.alternatePhone) || null;
      const requestedPickupDate = (body.requestedPickupDate || '').trim();
      const requestedPickupTime = (body.requestedPickupTime || '').trim();
      const orderNotes = (body.orderNotes || '').trim() || null;

      if (customerName.length < 2) {
        sendJson(res, 400, { error: 'Please enter your full name.' });
        return;
      }
      if (townVillage.length < 2) {
        sendJson(res, 400, { error: 'Please enter your town or village.' });
        return;
      }
      if (!isValidIndianMobile(primaryPhone)) {
        sendJson(res, 400, { error: 'Please enter a valid 10-digit primary mobile number.' });
        return;
      }
      if (alternatePhone && !isValidIndianMobile(alternatePhone)) {
        sendJson(res, 400, { error: 'Alternate mobile number must be a valid 10-digit number.' });
        return;
      }
      if (!body.pickupConfirmedByCustomer) {
        sendJson(res, 400, { error: 'Please confirm that this is a shop pickup order.' });
        return;
      }
      if (!Array.isArray(body.items) || body.items.length === 0) {
        sendJson(res, 400, { error: 'Your cart is empty.' });
        return;
      }

      const catalog = await dbGetCatalog();
      if (!isPickupSlotValid(requestedPickupDate, requestedPickupTime, catalog.pickupSettings)) {
        sendJson(res, 400, {
          error: 'Selected pickup date or time slot is unavailable. Please choose an available slot.',
        });
        return;
      }

      const maxPerSlot = catalog.pickupSettings.maxOrdersPerSlot ?? 20;
      if (maxPerSlot > 0) {
        const currentCount = await dbCountSlotOrders(requestedPickupDate, requestedPickupTime);
        if (currentCount >= maxPerSlot) {
          sendJson(res, 400, {
            error: 'Selected pickup time slot is full. Please choose another time slot.',
          });
          return;
        }
      }

      const productMap = new Map(catalog.products.map((p) => [p.id, p]));
      const validatedEntries: Array<{
        product: (typeof catalog.products)[number];
        quantityGrams: number;
        optionId?: string;
        quantity: number;
      }> = [];

      for (const item of body.items) {
        const product = productMap.get(item.productId);
        if (!product) {
          sendJson(res, 400, { error: `Unknown product: ${item.productId}` });
          return;
        }
        if (!product.isAvailable) {
          sendJson(res, 400, { error: `${product.name} is currently out of stock.` });
          return;
        }
        if (product.productType === 'box' || product.productType === 'packet') {
          const opt = (product.options || []).find((o) => o.id === item.optionId);
          if (!opt || !opt.isAvailable) {
            sendJson(res, 400, { error: `Selected option for ${product.name} is unavailable.` });
            return;
          }
          const qty = Math.round(Number(item.quantity ?? 1));
          if (!Number.isFinite(qty) || qty < 1 || qty > 100) {
            sendJson(res, 400, { error: `Invalid quantity for ${product.name}.` });
            return;
          }
          validatedEntries.push({
            product,
            quantityGrams: 1000,
            optionId: opt.id,
            quantity: qty,
          });
        } else {
          const grams = Math.round(Number(item.quantityGrams));
          if (!Number.isFinite(grams) || grams < MIN_GRAMS || grams > MAX_GRAMS) {
            sendJson(res, 400, { error: `Invalid quantity for ${product.name}.` });
            return;
          }
          validatedEntries.push({ product, quantityGrams: grams, quantity: 1 });
        }
      }

      // Server-side price calculation (never trusts client amounts)
      const summary = computeCartSummary(
        validatedEntries,
        catalog.paymentSettings.discountPercent,
        catalog.paymentSettings.gstPercent
      );

      const orderItems: OrderItemRecord[] = validatedEntries.map((entry) => {
        const pricing = getCartEntryPricing(entry.product, entry);
        return {
          productId: entry.product.id,
          productName: getDisplayProductName(entry.product.name, entry.product.productType),
          productType: entry.product.productType,
          selectedOption: pricing.optionLabel,
          optionDescription: pricing.optionDescription,
          quantity: entry.quantity,
          quantityGrams: entry.quantityGrams,
          quantityKg: gramsToKg(entry.quantityGrams),
          unitPricePerKg: pricing.unitSellingPrice,
          originalUnitPrice: pricing.unitOriginalPrice,
          discountAmount: pricing.lineDiscountTotal,
          isPriceConfigured: pricing.lineSellingTotal !== null,
          lineTotal: pricing.lineSellingTotal,
        };
      });

      const priceStatus = summary.allPricesConfigured
        ? 'PRICED'
        : 'TEST_ORDER_PRICE_NOT_CONFIGURED';

      const order = await dbCreateOrder({
        idempotencyKey,
        customerName,
        townVillage,
        primaryPhone,
        alternatePhone,
        requestedPickupDate,
        requestedPickupTime,
        orderNotes,
        pickupConfirmedByCustomer: true,
        priceStatus,
        orderStatus: 'awaiting_whatsapp_submission',
        paymentStatus: summary.allPricesConfigured ? 'unpaid' : 'not_payable_test_order',
        subtotal: summary.subtotal,
        discountAmount: summary.discountAmount,
        gstAmount: summary.gstAmount,
        finalTotal: summary.finalTotal,
        items: orderItems,
      });

      sendJson(res, 201, { order });
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    handleApiError(res, err);
  }
}
