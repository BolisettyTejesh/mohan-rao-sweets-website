import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  dbCreateAdminSession,
  dbGetAdminAuthState,
  dbIsAdminSessionValid,
  dbRevokeAdminSession,
  dbSetAdminPasswordHash,
} from './db.js';

const COOKIE_NAME = 'mrs_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 2; // 2 hours short-lived server-enforced session
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_FAILURES = 5;

interface RateLimitEntry {
  failures: number;
  resetAt: number;
}

const loginFailuresByIp = new Map<string, RateLimitEntry>();

function getSecret(): string | null {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  if (explicit) return explicit;
  const seed =
    process.env.ADMIN_PASSWORD?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.CRON_SECRET?.trim();
  if (!seed) return null;
  return crypto.createHash('sha256').update(`mrs-session:${seed}`).digest('hex');
}

export function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPasswordScrypt(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : fwd;
  if (raw && raw.trim()) {
    return raw.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = loginFailuresByIp.get(ip);
  if (!entry) return { allowed: true, retryAfterSeconds: 0 };
  if (now >= entry.resetAt) {
    loginFailuresByIp.delete(ip);
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (entry.failures >= RATE_LIMIT_MAX_FAILURES) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginFailuresByIp.get(ip);
  if (!entry || now >= entry.resetAt) {
    loginFailuresByIp.set(ip, { failures: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    entry.failures += 1;
  }
}

export function clearFailedLogins(ip: string): void {
  loginFailuresByIp.delete(ip);
}

export async function isAdminConfigured(): Promise<boolean> {
  const state = await dbGetAdminAuthState();
  if (state.passwordHash) return true;
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

export async function verifyAdminPassword(candidate: string): Promise<boolean> {
  if (!candidate) return false;
  const state = await dbGetAdminAuthState();
  // Single source of truth: once DB hash exists, never fall back to env var
  if (state.passwordHash) {
    return verifyPasswordScrypt(candidate, state.passwordHash);
  }
  const expected = process.env.ADMIN_PASSWORD?.trim();
  if (!expected) return false;
  const a = Buffer.from(candidate, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function computeTabToken(secret: string, jti: string): string {
  return crypto.createHmac('sha256', secret).update(`tab:${jti}`).digest('base64url');
}

export async function issueTabBoundSession(): Promise<{
  cookieToken: string;
  tabToken: string;
} | null> {
  const secret = getSecret();
  if (!secret) return null;

  const state = await dbGetAdminAuthState();
  const jti = crypto.randomBytes(16).toString('hex');
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const expiresAtIso = new Date(exp * 1000).toISOString();

  await dbCreateAdminSession({
    jti,
    tokenVersion: state.tokenVersion,
    expiresAt: expiresAtIso,
  });

  const payload = Buffer.from(
    JSON.stringify({ role: 'owner', jti, ver: state.tokenVersion, exp })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');

  return {
    cookieToken: `${payload}.${sig}`,
    tabToken: computeTabToken(secret, jti),
  };
}

export function parseCookies(req: IncomingMessage): Record<string, string> {
  const raw = req.headers.cookie || '';
  const out: Record<string, string> = {};
  for (const pair of raw.split(';')) {
    const idx = pair.indexOf('=');
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim();
    const val = decodeURIComponent(pair.slice(idx + 1).trim());
    out[key] = val;
  }
  return out;
}

function parseSessionPayload(
  token: string | undefined | null
): { jti: string; ver: number; exp: number } | null {
  if (!token) return null;
  const secret = getSecret();
  if (!secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      jti?: string;
      ver?: number;
      exp?: number;
    };
    if (
      parsed.role !== 'owner' ||
      !parsed.jti ||
      typeof parsed.ver !== 'number' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { jti: parsed.jti, ver: parsed.ver, exp: parsed.exp };
  } catch {
    return null;
  }
}

export async function isAdminAuthenticated(req: IncomingMessage): Promise<boolean> {
  const secret = getSecret();
  if (!secret) return false;

  const cookies = parseCookies(req);
  const parsed = parseSessionPayload(cookies[COOKIE_NAME]);
  if (!parsed) return false;

  // Enforce per-tab token binding
  const rawTabHeader = req.headers['x-admin-tab-token'];
  const tabHeader = (Array.isArray(rawTabHeader) ? rawTabHeader[0] : rawTabHeader || '').trim();
  if (!tabHeader) return false;
  const expectedTab = computeTabToken(secret, parsed.jti);
  const a = Buffer.from(tabHeader, 'utf8');
  const b = Buffer.from(expectedTab, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  // Enforce server-side session & token_version (revoked on logout or password change)
  return dbIsAdminSessionValid(parsed.jti, parsed.ver);
}

export async function revokeCurrentAdminSession(req: IncomingMessage): Promise<void> {
  const cookies = parseCookies(req);
  const parsed = parseSessionPayload(cookies[COOKIE_NAME]);
  if (parsed) {
    await dbRevokeAdminSession(parsed.jti);
  }
}

export async function changeAdminPassword(params: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (!(await verifyAdminPassword(params.currentPassword))) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  if (params.newPassword.length < 12) {
    return { ok: false, error: 'New password must be at least 12 characters long.' };
  }
  if (params.newPassword !== params.confirmPassword) {
    return { ok: false, error: 'New password and confirmation do not match.' };
  }
  if (params.newPassword === params.currentPassword) {
    return { ok: false, error: 'New password must be different from your current password.' };
  }

  const hash = hashPasswordScrypt(params.newPassword);
  await dbSetAdminPasswordHash(hash);
  return { ok: true };
}

export function setAdminSessionCookie(res: ServerResponse, token: string): void {
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
  // Session cookie (no Max-Age): expires on browser exit + 2h server TTL + tab-bound header
  const attrs = [`${COOKIE_NAME}=${encodeURIComponent(token)}`, 'HttpOnly', 'SameSite=Lax', 'Path=/'];
  if (isProd) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function clearAdminSessionCookie(res: ServerResponse): void {
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
  const attrs = [`${COOKIE_NAME}=`, 'HttpOnly', 'SameSite=Lax', 'Path=/', 'Max-Age=0'];
  if (isProd) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}
