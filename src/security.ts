import { createMiddleware } from 'hono/factory';
import type { AppEnv } from './types';

export function safeUrl(value: unknown, options: { relative?: boolean; contact?: boolean } = {}): string | null {
  if (typeof value !== 'string') return null;
  const url = value.trim();
  if (!url || /[\u0000-\u0020\u007f\\<>"'`]/u.test(url) || url.startsWith('//')) return null;
  if (options.contact && /^(?:mailto:[^\s@]+@[^\s@]+|tel:\+?[\d()-]+)$/i.test(url)) return url;
  try {
    const absolute = new URL(url);
    if (['http:', 'https:'].includes(absolute.protocol) && !absolute.username && !absolute.password) return url;
  } catch {
    if (options.relative && !/^[^/?#]*:/.test(url)) return url;
  }
  return null;
}

export const sameOrigin = createMiddleware<AppEnv>(async (c, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(c.req.method)) {
    const origin = c.env.APP_ORIGIN || new URL(c.req.url).origin;
    if (c.req.header('Origin') !== origin || c.req.header('Sec-Fetch-Site') === 'cross-site') {
      return c.json({ message: 'Invalid request origin.' }, 403);
    }
  }
  await next();
});

export async function digest(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}
