import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  checkLoginRateLimit,
  clearAdminSessionCookie,
  clearFailedLogins,
  createSessionToken,
  getClientIp,
  isAdminAuthenticated,
  isAdminConfigured,
  recordFailedLogin,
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
        error:
          'ADMIN_PASSWORD environment variable is not configured on the server. Set ADMIN_PASSWORD in Vercel Project Settings -> Environment Variables and redeploy.',
        code: 'ADMIN_NOT_CONFIGURED',
      });
      return;
    }

    const clientIp = getClientIp(req);
    const rate = checkLoginRateLimit(clientIp);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSeconds));
      const mins = Math.max(1, Math.ceil(rate.retryAfterSeconds / 60));
      sendJson(res, 429, {
        error: `Too many failed login attempts. Please try again in ${mins} minute(s).`,
        code: 'RATE_LIMITED',
      });
      return;
    }

    const body = await readJsonBody<{ password?: string }>(req);
    const password = (body.password || '').trim();
    if (!verifyAdminPassword(password)) {
      recordFailedLogin(clientIp);
      await new Promise((r) => setTimeout(r, 150));
      sendJson(res, 401, { error: 'Invalid owner password.' });
      return;
    }

    clearFailedLogins(clientIp);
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
