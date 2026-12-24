import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = fs.existsSync(path.resolve(__dirname, 'package.json'))
  ? __dirname
  : path.resolve(__dirname, '..');

const ALLOWED_IMAGE_MIMES: Record<string, string> = {
  png: 'png',
  jpg: 'jpg',
  jpeg: 'jpg',
  webp: 'webp',
  gif: 'gif'
};

export interface MediaUploadOptions {
  dataOrUrl: string;
  folder: 'portrait' | 'projects';
  baseName?: string;
  maxBytes?: number;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export function isSafeMediaUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function writeFileSafely(baseDir: string, filename: string, buffer: Buffer) {
  fs.mkdirSync(baseDir, { recursive: true });
  const resolvedBase = path.resolve(baseDir);
  const targetPath = path.resolve(resolvedBase, filename);
  if (!targetPath.startsWith(resolvedBase + path.sep)) {
    throw new Error('Invalid file path');
  }
  fs.writeFileSync(targetPath, buffer);
}

async function uploadToCloudinary(
  dataUrl: string,
  folder: string
): Promise<string> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME!;
  const apiKey = process.env.CLOUDINARY_API_KEY!;
  const apiSecret = process.env.CLOUDINARY_API_SECRET!;

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const targetFolder = `muhammad-umar-qa/${folder}`;
  const signaturePayload = `folder=${targetFolder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(signaturePayload).digest('hex');

  const formData = new FormData();
  formData.append('file', dataUrl);
  formData.append('api_key', apiKey);
  formData.append('timestamp', timestamp);
  formData.append('folder', targetFolder);
  formData.append('signature', signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    {
      method: 'POST',
      body: formData
    }
  );

  const payload: any = await response.json().catch(() => null);
  if (!response.ok || !payload?.secure_url) {
    throw new Error(payload?.error?.message || 'Cloudinary upload failed');
  }
  return payload.secure_url;
}

export async function processImageUpload(options: MediaUploadOptions): Promise<string> {
  const { dataOrUrl, folder, baseName = folder, maxBytes = 8 * 1024 * 1024 } = options;
  const trimmed = dataOrUrl.trim();

  if (!trimmed) {
    return '';
  }

  // Handle direct URL / relative asset path
  if (!trimmed.startsWith('data:')) {
    if (!isSafeMediaUrl(trimmed)) {
      throw new Error('Invalid image URL. Use an https:// URL or a /assets/ path.');
    }
    return trimmed;
  }

  // Validate base64 data URI strictly (SVG blocked to prevent script execution)
  const matches = trimmed.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!matches) {
    throw new Error('Unsupported image format. Please upload a PNG, JPG, WEBP, or GIF image.');
  }

  const rawSubtype = matches[1].toLowerCase();
  const extension = ALLOWED_IMAGE_MIMES[rawSubtype];
  if (!extension) {
    throw new Error('Unsupported image type. Allowed formats: PNG, JPG, WEBP, GIF.');
  }

  const buffer = Buffer.from(matches[2], 'base64');
  if (buffer.length === 0) {
    throw new Error('Uploaded image file is empty.');
  }
  if (buffer.length > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`Image exceeds the maximum allowed size of ${limitMb}MB.`);
  }

  // Use Cloudinary when configured in production
  if (isCloudinaryConfigured()) {
    return uploadToCloudinary(trimmed, folder);
  }

  // Safe local disk fallback confined strictly to public/assets (and dist/assets if present)
  const safeBase = baseName
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .toLowerCase()
    .slice(0, 32) || 'image';
  const filename = `${safeBase}-${Date.now()}.${extension}`;

  const rootDir = ROOT_DIR;
  const relativeSubdir = folder === 'projects' ? path.join('assets', 'projects') : 'assets';
  const publicDir = path.resolve(rootDir, 'public', relativeSubdir);
  const distDir = path.resolve(rootDir, 'dist', relativeSubdir);

  writeFileSafely(publicDir, filename, buffer);

  if (fs.existsSync(path.resolve(rootDir, 'dist'))) {
    try {
      writeFileSafely(distDir, filename, buffer);
    } catch {
      // Non-fatal mirror write
    }
  }

  return folder === 'projects'
    ? `/assets/projects/${filename}`
    : `/assets/${filename}`;
}
