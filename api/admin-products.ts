import type { IncomingMessage, ServerResponse } from 'node:http';
import { isAdminAuthenticated } from '../server/lib/auth.js';
import { dbUpdateProduct } from '../server/lib/db.js';
import { handleApiError, readJsonBody, sendJson } from '../server/lib/http.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!isAdminAuthenticated(req)) {
    sendJson(res, 401, { error: 'Unauthorized. Owner login required.' });
    return;
  }

  if (req.method !== 'PATCH') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const body = await readJsonBody<{
      id?: string;
      name?: string;
      image?: string | null;
      pricePerKg?: number | null;
      isPriceConfigured?: boolean;
      isAvailable?: boolean;
    }>(req);

    const id = (body.id || '').trim();
    if (!id) {
      sendJson(res, 400, { error: 'Product id is required.' });
      return;
    }

    let nextPrice: number | null | undefined = body.pricePerKg;
    if (nextPrice !== undefined && nextPrice !== null) {
      const parsed = Number(nextPrice);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100000) {
        sendJson(res, 400, { error: 'Price per kg must be a valid positive number.' });
        return;
      }
      nextPrice = parsed === 0 ? null : Math.round(parsed * 100) / 100;
    }

    const updated = await dbUpdateProduct({
      id,
      name: body.name,
      image: body.image,
      pricePerKg: nextPrice,
      isPriceConfigured: body.isPriceConfigured,
      isAvailable: body.isAvailable,
    });

    if (!updated) {
      sendJson(res, 404, { error: 'Product not found.' });
      return;
    }

    sendJson(res, 200, { product: updated });
  } catch (err) {
    handleApiError(res, err);
  }
}
