const FREEIMAGE_KEY = '6d207e02198a847aa98d0a2a901485a5';

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Could not read file contents.'));
        return;
      }
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read selected image.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode selected image.'));
    img.src = src;
  });
}

async function compressFileToJpegDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const origW = img.naturalWidth || img.width;
    const origH = img.naturalHeight || img.height;

    const attempts = [
      { maxDim: 1280, quality: 0.75 },
      { maxDim: 960, quality: 0.62 },
      { maxDim: 720, quality: 0.5 },
    ];

    let lastUrl: string | null = null;
    const encoder = new TextEncoder();

    for (const attempt of attempts) {
      const scale = Math.min(1, attempt.maxDim / Math.max(origW, origH, 1));
      const targetW = Math.max(1, Math.round(origW * scale));
      const targetH = Math.max(1, Math.round(origH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const dataUrl = canvas.toDataURL('image/jpeg', attempt.quality);
      lastUrl = dataUrl;
      if (encoder.encode(dataUrl).length <= 750 * 1024) {
        return dataUrl;
      }
    }

    if (lastUrl && encoder.encode(lastUrl).length <= 900 * 1024) {
      return lastUrl;
    }
    throw new Error('Screenshot is too large for static fallback storage.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function uploadViaProxy(
  base64: string,
  fileName: string,
  mimeType: string
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ base64, fileName, mimeType }),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`Upload proxy returned status ${res.status}`);
    }
    const data = (await res.json()) as { url?: string };
    if (data?.url) return data.url;
    throw new Error('Upload proxy returned no URL');
  } finally {
    clearTimeout(timeout);
  }
}

async function uploadToFreeImageHost(file: File): Promise<string> {
  const form = new FormData();
  form.append('key', FREEIMAGE_KEY);
  form.append('action', 'upload');
  form.append('format', 'json');
  form.append('source', file, file.name || 'proof.jpg');

  const res = await fetch('https://freeimage.host/api/1/upload', {
    method: 'POST',
    body: form,
  });
  if (!res.ok) throw new Error(`Freeimage.host status ${res.status}`);
  const data = (await res.json()) as { image?: { url?: string } };
  if (data?.image?.url) return data.image.url;
  throw new Error('Freeimage.host did not return URL');
}

async function uploadToCatbox(file: File): Promise<string> {
  const form = new FormData();
  form.append('reqtype', 'fileupload');
  form.append('fileToUpload', file, file.name || 'proof.jpg');

  const res = await fetch('https://catbox.moe/user/api.php', {
    method: 'POST',
    body: form,
  });
  if (!res.ok) throw new Error(`Catbox status ${res.status}`);
  const text = (await res.text()).trim();
  if (text.startsWith('http://') || text.startsWith('https://')) {
    return text;
  }
  throw new Error('Unexpected Catbox response');
}

/**
 * Mirrors Flutter ImageUploadService:
 * 1. Same-origin Next.js proxy `/api/upload` (Freeimage.host -> Catbox.moe)
 * 2. Direct Freeimage.host upload
 * 3. Direct Catbox.moe upload
 * 4. Compressed JPEG data URL fallback (safe under Firestore 1 MB limit)
 */
export async function uploadProofImage(file: File): Promise<string> {
  const fileName = file.name || `screenshot_${Date.now()}.jpg`;
  const mimeType = file.type && file.type.startsWith('image/') ? file.type : 'image/jpeg';

  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Please choose an image smaller than 8 MB.');
  }

  try {
    const base64 = await fileToBase64(file);
    const url = await uploadViaProxy(base64, fileName, mimeType);
    if (url) return url;
  } catch {
    // Fall through
  }

  try {
    const url = await uploadToFreeImageHost(file);
    if (url) return url;
  } catch {
    // Fall through
  }

  try {
    const url = await uploadToCatbox(file);
    if (url) return url;
  } catch {
    // Fall through
  }

  return compressFileToJpegDataUrl(file);
}
