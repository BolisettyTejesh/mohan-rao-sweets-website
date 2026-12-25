import type { OrderRecord } from '../types/phase2';
import { formatTime12h } from './pickup';
import { formatInr, formatWeight } from './quantity';

export const SHOP_WHATSAPP_NUMBER = '919866146972';

export function buildOrderWhatsAppMessage(order: OrderRecord): string {
  const isPriced = order.priceStatus === 'PRICED' && order.finalTotal !== null;

  const itemLines = order.items.map((item, idx) => {
    const qtyText = formatWeight(item.quantityGrams, 'en');
    const amountText =
      item.isPriceConfigured && item.lineTotal !== null
        ? formatInr(item.lineTotal)
        : 'Price Pending';
    return `${idx + 1}. ${item.productName} – ${qtyText} – ${amountText}`;
  });

  const lines = [
    'Hello Mohan Rao Sweets,',
    '',
    'I would like to place an order.',
    '',
    `Order ID: ${order.orderId}`,
    '',
    'Customer Details:',
    `Name: ${order.customerName}`,
    `Phone: ${order.primaryPhone}`,
    order.alternatePhone ? `Alternate Phone: ${order.alternatePhone}` : null,
    `Town/Village: ${order.townVillage}`,
    '',
    'Order Details:',
    ...itemLines,
    '',
    'Requested Pickup:',
    `Date: ${order.requestedPickupDate}`,
    `Time: ${formatTime12h(order.requestedPickupTime)}`,
    order.orderNotes ? `Notes: ${order.orderNotes}` : null,
    '',
    isPriced && order.finalTotal !== null
      ? `Total Amount: ${formatInr(order.finalTotal)}`
      : 'Price Status: TEST ORDER – PRICE NOT CONFIGURED',
    '',
    'Collection Location:',
    'Mohan Rao Sweets, Repalle, beside Akshaya Hotel.',
    '(Shop Pickup Only – No Home Delivery)',
    '',
    'Please confirm my order and share the payment instructions.',
    '',
    'Thank you.',
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}

export function buildOrderWhatsAppUrl(order: OrderRecord): string {
  const message = buildOrderWhatsAppMessage(order);
  return `https://wa.me/${SHOP_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
