import type { IncomingMessage, ServerResponse } from 'node:http';
import { isAdminAuthenticated } from '../server/lib/auth.js';
import {
  dbAdminListOrders,
  dbAdminUpdateOrder,
  dbAdminUpdatePaymentSettings,
  dbAdminUpdatePickupSettings,
} from '../server/lib/db.js';
import { getQueryParam, handleApiError, readJsonBody, sendJson } from '../server/lib/http.js';
import type { OrderStatus, PaymentSettings, PaymentStatus, PickupSettings } from '../src/types/phase2';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!(await isAdminAuthenticated(req))) {
    sendJson(res, 401, { error: 'Unauthorized. Owner login required.' });
    return;
  }

  try {
    if (req.method === 'GET') {
      const search = getQueryParam(req, 'search');
      const status = (getQueryParam(req, 'status') || 'all') as OrderStatus | 'all';
      const data = await dbAdminListOrders({ search, status });
      sendJson(res, 200, data);
      return;
    }

    if (req.method === 'PATCH') {
      const body = await readJsonBody<{
        orderId?: string;
        orderStatus?: OrderStatus;
        paymentStatus?: PaymentStatus;
      }>(req);

      const orderId = (body.orderId || '').trim();
      if (!orderId) {
        sendJson(res, 400, { error: 'orderId is required.' });
        return;
      }

      const updated = await dbAdminUpdateOrder({
        orderId,
        orderStatus: body.orderStatus,
        paymentStatus: body.paymentStatus,
      });

      if (!updated) {
        sendJson(res, 404, { error: 'Order not found.' });
        return;
      }
      sendJson(res, 200, { order: updated });
      return;
    }

    if (req.method === 'PUT') {
      const body = await readJsonBody<{
        type?: 'pickup' | 'payment';
        pickupSettings?: PickupSettings;
        paymentSettings?: PaymentSettings;
      }>(req);

      if (body.type === 'pickup' && body.pickupSettings) {
        const saved = await dbAdminUpdatePickupSettings(body.pickupSettings);
        sendJson(res, 200, { pickupSettings: saved });
        return;
      }

      if (body.type === 'payment' && body.paymentSettings) {
        const saved = await dbAdminUpdatePaymentSettings(body.paymentSettings);
        sendJson(res, 200, { paymentSettings: saved });
        return;
      }

      sendJson(res, 400, { error: 'Invalid settings update payload.' });
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    handleApiError(res, err);
  }
}
