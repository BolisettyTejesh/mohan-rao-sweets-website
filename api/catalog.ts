import type { IncomingMessage, ServerResponse } from 'node:http';
import { dbGetCatalog } from '../server/lib/db.js';
import { handleApiError, sendJson } from '../server/lib/http.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  try {
    const data = await dbGetCatalog();
    sendJson(res, 200, {
      products: data.products,
      pickupSettings: data.pickupSettings,
      paymentSettings: data.paymentSettings,
      storageMode: data.storageMode,
    });
  } catch (err) {
    handleApiError(res, err);
  }
}
