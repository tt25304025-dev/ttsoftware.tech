import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { imageDimensions, supportedDimensions } from '../src/storage/image-format';
import { upload } from '../src/storage/upload';
import type { Bindings } from '../src/types';
import { homeBackgroundCss } from '../src/services/image-settings';

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
const origin = process.env.CF01_TEST_ORIGIN!;

test('image structure and bounds reject corrupted or overstated files', () => {
  expect(imageDimensions(png, 'image/png')).toEqual({ width: 1, height: 1 });
  expect(imageDimensions(png.subarray(0, png.length - 2), 'image/png')).toBeNull();
  const malformed = Buffer.from(png);
  malformed[42] = malformed[42]! ^ 1;
  expect(imageDimensions(malformed, 'image/png')).toBeNull();
  expect(supportedDimensions({ width: 8192, height: 8192 })).toBe(false);
  expect(imageDimensions(png, 'image/webp')).toBeNull();
});

test('upload reports R2 failure and reconciles a failed D1 insert', async () => {
  const file = new File([png], 'fixture.png', { type: 'image/png' });
  const unavailable = {
    MEDIA: { put: async () => { throw new Error('synthetic storage fault'); } },
  } as unknown as Bindings;
  expect((await upload(unavailable, file, true, '')).status).toBe(503);

  let stored = '';
  const deleted: string[] = [];
  const dbFailure = {
    MEDIA: {
      put: async (key: string) => { stored = key; },
      delete: async (key: string) => { deleted.push(key); },
    },
    DB: {
      prepare: (sql: string) => ({ bind: () => ({ first: async () => {
        if (sql.startsWith('INSERT')) throw new Error('synthetic metadata fault');
        return null;
      } }) }),
    },
  } as unknown as Bindings;
  expect((await upload(dbFailure, file, true, '')).status).toBe(503);
  expect(deleted).toEqual([stored]);
  expect((await upload(dbFailure, new File([new Uint8Array(8 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' }), true, '')).status).toBe(400);
});

test('shared background uses only one CSS target with bounded configuration', () => {
  const css = homeBackgroundCss({
    home_faq_cta_background_image: '/uploads/cms/example.png',
    home_faq_cta_mobile_background_image: '/uploads/cms/mobile.png',
    home_faq_cta_background_size: 'contain',
    home_faq_cta_background_position: 'left; opacity: 0',
  });
  expect(css).toContain('#tt-faq-cta{--tt-shared-art:url("/uploads/cms/example.png");--tt-shared-size:contain}');
  expect(css).toContain('@media(max-width:960px){#tt-faq-cta{--tt-shared-art:url("/uploads/cms/mobile.png")}}');
  expect(css).not.toContain('#brxe-ibzzry');
  expect(css).not.toContain('#brxe-frnire');
  expect(css).not.toContain('opacity');
  expect(homeBackgroundCss({ home_faq_cta_background_image: 'javascript:bad' })).toBe('');
});

test('admin media lifecycle preserves CMS defaults, draft references, and recovery', async () => {
  let cookie = '';
  const get = (path: string, admin = false) => fetch(new URL(path, origin), {
    redirect: 'manual', headers: admin ? { Cookie: cookie } : {},
  });
  const post = (path: string, body: BodyInit, authenticated = true, from = origin) => fetch(origin + path, {
    method: 'POST', redirect: 'manual', headers: { Origin: from, ...(authenticated ? { Cookie: cookie } : {}) }, body,
  });
  const form = (path: string, values: Record<string, string>) => post(path, new URLSearchParams(values));
  const login = await form('/admin/login', { token: process.env.CF01_TEST_TOKEN! });
  expect(login.status).toBe(303);
  cookie = login.headers.get('set-cookie')!.split(';')[0]!;
  const suffix = randomUUID();
  function uploadForm(bytes: Uint8Array, filename: string) {
    const body = new FormData();
    body.set('file', new Blob([Uint8Array.from(bytes)], { type: 'image/png' }), filename);
    return body;
  }
  expect((await get('/api/admin/media')).status).toBe(401);
  expect((await post('/api/admin/uploads/image', uploadForm(png, 'no-auth.png'), false)).status).toBe(401);
  expect((await post('/api/admin/uploads/image', uploadForm(png, 'no-origin.png'), true, 'https://outside.invalid')).status).toBe(403);
  expect((await post('/api/admin/uploads/image', uploadForm(png.subarray(0, 36), 'bad.png'))).status).toBe(400);
  expect((await post('/api/admin/uploads/image', uploadForm(png, 'bad.webp'))).status).toBe(400);

  const result = await post('/api/admin/uploads/image', uploadForm(png, 'media-test-' + suffix + '.png'));
  expect(result.status).toBe(200);
  const first = await result.json() as { id: number; url: string };
  const second = await (await post('/api/admin/uploads/image', uploadForm(png, 'media-target-' + suffix + '.png'))).json() as typeof first;
  expect(first.url).toMatch(/^uploads\/cms\/[0-9a-f-]+\.png$/);
  expect(first.url).not.toBe(second.url);
  expect((await get(first.url)).status).toBe(200);

  expect((await form('/admin/media/metadata/' + first.id, { title: 'Synthetic title ' + suffix, altText: 'Synthetic pixel' })).status).toBe(303);
  const listing = await (await get('/api/admin/media?images=1&type=image/png&q=Synthetic+title+' + suffix, true)).json();
  expect(listing.records).toMatchObject([{ id: first.id, width: 1, height: 1, alt_text: 'Synthetic pixel' }]);
  expect(await (await get('/admin/settings', true)).text()).toContain('FAQ &amp; CTA Shared Background Image');

  const source = '/' + first.url;
  const target = '/' + second.url;
  const key = 'home_faq_cta_background_image';
  const baseline = await (await get('/')).text();
  expect(baseline).toContain('/assets/home/footerbg.png');
  expect((await form('/admin/settings/save', { [key]: source })).status).toBe(303);
  for (const lang of ['en', 'ja']) {
    const rendered = await (await get('/?lang=' + lang)).text();
    expect(rendered).toContain('id="tt-faq-cta"');
    expect(rendered).toContain('#tt-faq-cta{--tt-shared-art:url("' + source + '")}');
    expect(rendered).not.toContain('footer-partnership-hero.webp');
  }
  expect((await form('/admin/media/delete/' + first.id, {})).status).toBe(409);
  expect((await form('/admin/media/replace/' + first.id, { replacement_image_url: target })).status).toBe(303);
  expect(await (await get('/')).text()).toContain('#tt-faq-cta{--tt-shared-art:url("' + target + '")}');

  expect((await form('/admin/media/delete/' + first.id, {})).status).toBe(303);
  expect((await get(first.url)).status).toBe(404);
  expect((await form('/admin/settings/save', { [key]: source })).status).toBe(409);
  expect((await form('/admin/media/restore/' + first.id, {})).status).toBe(303);
  expect((await get(first.url)).status).toBe(200);

  expect((await form('/admin/settings/save', { [key]: '' })).status).toBe(303);
  expect(await (await get('/')).text()).not.toContain('--tt-shared-art:url("' + target + '")');
  const title = 'Synthetic media draft ' + suffix;
  expect((await form('/admin/services/save', { title, publication_status: 'DRAFT', image_url: source })).status).toBe(303);
  expect((await form('/admin/media/delete/' + first.id, {})).status).toBe(409);
  expect((await form('/admin/media/delete/' + second.id, {})).status).toBe(303);
  const service = await (await get('/admin/services?q=' + encodeURIComponent(suffix), true)).text();
  const id = /\/admin\/services\/edit\/(\d+)/.exec(service)?.[1];
  expect(id).toBeDefined();
  expect((await form('/admin/services/delete/' + id, {})).status).toBe(303);
  expect((await form('/admin/media/delete/' + first.id, {})).status).toBe(303);
});
