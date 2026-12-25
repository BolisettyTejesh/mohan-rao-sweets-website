import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { dbCleanupExpiredCompletedOrders } from '../server/lib/db.js';
import { sendJson } from '../server/lib/http.js';

function verifyCronAuthorization(req: IncomingMessage): boolean {
  const expected = process.env.CRON_SECRET?.trim();
  if (!expected) return false;
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return false;
  const a = Buffer.from(token, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  if (!verifyCronAuthorization(req)) {
    sendJson(res, 401, { error: 'Unauthorized cleanup invocation.' });
    return;
  }

  try {
    const result = await dbCleanupExpiredCompletedOrders();
    console.info(
      `[cron-cleanup] ranAt=${result.ranAt} deletedCompletedOrders=${result.deletedCount}`
    );
    sendJson(res, 200, {
      ok: true,
      deletedCount: result.deletedCount,
      ranAt: result.ranAt,
    });
  } catch (err) {
    console.error('[cron-cleanup] execution failed:', err instanceof Error ? err.message : 'unknown');
    sendJson(res, 500, { error: 'Cleanup execution failed.' });
  }
}
