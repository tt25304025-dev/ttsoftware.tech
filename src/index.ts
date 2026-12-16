import { Hono } from 'hono';
import { secureHeaders } from 'hono/secure-headers';
import { login } from './auth/admin';
import { admin } from './routes/admin';
import { publicApi } from './routes/public';
import { media } from './storage/media';
import type { AppEnv } from './types';

const app = new Hono<AppEnv>({ strict: false });
app.use('*', secureHeaders({
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: 'same-origin',
  referrerPolicy: 'strict-origin-when-cross-origin',
  xFrameOptions: 'SAMEORIGIN',
}));
app.use('*', async (c, next) => {
  c.set('requestId', crypto.randomUUID());
  c.set('nonce', crypto.randomUUID());
  const started = Date.now();
  await next();
  c.header('X-Request-Id', c.get('requestId'));
  const path = c.req.path;
  const privateContent = path === '/admin' || path.startsWith('/admin/') || path.startsWith('/api/');
  if (privateContent) c.header('Cache-Control', 'no-store');
  const adminPage = path === '/admin' || path.startsWith('/admin/');
  if (adminPage) {
    const nonce = c.get('nonce');
    c.header('Content-Security-Policy',
      `default-src 'self'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; img-src 'self' https:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`);
  } else if (c.res.headers.get('Content-Type')?.includes('text/html')) {
    // Keep the legacy public inline scripts and styles while blocking unapproved external script origins.
    c.header('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: https: blob:; media-src 'self' blob:; connect-src 'self' https://www.google-analytics.com https://www.googletagmanager.com; object-src 'none'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'");
  }
  if (privateContent || c.res.status >= 400) {
    console.log(JSON.stringify({ requestId: c.get('requestId'), method: c.req.method,
      area: adminPage ? 'admin' : path.startsWith('/api/') ? 'api' : 'site',
      status: c.res.status, durationMs: Date.now() - started }));
  }
});
app.onError((_error, c) => c.json({ message: 'Unexpected error.', requestId: c.get('requestId') }, 500));
app.get('/health', async c => {
  c.header('Cache-Control', 'no-store');
  const ready = await c.env.DB.prepare('SELECT id FROM services LIMIT 1').first().then(() => true).catch(() => false);
  return c.json({ status: ready ? 'ok' : 'unavailable' }, ready ? 200 : 503);
});
app.route('/', login);
app.route('/', admin);
app.route('/api', publicApi);
app.route('/', media);
app.get('/services', c => c.redirect('/solutions.html#services', 301));
app.get('/services.html', c => c.redirect('/solutions.html#services', 301));
app.get('/projects', c => c.redirect('/solutions.html#work', 301));
app.get('/projects.html', c => c.redirect('/solutions.html#work', 301));
app.get('/', c => c.env.ASSETS.fetch(new Request(new URL('/index.html', c.req.url), c.req.raw)));
for (const doc of ['index', 'solutions', 'process', 'about', 'contact', 'privacy-policy', 'cookie-policy', 'terms-and-conditions']) {
  app.get('/' + doc + '.html', c => c.env.ASSETS.fetch(c.req.raw));
}

export default app;
