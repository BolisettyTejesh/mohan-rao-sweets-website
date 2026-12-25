/**
 * Client-side image validation and resizing before uploading to persistent storage.
 * Resizes large smartphone photos to max 1000x750 JPEG so uploads are fast and crisp.
 */
export async function prepareProductImageUpload(file: File): Promise<{
  filename: string;
  contentType: string;
  base64Data: string;
}> {
  const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
  if (!allowed.has(file.type)) {
    throw new Error('Please choose a JPG, PNG, or WebP image.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Image file is too large (max 12 MB).');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image file.'));
    el.src = dataUrl;
  });

  const maxW = 1000;
  const maxH = 750;
  let targetW = img.width;
  let targetH = img.height;
  const ratio = Math.min(maxW / targetW, maxH / targetH, 1);
  targetW = Math.round(targetW * ratio);
  targetH = Math.round(targetH * ratio);

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to process image.');
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const outType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
  const outUrl = canvas.toDataURL(outType, 0.86);
  const base64Data = outUrl.split(',')[1] || '';
  return {
    filename: file.name,
    contentType: outType,
    base64Data,
  };
}
