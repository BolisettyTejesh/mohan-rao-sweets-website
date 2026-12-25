import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  changeAdminPassword,
  checkLoginRateLimit,
  clearAdminSessionCookie,
  clearFailedLogins,
  getClientIp,
  isAdminAuthenticated,
  isAdminConfigured,
  issueTabBoundSession,
  recordFailedLogin,
  revokeCurrentAdminSession,
  setAdminSessionCookie,
  verifyAdminPassword,
} from '../server/lib/auth.js';
import { handleApiError, readJsonBody, sendJson } from '../server/lib/http.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    if (req.method === 'GET') {
      const configured = await isAdminConfigured();
      const authenticated = configured ? await isAdminAuthenticated(req) : false;
      sendJson(res, 200, { authenticated, configured });
      return;
    }

    if (req.method === 'POST') {
      if (!(await isAdminConfigured())) {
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
      if (!(await verifyAdminPassword(password))) {
        recordFailedLogin(clientIp);
        await new Promise((r) => setTimeout(r, 150));
        sendJson(res, 401, { error: 'Invalid owner password.' });
        return;
      }

      clearFailedLogins(clientIp);
      const session = await issueTabBoundSession();
      if (!session) {
        sendJson(res, 500, { error: 'Unable to issue session token.' });
        return;
      }
      setAdminSessionCookie(res, session.cookieToken);
      sendJson(res, 200, { authenticated: true, tabToken: session.tabToken });
      return;
    }

    if (req.method === 'PUT') {
      if (!(await isAdminAuthenticated(req))) {
        sendJson(res, 401, { error: 'Unauthorized. Owner login required.' });
        return;
      }
      const body = await readJsonBody<{
        currentPassword?: string;
        newPassword?: string;
        confirmPassword?: string;
      }>(req);

      const result = await changeAdminPassword({
        currentPassword: (body.currentPassword || '').trim(),
        newPassword: (body.newPassword || '').trim(),
        confirmPassword: (body.confirmPassword || '').trim(),
      });

      if (!result.ok) {
        sendJson(res, 400, { error: result.error || 'Unable to change password.' });
        return;
      }

      clearAdminSessionCookie(res);
      sendJson(res, 200, { ok: true, reloginRequired: true });
      return;
    }

    if (req.method === 'DELETE') {
      await revokeCurrentAdminSession(req);
      clearAdminSessionCookie(res);
      sendJson(res, 200, { authenticated: false });
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    handleApiError(res, err);
  }
}
