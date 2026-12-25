import type { IncomingMessage, ServerResponse } from 'node:http';
import { isAdminAuthenticated } from '../server/lib/auth.js';
import { dbUploadProductImage } from '../server/lib/db.js';
import { handleApiError, readJsonBody, sendJson } from '../server/lib/http.js';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BASE64_BYTES = 4 * 1024 * 1024; // 4 MB

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!(await isAdminAuthenticated(req))) {
    sendJson(res, 401, { error: 'Unauthorized. Owner login required.' });
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const body = await readJsonBody<{
      filename?: string;
      contentType?: string;
      base64Data?: string;
    }>(req);

    const filename = (body.filename || 'product.jpg').trim();
    const contentType = (body.contentType || '').trim().toLowerCase();
    const rawBase64 = (body.base64Data || '').replace(/^data:[^;]+;base64,/, '').trim();

    if (!ALLOWED_TYPES.has(contentType)) {
      sendJson(res, 400, { error: 'Only JPG, PNG, or WebP images are allowed.' });
      return;
    }
    if (!rawBase64) {
      sendJson(res, 400, { error: 'Image data is required.' });
      return;
    }
    const approxBytes = Math.ceil((rawBase64.length * 3) / 4);
    if (approxBytes > MAX_BASE64_BYTES) {
      sendJson(res, 400, { error: 'Image size must be 4 MB or smaller.' });
      return;
    }

    const url = await dbUploadProductImage({
      filename,
      contentType,
      base64Data: rawBase64,
    });
    sendJson(res, 200, { url });
  } catch (err) {
    handleApiError(res, err);
  }
}
