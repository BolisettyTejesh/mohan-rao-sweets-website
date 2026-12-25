import type { IncomingMessage, ServerResponse } from 'node:http';
import { DbNotConfiguredError } from './db.js';

export function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export async function readJsonBody<T = Record<string, unknown>>(req: IncomingMessage): Promise<T> {
  const existing = (req as IncomingMessage & { body?: unknown }).body;
  if (existing && typeof existing === 'object') {
    return existing as T;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {} as T;
  return JSON.parse(raw) as T;
}

export function handleApiError(res: ServerResponse, err: unknown): void {
  if (err instanceof DbNotConfiguredError) {
    sendJson(res, 503, { error: err.message, code: 'DB_NOT_CONFIGURED' });
    return;
  }
  const message = err instanceof Error ? err.message : 'Unexpected server error';
  sendJson(res, 500, { error: message });
}

export function getQueryParam(req: IncomingMessage, key: string): string | undefined {
  const url = new URL(req.url || '/', 'http://localhost');
  const val = url.searchParams.get(key);
  return val === null ? undefined : val;
}
