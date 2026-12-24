import { randomUUID } from 'node:crypto';
import { describe, expect, test } from 'vitest';

const origin = process.env.CF01_TEST_ORIGIN!;
const token = process.env.CF01_TEST_TOKEN!;
const get = (path: string, headers?: HeadersInit) => fetch(new URL(path, origin), { redirect: 'manual', headers });
function form(path: string, values: Record<string, string>, cookie?: string, from = origin) {
  return fetch(origin + path, { method: 'POST', redirect: 'manual',
    headers: { Origin: from, ...(cookie ? { Cookie: cookie } : {}) }, body: new URLSearchParams(values) });
}
function postJson(path: string, value: unknown, cookie?: string) {
  return fetch(origin + path, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json',
    ...(cookie ? { Cookie: cookie } : {}) }, body: JSON.stringify(value), redirect: 'manual' });
}

describe('local Workers runtime', () => {
  let cookie: string;
  const auth = () => ({ Cookie: cookie });

  test('health, routes, static pages, hero compatibility and private paths', async () => {
    const health = await get('/health');
    expect(health.status).toBe(200);
    expect(health.headers.get('x-request-id')).toMatch(/[\da-f-]{36}/);
    expect((await get('/.env')).status).toBe(404);
    for (const route of ['/', '/index.html', '/solutions.html', '/process.html', '/about.html',
      '/contact.html', '/cookie-policy.html', '/privacy-policy.html', '/terms-and-conditions.html']) {
      const html = await get(route);
      expect(html.status, route).toBe(200);
      expect(html.headers.get('Content-Type')).toContain('text/html');
      expect(html.headers.get('Content-Security-Policy')).toContain("object-src 'none'");
    }
    expect((await get('/projects.html')).headers.get('location')).toBe('/solutions.html#work');
    expect((await get('/services')).headers.get('location')).toBe('/solutions.html#services');
    expect(await (await get('/api/hero/home')).json()).toMatchObject({ page: 'home', defaulted: true, backgroundVideo: 'new.mp4' });
    expect((await get('/api/pages/home')).status).toBe(404);
    for (const route of ['services', 'projects', 'testimonials', 'technologies', 'stats', 'faq', 'team', 'process-steps',
      'navbar', 'budget-ranges', 'home/success-stories']) {
      const response = await get('/api/' + route);
      expect(response.status).toBe(200);
      expect(response.headers.get('Cache-Control')).toBe('no-store');
      expect(await response.json()).toEqual([]);
    }
  });

  test('Templates supports explicit locale, an empty catalogue and missing detail pages', async () => {
    const catalogue = await get('/templates?lang=ja&q=unknown');
    expect(catalogue.status).toBe(200);
    const japanese = await catalogue.text();
    expect(japanese).toContain('<html lang="ja"');
    expect(japanese).toContain('条件に合うテンプレートはありません。');
    expect(japanese).toContain('https://ttsoftware.tech/templates?lang=ja');
    expect(japanese).toContain('href="/templates?lang=en"');

    const detail = await get('/templates/unknown?lang=en', { Cookie: 'tt_lang=ja' });
    expect(detail.status).toBe(404);
    expect(await detail.text()).toContain('Back to templates');
    const sitemap = await get('/sitemap.xml');
    expect(await sitemap.text()).toContain('<loc>https://ttsoftware.tech/templates</loc>');
  });

  test('Admin authorization and same-origin mutation protection', async () => {
    expect((await get('/admin/projects')).headers.get('location')).toBe('/admin/login');
    expect((await get('/api/admin/budget-ranges')).status).toBe(401);
    expect((await form('/admin/login', { token }, undefined, 'https://example.invalid')).status).toBe(403);
    expect((await form('/admin/login', { token: 'incorrect' })).headers.get('location')).toBe('/admin/login?error=true');
    const login = await form('/admin/login', { token });
    expect(login.status).toBe(303);
    const setCookie = login.headers.get('set-cookie') ?? '';
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/SameSite=Strict/i);
    cookie = setCookie.split(';')[0]!;
    expect((await get('/admin/dashboard', auth())).status).toBe(200);
    expect((await form('/admin/services/save', { title: 'Rejected' }, cookie, 'https://example.invalid')).status).toBe(403);
  });

  test('Admin edits, publication filters, Japanese text and stored URL validation', async () => {
    const title = 'Fixture ' + randomUUID();
    expect((await form('/admin/services/save', { title, title_ja: '日本語のサービス', publication_status: 'DRAFT' }, cookie)).status).toBe(303);
    expect(await (await get('/api/services')).json()).toEqual([]);
    const adminBody = await (await get('/admin/services', auth())).text();
    const id = /\/admin\/services\/edit\/(\d+)/.exec(adminBody)?.[1];
    expect(id).toBeDefined();
    expect((await form('/admin/services/save', { id: id!, title, publication_status: 'PUBLISHED',
      image_url: 'javascript:alert(1)' }, cookie)).status).toBe(400);
    expect((await form('/admin/services/save', { id: id!, title, publication_status: 'PUBLISHED' }, cookie)).status).toBe(303);
    expect(await (await get('/api/services')).json()).toMatchObject([{ title, titleJa: '日本語のサービス', active: true }]);
    expect((await form('/admin/services/delete/' + id, {}, cookie)).status).toBe(303);
    expect(await (await get('/api/services')).json()).toEqual([]);

    expect((await form('/admin/team/save', { name: 'Fixture', public_visible: '0' }, cookie)).status).toBe(303);
    const team = await (await get('/admin/team', auth())).text();
    const member = /\/admin\/team\/edit\/(\d+)/.exec(team)?.[1];
    expect(member).toBeDefined();
    expect((await get('/api/team/' + member)).status).toBe(404);
    expect(await (await get('/api/team')).json()).toEqual([]);
    expect((await form('/admin/faq/save', { question: 'Draft?', answer: 'Draft.', publication_status: 'DRAFT' }, cookie)).status).toBe(303);
    expect(await (await get('/api/faq')).json()).toEqual([]);
    expect((await get('/api/settings/contact_secret')).status).toBe(404);
    expect((await form('/admin/footer/save', { footer_copyright: '<b>Literal</b> &copy;' }, cookie)).status).toBe(303);
    expect(await (await get('/api/settings/footer_copyright')).json()).toMatchObject({ value: '&lt;b&gt;Literal&lt;/b&gt; &copy;' });
  });

  test('Templates editorial workflow and server-resolved inquiry association', async () => {
    const slug = 'template-' + randomUUID();
    const info = { slug, title: 'Harbor Studio', title_ja: 'ハーバースタジオ',
      category: 'Design', category_ja: 'デザイン', description: 'Studio catalogue',
      description_ja: 'スタジオ向け', publication_status: 'DRAFT' };
    expect((await form('/admin/templates/save', info)).status).toBe(302);
    expect((await form('/admin/templates/save', { ...info, demo_url: 'http://example.com' }, cookie)).status).toBe(400);
    expect((await form('/admin/templates/save', { ...info, poster_url: '/uploads/cms/missing.png' }, cookie)).status).toBe(400);
    expect((await form('/admin/templates/save', info, cookie)).status).toBe(303);
    const listing = await (await get('/admin/templates?q=' + slug, auth())).text();
    const id = /\/admin\/templates\/edit\/(\d+)/.exec(listing)?.[1];
    expect(id).toBeTruthy();
    expect((await get('/templates/' + slug)).status).toBe(404);
    expect((await get('/admin/templates/preview/' + id, auth())).status).toBe(200);
    expect((await form('/admin/templates/save', { id: id!, publication_status: 'PUBLISHED', demo_url: 'https://example.com/demo' }, cookie)).status).toBe(303);
    const gallery = await (await get('/templates?lang=ja&q=スタジオ&category=Design')).text();
    expect(gallery).toContain('ハーバースタジオ');
    const detail = await (await get('/templates/' + slug)).text();
    expect(detail).toContain('https://example.com/demo');
    expect(detail).toContain('template=' + slug);
    const contact = await (await get('/contact.html?lang=ja&template=' + slug)).text();
    expect(contact).toContain('ハーバースタジオ');
    const submit = await fetch(origin + '/api/contact', {
      method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.53' },
      body: JSON.stringify({ name: 'Template inquiry', email: slug + '@example.com', message: 'Please customize this template.',
        templateSlug: slug, templateLocale: 'ja', templateTitle: 'Forged title' }),
    });
    expect(await submit.json()).toMatchObject({ success: true });
    const inbox = await (await get('/admin/messages', auth())).text();
    const inquiry = /\/admin\/messages\/(\d+)/.exec(inbox)?.[1];
    expect(inquiry).toBeTruthy();
    const message = await (await get('/admin/messages/' + inquiry, auth())).text();
    expect(message).toContain('ハーバースタジオ');
    expect(message).not.toContain('Forged title');
    expect((await form('/admin/templates/duplicate/' + id, {}, cookie)).status).toBe(303);
    expect((await form('/admin/templates/delete/' + id, {}, cookie)).status).toBe(303);
    expect((await get('/templates/' + slug)).status).toBe(404);
    expect(await (await get('/sitemap.xml')).text()).not.toContain(slug);
    expect(await (await get('/contact.html?template=' + slug)).text()).toContain('You can still send a general inquiry.');
    expect((await form('/admin/templates/delete/' + id, {}, cookie)).status).toBe(303);
    expect((await get('/templates/' + slug)).status).toBe(404);
  });

  test('budget REST create, update, ordering and delete', async () => {
    const first = await postJson('/api/admin/budget-ranges',
      { label: 'Fixture', active: true, currency: 'JPY', minPrice: 100, maxPrice: 200, displayOrder: 1 }, cookie);
    const response = await first.json();
    expect(first.status).toBe(200);
    expect(response).toMatchObject({ active: true, rangeType: 'STANDARD' });
    expect(await (await get('/api/budget-ranges')).json()).toMatchObject([{ displayText: '¥100 – ¥200 (LKR 210 – LKR 420)' }]);
    const updated = await fetch(origin + '/api/admin/budget-ranges/' + response.id, {
      method: 'PUT', headers: { Origin: origin, 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ rangeType: 'NOT_SURE', label: 'Ask for a quote' }),
    });
    expect(await updated.json()).toMatchObject({ rangeType: 'NOT_SURE', minPrice: null, maxPrice: null, displayOrder: 1 });
    expect((await postJson('/api/admin/budget-ranges', { label: 'Second', active: true, rangeType: 'NOT_SURE', displayOrder: 2 }, cookie)).status).toBe(200);
    expect((await form('/admin/budget-ranges/move-down/' + response.id, {}, cookie)).status).toBe(303);
    expect(await (await get('/api/budget-ranges')).json()).toMatchObject([{ displayText: 'Second' }, { displayText: 'Ask for a quote' }]);
    expect((await fetch(origin + '/api/admin/budget-ranges/' + response.id,
      { method: 'DELETE', headers: { Origin: origin, Cookie: cookie } })).status).toBe(204);
  });

  test('contact validation, honeypot, atomic deduplication and mock replies', async () => {
    expect((await postJson('/api/contact', { name: 'Missing fields' })).status).toBe(400);
    const submission = { name: 'Synthetic inquiry', email: 'fixture@example.invalid', message: '移行テスト ' + randomUUID() };
    expect((await postJson('/api/contact', { ...submission, website: 'bot' })).status).toBe(200);
    const results = await Promise.all([postJson('/api/contact', submission), postJson('/api/contact', submission)]);
    expect(results.every(result => result.ok)).toBe(true);
    const responses = await Promise.all(results.map(result => result.json()));
    expect(responses.filter(value => value.message.includes('already'))).toHaveLength(1);
    const inbox = await (await get('/admin/messages', auth())).text();
    const id = /\/admin\/messages\/(\d+)/.exec(inbox)?.[1];
    expect(id).toBeDefined();
    const reply = { key: randomUUID(), reply: 'Mock reply', mode: 'send' };
    expect((await form('/admin/messages/reply/' + id, reply, cookie)).status).toBe(303);
    expect((await form('/admin/messages/reply/' + id, reply, cookie)).status).toBe(303);
    const detail = await (await get('/admin/messages/' + id, auth())).text();
    expect(detail).toContain(submission.message);
    expect(detail.match(/Mock reply/g)).toHaveLength(1);
    expect(detail).toContain('MOCKED');
    for (let remaining = 0; remaining < 3; ++remaining) expect((await postJson('/api/contact', submission)).ok).toBe(true);
    expect((await postJson('/api/contact', submission)).status).toBe(429);
    expect((await form('/admin/messages/archive/' + id, {}, cookie)).status).toBe(303);
    expect((await form('/admin/messages/delete/' + id, {}, cookie)).status).toBe(303);
  });

  test('video ranges and conditional headers, invalid uploads and logout', async () => {
    const ranged = await get('/new.mp4', { Range: 'bytes=0-1023' });
    expect(ranged.status).toBe(206);
    expect(ranged.headers.get('content-range')).toBe('bytes 0-1023/2038549');
    expect((await ranged.arrayBuffer()).byteLength).toBe(1024);
    expect((await get('/new.mp4', { 'If-None-Match': ranged.headers.get('etag')! })).status).toBe(304);
    expect((await get('/new.mp4', { Range: 'bytes=999999999-' })).status).toBe(416);
    expect((await get('/new.mp4', { Range: 'bytes=-20' })).headers.get('content-length')).toBe('20');
    expect((await fetch(origin + '/new.mp4', { method: 'HEAD' })).headers.get('content-length')).toBe('2038549');

    const formData = new FormData();
    formData.set('file', new Blob(['<svg onload="alert(1)"></svg>'], { type: 'image/svg+xml' }), 'invalid.svg');
    const upload = await fetch(origin + '/api/admin/uploads/image', { method: 'POST', headers: { Origin: origin, Cookie: cookie }, body: formData });
    expect(upload.status).toBe(400);
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
    formData.set('file', new Blob([png], { type: 'image/png' }), 'synthetic.png');
    const created = await fetch(origin + '/api/admin/uploads/image', { method: 'POST', headers: { Origin: origin, Cookie: cookie }, body: formData });
    expect(created.status).toBe(200);
    const { url } = await created.json();
    expect(Buffer.from(await (await get(url)).arrayBuffer())).toEqual(png);
    const library = await (await get('/admin/media', auth())).text();
    const id = /\/admin\/media\/delete\/(\d+)/.exec(library)?.[1];
    expect((await form('/admin/media/delete/' + id, {}, cookie)).status).toBe(303);
    expect((await get(url)).status).toBe(404);
    expect((await form('/admin/logout', {}, cookie)).status).toBe(303);
    expect((await get('/api/admin/budget-ranges', auth())).status).toBe(401);
  });
});
