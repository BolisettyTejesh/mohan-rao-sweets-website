import type { OrderRecord } from '../types/phase2';
import { formatInr, formatWeight } from './quantity';

export const SHOP_WHATSAPP_NUMBER = '919866146972';

export function buildOrderWhatsAppMessage(order: OrderRecord): string {
  const isPriced = order.priceStatus === 'PRICED' && order.finalTotal !== null;

  const itemBlocks: string[] = [];
  order.items.forEach((item, idx) => {
    const isPackage = item.productType === 'box' || item.productType === 'packet';
    const optionLabel = isPackage
      ? item.selectedOption || 'Standard'
      : formatWeight(item.quantityGrams, 'en');
    const qtyLabel = isPackage ? String(item.quantity ?? 1) : formatWeight(item.quantityGrams, 'en');
    const priceText =
      item.isPriceConfigured && item.unitPricePerKg !== null
        ? formatInr(item.unitPricePerKg)
        : 'Price Pending';
    const totalText =
      item.isPriceConfigured && item.lineTotal !== null
        ? formatInr(item.lineTotal)
        : 'Price Pending';

    itemBlocks.push(`${idx + 1}. ${item.productName} – ${optionLabel}`);
    itemBlocks.push(`   Price: ${priceText}`);
    itemBlocks.push(`   Quantity: ${qtyLabel}`);
    itemBlocks.push(`   Total: ${totalText}`);
    if (idx < order.items.length - 1) {
      itemBlocks.push('');
    }
  });

  const totalLine =
    isPriced && order.finalTotal !== null
      ? `*TOTAL AMOUNT: ${formatInr(order.finalTotal)}*`
      : '*TOTAL AMOUNT: Price Pending*';

  return [
    '*MOHAN RAO SWEETS*',
    '',
    '*CUSTOMER DETAILS*',
    `Name: ${order.customerName}`,
    `Phone: ${order.primaryPhone}`,
    `Location: ${order.townVillage}`,
    '',
    '*ORDER DETAILS*',
    ...itemBlocks,
    '',
    totalLine,
  ].join('\n');
}

export function buildOrderWhatsAppUrl(order: OrderRecord): string {
  const message = buildOrderWhatsAppMessage(order);
  return `https://wa.me/${SHOP_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
