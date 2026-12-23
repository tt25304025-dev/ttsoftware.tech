import { query, timestamp } from '../db/repository';
import type { Bindings } from '../types';
import { imageDimensions, supportedDimensions } from './image-format';
import { validPngData } from './png-data';

export const uploadMax = 8 * 1024 * 1024;

const images: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const video: Record<string, string> = { mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' };

function signature(bytes: Uint8Array, ext: string) {
  const text = new TextDecoder('ascii').decode(bytes);
  if (ext === 'webm') return [26, 69, 223, 163].every((byte, i) => bytes[i] === byte) && text.includes('webm');
  return text.substring(4, 8) === 'ftyp' && (text.substring(8, 12) === 'qt  ') === (ext === 'mov');
}

export async function upload(env: Bindings, file: unknown, imageOnly: boolean, alt: unknown, actor?: string) {
  if (!env.MEDIA) return { status: 503 as const, error: 'Media storage is unavailable.' };
  if (!(file instanceof File) || file.size < 12 || file.size > uploadMax) {
    return { status: 400 as const, error: 'Choose a supported file up to 8 MiB.' };
  }
  const ext = file.name.split('.').at(-1)?.toLowerCase() ?? '';
  const mime = Object.hasOwn(images, ext) ? images[ext] :
    !imageOnly && Object.hasOwn(video, ext) ? video[ext] : undefined;
  if (!mime || (file.type && file.type !== mime) || /[/\\\u0000-\u001f\u007f]/.test(file.name) || !file.name.includes('.')) {
    return { status: 400 as const, error: 'Use a supported filename and matching file format. New images must be JPEG, PNG or WebP.' };
  }
  const isImage = mime.startsWith('image/');
  const bytes = isImage ? new Uint8Array(await file.arrayBuffer()) : null;
  const dimensions = bytes ? imageDimensions(bytes, mime) : null;
  if (isImage ? !supportedDimensions(dimensions) : !signature(new Uint8Array(await file.slice(0, 512).arrayBuffer()), ext)) {
    return { status: 400 as const, error: 'The file is malformed, unsupported, or exceeds 8192 pixels per side or 24 megapixels.' };
  }
  if (mime === 'image/png' && bytes && dimensions && !await validPngData(bytes, dimensions.width, dimensions.height)) {
    return { status: 400 as const, error: 'The PNG pixel data could not be validated.' };
  }
  const key = 'uploads/cms/' + crypto.randomUUID() + '.' + (ext === 'jpeg' ? 'jpg' : ext);
  try {
    await env.MEDIA.put(key, file.stream(), { httpMetadata: { contentType: mime } });
  } catch {
    return { status: 503 as const, error: 'Could not store the file. Please try again.' };
  }
  try {
    const created = timestamp();
    const record = await query(env.DB, `INSERT INTO media_files
      (original_name, file_path, file_type, mime_type, file_size, alt_text, uploaded_at, width, height, updated_at, uploaded_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
    [file.name.slice(0, 300), key, mime.split('/')[0], mime, file.size,
      typeof alt === 'string' ? alt.slice(0, 300).trim() : '', created,
      dimensions?.width ?? null, dimensions?.height ?? null, created, actor ?? null]).first<number>('id');
    if (!record) throw new Error('No media ID returned');
    console.info(JSON.stringify({ event: 'media_uploaded', id: record }));
    return { status: 200 as const, url: key, id: record };
  } catch {
    try {
      const saved = await query(env.DB, 'SELECT id FROM media_files WHERE file_path = ?', [key]).first<number>('id');
      if (saved) return { status: 200 as const, url: key, id: saved };
      await env.MEDIA.delete(key);
    } catch {
      console.error(JSON.stringify({ event: 'media_upload_reconciliation_required', key }));
    }
    return { status: 503 as const, error: 'Could not confirm file metadata. Check the library before retrying.' };
  }
}
