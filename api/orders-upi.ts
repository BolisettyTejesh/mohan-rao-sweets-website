import type { IncomingMessage, ServerResponse } from 'node:http';
import { dbSubmitUpiReference } from '../server/lib/db.js';
import { handleApiError, readJsonBody, sendJson } from '../server/lib/http.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const body = await readJsonBody<{
      orderId?: string;
      token?: string;
      upiReference?: string;
    }>(req);

    const orderId = (body.orderId || '').trim();
    const token = (body.token || '').trim();
    const upiReference = (body.upiReference || '').trim();

    if (!orderId || !token || upiReference.length < 4) {
      sendJson(res, 400, { error: 'Valid orderId, token, and UPI transaction reference are required.' });
      return;
    }

    const result = await dbSubmitUpiReference({ orderId, token, upiReference });
    if (!result.ok) {
      sendJson(res, 400, { error: result.error });
      return;
    }

    sendJson(res, 200, { order: result.order });
  } catch (err) {
    handleApiError(res, err);
  }
}
