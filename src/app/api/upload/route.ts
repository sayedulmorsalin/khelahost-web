import { NextRequest, NextResponse } from 'next/server';

const FREEIMAGE_KEY =
  process.env.FREEIMAGE_API_KEY || '6d207e02198a847aa98d0a2a901485a5';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

async function uploadToFreeImageHost(
  bytes: Uint8Array,
  fileName: string,
  mimeType: string
): Promise<string> {
  const form = new FormData();
  form.append('key', FREEIMAGE_KEY);
  form.append('action', 'upload');
  form.append('format', 'json');
  form.append(
    'source',
    new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], {
      type: mimeType,
    }),
    fileName
  );

  const response = await fetch('https://freeimage.host/api/1/upload', {
    method: 'POST',
    body: form,
  });
  if (!response.ok) {
    throw new Error(`Freeimage.host status ${response.status}`);
  }
  const data = (await response.json()) as {
    image?: { url?: string };
    error?: { message?: string };
  };
  if (data?.image?.url) return data.image.url;
  throw new Error(data?.error?.message || 'Freeimage.host did not return a URL');
}

async function uploadToCatbox(
  bytes: Uint8Array,
  fileName: string,
  mimeType: string
): Promise<string> {
  const form = new FormData();
  form.append('reqtype', 'fileupload');
  form.append(
    'fileToUpload',
    new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], {
      type: mimeType,
    }),
    fileName
  );

  const response = await fetch('https://catbox.moe/user/api.php', {
    method: 'POST',
    body: form,
  });
  if (!response.ok) {
    throw new Error(`Catbox status ${response.status}`);
  }
  const text = (await response.text()).trim();
  if (text.startsWith('http://') || text.startsWith('https://')) {
    return text;
  }
  throw new Error(`Catbox unexpected response: ${text}`);
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      base64?: string;
      fileName?: string;
      mimeType?: string;
    };

    const base64 = typeof body?.base64 === 'string' ? body.base64 : '';
    const fileName =
      typeof body?.fileName === 'string' && body.fileName
        ? body.fileName
        : 'screenshot.jpg';
    const mimeType =
      typeof body?.mimeType === 'string' && body.mimeType.startsWith('image/')
        ? body.mimeType
        : 'image/jpeg';

    if (!base64) {
      return NextResponse.json(
        { error: 'Missing image base64 payload' },
        { status: 400, headers: corsHeaders }
      );
    }

    const buffer = Buffer.from(base64, 'base64');
    if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Image size must be under 8 MB' },
        { status: 400, headers: corsHeaders }
      );
    }

    const bytes = new Uint8Array(buffer);

    try {
      const url = await uploadToFreeImageHost(bytes, fileName, mimeType);
      return NextResponse.json(
        { url, provider: 'freeimage.host' },
        { status: 200, headers: corsHeaders }
      );
    } catch {
      const url = await uploadToCatbox(bytes, fileName, mimeType);
      return NextResponse.json(
        { url, provider: 'catbox.moe' },
        { status: 200, headers: corsHeaders }
      );
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Image upload failed' },
      { status: 500, headers: corsHeaders }
    );
  }
}
