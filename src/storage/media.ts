import { Hono } from 'hono';
import type { AppEnv } from '../types';
import { query } from '../db/repository';

export const media = new Hono<AppEnv>();
const staticVideos = [
  ['/new.mp4', 'video/mp4'], ['/new.mov', 'video/quicktime'],
  ['/sl-last.webm', 'video/webm'], ['/last-samu-alpha.webm', 'video/webm'],
] as const;
const mediaTypes = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime']);

function byteRange(header: string, size: number) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2]) || !size) return null;
  const first = match[1] ? Number(match[1]) : Math.max(size - Number(match[2]), 0);
  const last = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (!Number.isSafeInteger(first) || !Number.isSafeInteger(last) || first >= size || last < first) return null;
  return { offset: first, length: last - first + 1 };
}

export async function deliver(bucket: R2Bucket, request: Request, key: string, mime: string, cache: string, known?: R2Object) {
  const metadata = known ?? await bucket.head(key);
  if (!metadata) return null;
  const headers = new Headers({
    'Content-Type': mime, 'Cache-Control': cache, 'Accept-Ranges': 'bytes', 'ETag': metadata.httpEtag,
    'Last-Modified': metadata.uploaded.toUTCString(), 'X-Content-Type-Options': 'nosniff',
  });
  const tags = request.headers.get('If-None-Match');
  const since = request.headers.get('If-Modified-Since');
  const modified = Math.floor(metadata.uploaded.getTime() / 1000) * 1000;
  if (tags ? tags.split(',').some(tag => ['*', metadata.httpEtag].includes(tag.trim().replace(/^W\//, ''))) :
    since && Date.parse(since) >= modified) return new Response(null, { status: 304, headers });

  const rangeHeader = request.headers.get('Range');
  const ifRange = request.headers.get('If-Range');
  const partial = rangeHeader && (!ifRange || ifRange === metadata.httpEtag || Date.parse(ifRange) === modified);
  const range = partial ? byteRange(rangeHeader, metadata.size) : undefined;
  if (range === null) {
    headers.set('Content-Range', `bytes */${metadata.size}`);
    return new Response(null, { status: 416, headers });
  }
  if (range) headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${metadata.size}`);
  headers.set('Content-Length', String(range?.length ?? metadata.size));
  const status = range ? 206 : 200;
  if (request.method === 'HEAD') return new Response(null, { status, headers });
  const object = await bucket.get(key, { range, onlyIf: { etagMatches: metadata.etag } });
  if (!object || !('body' in object)) return new Response(null, { status: 503, headers: { 'Retry-After': '1' } });
  return new Response(object.body, { status, headers });
}

for (const [path, mime] of staticVideos) {
  media.get(path, async c => {
    const stored = c.env.MEDIA && await deliver(c.env.MEDIA, c.req.raw, 'static' + path, mime, 'public, max-age=86400, stale-while-revalidate=604800');
    return stored || c.env.ASSETS.fetch(c.req.raw);
  });
}

for (const path of ['/favicon.png', '/wp-content/uploads/2026/05/favicon.png']) {
  media.get(path, async c => {
    const res = await c.env.ASSETS.fetch(new Request(new URL('/wp-content/uploads/2026/03/logo2-96.png', c.req.url), c.req.raw));
    const headers = new Headers(res.headers);
    headers.set('Cache-Control', 'public, max-age=86400');
    return new Response(res.body, { status: res.status, headers });
  });
}

media.get('/uploads/cms/:filename', async c => {
  const filename = c.req.param('filename');
  if (!c.env.MEDIA || !/^[a-zA-Z\d_-]{1,100}\.(png|jpe?g|gif|webp|mp4|webm|mov)$/i.test(filename)) return c.notFound();
  const key = 'uploads/cms/' + filename;
  const archived = await query(c.env.DB, 'SELECT 1 FROM media_files WHERE file_path IN (?, ?) AND archived_at IS NOT NULL LIMIT 1', [key, '/' + key]).first();
  if (archived) return c.notFound();
  const object = await c.env.MEDIA.head(key);
  const mime = object?.httpMetadata?.contentType;
  if (!object || !mime || !mediaTypes.has(mime)) return c.notFound();
  return await deliver(c.env.MEDIA, c.req.raw, key, mime, 'public, max-age=3600', object) ?? c.notFound();
});
