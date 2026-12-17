import { query, timestamp } from '../db/repository';
import type { Bindings } from '../types';

export const uploadMax = 8 * 1024 * 1024;

function detect(bytes: Uint8Array) {
  const text = new TextDecoder('ascii').decode(bytes);
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, i) => bytes[i] === byte)) return ['png', 'image/png'];
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return ['jpg', 'image/jpeg'];
  if (text.startsWith('GIF87a') || text.startsWith('GIF89a')) return ['gif', 'image/gif'];
  if (text.startsWith('RIFF') && text.substring(8, 12) === 'WEBP') return ['webp', 'image/webp'];
  if (text.substring(4, 8) === 'ftyp') return text.substring(8, 12) === 'qt  ' ? ['mov', 'video/quicktime'] : ['mp4', 'video/mp4'];
  if ([26, 69, 223, 163].every((byte, i) => bytes[i] === byte) && text.includes('webm')) return ['webm', 'video/webm'];
  return [];
}

export async function upload(env: Bindings, file: unknown, imageOnly: boolean, alt: unknown) {
  if (!env.MEDIA) return { status: 503 as const, error: 'Media storage is unavailable.' };
  if (!(file instanceof File) || file.size < 12 || file.size > uploadMax) {
    return { status: 400 as const, error: 'Choose a supported media file up to 8 MiB.' };
  }
  const [extension, mime] = detect(new Uint8Array(await file.slice(0, 512).arrayBuffer()));
  if (!mime || (imageOnly && !mime.startsWith('image/')) || (file.type && file.type !== mime)) {
    return { status: 400 as const, error: 'The uploaded file type is invalid.' };
  }
  const key = 'uploads/cms/' + crypto.randomUUID() + '.' + extension;
  const url = key;
  await env.MEDIA.put(key, file.stream(), { httpMetadata: { contentType: mime } });
  try {
    await query(env.DB, `INSERT INTO media_files (original_name, file_path, file_type, mime_type, file_size, alt_text, uploaded_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`, [file.name.slice(0, 300), url, mime.split('/')[0], mime, file.size,
      typeof alt === 'string' ? alt.slice(0, 300).trim() : '', timestamp()]).run();
  } catch (error) {
    await env.MEDIA.delete(key).catch(() => undefined);
    throw error;
  }
  return { status: 200 as const, url };
}
