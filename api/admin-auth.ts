import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  clearAdminSessionCookie,
  createSessionToken,
  isAdminAuthenticated,
  isAdminConfigured,
  setAdminSessionCookie,
  verifyAdminPassword,
} from '../server/lib/auth.js';
import { readJsonBody, sendJson } from '../server/lib/http.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method === 'GET') {
    sendJson(res, 200, {
      authenticated: isAdminAuthenticated(req),
      configured: isAdminConfigured(),
    });
    return;
  }

  if (req.method === 'POST') {
    if (!isAdminConfigured()) {
      sendJson(res, 503, {
        error: 'Admin password is not configured. Set ADMIN_PASSWORD in environment variables.',
        code: 'ADMIN_NOT_CONFIGURED',
      });
      return;
    }

    const body = await readJsonBody<{ password?: string }>(req);
    const password = (body.password || '').trim();
    if (!verifyAdminPassword(password)) {
      sendJson(res, 401, { error: 'Invalid owner password.' });
      return;
    }

    const token = createSessionToken();
    if (!token) {
      sendJson(res, 500, { error: 'Unable to issue session token.' });
      return;
    }
    setAdminSessionCookie(res, token);
    sendJson(res, 200, { authenticated: true });
    return;
  }

  if (req.method === 'DELETE') {
    clearAdminSessionCookie(res);
    sendJson(res, 200, { authenticated: false });
    return;
  }

  sendJson(res, 405, { error: 'Method not allowed' });
}
