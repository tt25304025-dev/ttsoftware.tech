import { createRemoteJWKSet, jwtVerify } from 'jose';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { createMiddleware } from 'hono/factory';
import { html, raw } from 'hono/html';
import { query } from '../db/repository';
import { digest, sameOrigin } from '../security';
import { allowAttempt } from '../services/rate-limit';
import type { AppEnv } from '../types';
import { loginStyle } from '../routes/admin-styles';

const jwks = new Map<string, ReturnType<typeof createRemoteJWKSet>>();
const loopback = (url: string) => ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(url).hostname);
const cookie = 'TTSESSION';
const sessionSeconds = 60 * 60 * 8;
const now = () => Math.floor(Date.now() / 1000);

export const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
  let admin: string | null = null;
  if (c.env.APP_ENV === 'local' && loopback(c.req.url)) {
    const token = getCookie(c, cookie);
    if (token && /^[a-f0-9-]{72}$/.test(token)) {
      const result = await query(c.env.DB, 'SELECT expires FROM worker_admin_sessions WHERE token_hash = ? AND expires > ?',
        [await digest(token), now()]).first();
      if (result) admin = 'Local administrator';
    }
  } else if (c.env.APP_ORIGIN && c.env.APP_ORIGIN === new URL(c.req.url).origin &&
    c.env.ACCESS_TEAM && /^[a-z0-9-]+$/.test(c.env.ACCESS_TEAM) && c.env.ACCESS_AUDIENCE) {
    const token = c.req.header('Cf-Access-Jwt-Assertion');
    if (token && token.length <= 4096) {
      const issuer = `https://${c.env.ACCESS_TEAM}.cloudflareaccess.com`;
      let keys = jwks.get(issuer);
      if (!keys) {
        keys = createRemoteJWKSet(new URL(issuer + '/cdn-cgi/access/certs'));
        jwks.set(issuer, keys);
      }
      const identity = await jwtVerify(token, keys, {
        algorithms: ['RS256'], issuer, audience: c.env.ACCESS_AUDIENCE, requiredClaims: ['sub', 'exp', 'iat'],
      }).then(({ payload }) => payload).catch(() => null);
      if (identity?.type === 'app' && typeof identity.email === 'string' && identity.email.length <= 254) {
        admin = await query(c.env.DB, "SELECT username FROM admin_users WHERE email = ? AND enabled = 1 AND role = 'ADMIN'",
          [identity.email]).first<string>('username');
      }
    }
  }
  if (!admin) {
    return c.req.path.startsWith('/api/') ? c.json({ message: 'Authentication required.' }, 401) : c.redirect('/admin/login');
  }
  c.set('admin', admin);
  await next();
});

export const login = new Hono<AppEnv>();
login.get('/admin/login', async c => {
  if (c.env.APP_ENV !== 'local' || !loopback(c.req.url)) {
    return c.html(await html`<!doctype html><html lang="en"><title>Admin sign-in</title>
      <main>Sign in through the Cloudflare Access application.</main></html>`, 401);
  }
  return c.html(await html`<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin Login — Tech Titans</title>
    <style nonce="${c.get('nonce')}">${raw(loginStyle)}</style>
    <main class="login-wrap"><div class="login-card"><div class="login-logo">
    <img src="/wp-content/uploads/2026/03/logo2.png" alt=""><h1>Tech Titans</h1><p>Admin Panel</p></div>
    ${c.req.query('error') ? html`<p class="error-msg">Sign-in failed.</p>` : ''}
    <form method="post"><div class="form-group"><label for="token">Local admin token</label>
    <input type="password" id="token" name="token" autocomplete="current-password" required></div>
    <button class="btn-login">Sign in</button></form><div class="back-link"><a href="/">Back to website</a></div>
    </div></main></html>`);
});

login.post('/admin/login', sameOrigin, bodyLimit({ maxSize: 4096 }), async c => {
  const secret = c.env.LOCAL_ADMIN_TOKEN;
  if (c.env.APP_ENV !== 'local' || !loopback(c.req.url) || !secret || secret.length < 32) return c.notFound();
  const bucket = 'login:' + await digest('loopback');
  const existingRate = await query(c.env.DB, 'SELECT attempts, expires FROM worker_rate_limits WHERE bucket = ?', [bucket])
    .first<{ attempts: number; expires: number }>();
  if (existingRate && existingRate.expires > now() && existingRate.attempts >= 5) {
    return c.text('Too many sign-in attempts.', 429);
  }
  const form = await c.req.parseBody();
  const submitted = form.token;
  if (typeof submitted !== 'string' || submitted.length > 512) {
    await allowAttempt(c.env.DB, 'login', 'loopback', 5, 900);
    return c.redirect('/admin/login?error=true', 303);
  }
  const expected = await digest(secret);
  const received = await digest(submitted);
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ received.charCodeAt(i);
  if (difference !== 0) {
    await allowAttempt(c.env.DB, 'login', 'loopback', 5, 900);
    return c.redirect('/admin/login?error=true', 303);
  }
  const token = crypto.randomUUID() + crypto.randomUUID();
  await c.env.DB.batch([
    query(c.env.DB, 'DELETE FROM worker_admin_sessions WHERE expires <= ?', [now()]),
    query(c.env.DB, 'INSERT INTO worker_admin_sessions (token_hash, expires) VALUES (?, ?)', [await digest(token), now() + sessionSeconds]),
  ]);
  setCookie(c, cookie, token, { httpOnly: true, sameSite: 'Strict', path: '/', maxAge: sessionSeconds,
    secure: new URL(c.req.url).protocol === 'https:' });
  return c.redirect('/admin/dashboard', 303);
});

login.post('/admin/logout', sameOrigin, requireAdmin, async c => {
  if (c.env.APP_ENV !== 'local') return c.redirect('/cdn-cgi/access/logout', 303);
  const token = getCookie(c, cookie);
  if (token) await query(c.env.DB, 'DELETE FROM worker_admin_sessions WHERE token_hash = ?', [await digest(token)]).run();
  deleteCookie(c, cookie, { path: '/', httpOnly: true, sameSite: 'Strict', secure: new URL(c.req.url).protocol === 'https:' });
  return c.redirect('/admin/login?logout=true', 303);
});
