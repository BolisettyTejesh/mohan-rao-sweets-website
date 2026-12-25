import type { OrderRecord } from '../types/phase2';
import { formatTime12h } from './pickup';
import { formatInr, formatWeight } from './quantity';

export const SHOP_WHATSAPP_NUMBER = '919866146972';

function formatTypeLabel(type: string | undefined): string {
  if (type === 'box') return 'Box';
  if (type === 'packet') return 'Packet';
  return 'Normal';
}

export function buildOrderWhatsAppMessage(order: OrderRecord): string {
  const isPriced = order.priceStatus === 'PRICED' && order.finalTotal !== null;

  const itemLines: string[] = [];
  order.items.forEach((item, idx) => {
    const typeLabel = formatTypeLabel(item.productType);
    const isPackage = item.productType === 'box' || item.productType === 'packet';
    const selectedOption = isPackage
      ? `${item.selectedOption || 'Standard'}${item.optionDescription ? ` (${item.optionDescription})` : ''}`
      : formatWeight(item.quantityGrams, 'en');
    const qtyText = isPackage ? `${item.quantity ?? 1}` : formatWeight(item.quantityGrams, 'en');
    const unitPriceText =
      item.isPriceConfigured && item.unitPricePerKg !== null
        ? formatInr(item.unitPricePerKg)
        : 'Price Pending';
    const itemTotalText =
      item.isPriceConfigured && item.lineTotal !== null
        ? formatInr(item.lineTotal)
        : 'Price Pending';

    itemLines.push(`${idx + 1}. ${item.productName}`);
    itemLines.push(`   Type: ${typeLabel}`);
    itemLines.push(`   Selected Option: ${selectedOption}`);
    itemLines.push(`   Quantity: ${qtyText}`);
    itemLines.push(`   Price: ${unitPriceText}`);
    itemLines.push(`   Item Total: ${itemTotalText}`);
  });

  const billLines: string[] = isPriced
    ? [
        `Subtotal: ${order.subtotal !== null ? formatInr(order.subtotal) : 'Price Pending'}`,
        `Discount: ${order.discountAmount && order.discountAmount > 0 ? formatInr(order.discountAmount) : '₹0'}`,
        order.gstAmount && order.gstAmount > 0 ? `GST: ${formatInr(order.gstAmount)}` : null,
        `Final Total: ${order.finalTotal !== null ? formatInr(order.finalTotal) : 'Price Pending'}`,
      ].filter((x): x is string => x !== null)
    : [
        'Price Status: TEST ORDER – PRICE NOT CONFIGURED',
        'Subtotal: Price Pending',
        'Discount: Price Pending',
        'Final Total: Price Pending',
      ];

  const lines = [
    '*MOHAN RAO SWEETS*',
    'మిఠాయి కొట్టు',
    'ప్రతి మిఠాయిలో ఆనందం',
    '',
    '*NEW PICKUP ORDER*',
    `Order ID: ${order.orderId}`,
    '',
    '*CUSTOMER DETAILS*',
    `Name: ${order.customerName}`,
    `Town/Village: ${order.townVillage}`,
    `Phone: ${order.primaryPhone}`,
    order.alternatePhone ? `Alternate Phone: ${order.alternatePhone}` : null,
    '',
    '*ORDER DETAILS*',
    ...itemLines,
    '',
    '*BILL SUMMARY*',
    ...billLines,
    '',
    '*PICKUP DETAILS*',
    `Pickup Date: ${order.requestedPickupDate}`,
    `Pickup Time: ${formatTime12h(order.requestedPickupTime)}`,
    'Pickup Location: Mohan Rao Sweets, Repalle, beside Akshaya Hotel.',
    order.orderNotes ? `Notes: ${order.orderNotes}` : null,
    '',
    '*IMPORTANT*',
    'This is a shop pickup order only. No home delivery is available.',
    'Please confirm this order and share payment instructions.',
    '',
    'Thank you for choosing Mohan Rao Sweets!',
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}

export function buildOrderWhatsAppUrl(order: OrderRecord): string {
  const message = buildOrderWhatsAppMessage(order);
  return `https://wa.me/${SHOP_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
