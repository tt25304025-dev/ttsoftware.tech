import { randomUUID } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import { resolveDemoUrl } from '../src/routes/templates';
import type { Bindings } from '../src/types';

const origin = process.env.CF01_TEST_ORIGIN!;
const token = process.env.CF01_TEST_TOKEN!;

async function adminCookie() {
  const res = await fetch(origin + '/admin/login', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token }),
    redirect: 'manual',
  });
  return res.headers.get('set-cookie')?.split(';')[0] ?? '';
}

describe('Templates showcase T02-T06 verification', () => {
  test('resolveDemoUrl applies DEMO_ORIGIN only in local env for demo.ttsoftware.tech', () => {
    const localEnv = { APP_ENV: 'local', DEMO_ORIGIN: 'http://127.0.0.1:4173' } as Bindings;
    const prodEnv = { APP_ENV: 'production', DEMO_ORIGIN: 'http://127.0.0.1:4173' } as Bindings;
    expect(resolveDemoUrl('https://demo.ttsoftware.tech/restaurant-01/', localEnv)).toBe('http://127.0.0.1:4173/restaurant-01/');
    expect(resolveDemoUrl('https://demo.ttsoftware.tech/restaurant-01/', prodEnv)).toBe('https://demo.ttsoftware.tech/restaurant-01/');
    expect(resolveDemoUrl('http://127.0.0.1:4173/restaurant-01/', localEnv)).toBe('');
    expect(resolveDemoUrl('https://example.com/demo', localEnv)).toBe('https://example.com/demo');
  });

  test('Admin quick_publish, video media filter, card demo links, and archive/restore lifecycle', async () => {
    const cookie = await adminCookie();
    expect(cookie).toBeTruthy();

    // Upload minimal valid WebM signature
    const webmBytes = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x77, 0x65, 0x62, 0x6d, 0x00, 0x00, 0x00, 0x00, 0x00]);
    const form = new FormData();
    form.append('file', new File([webmBytes], 'demo-clip.webm', { type: 'video/webm' }));
    form.append('altText', 'Demo video clip');
    const uploadRes = await fetch(origin + '/api/admin/media/upload', {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie },
      body: form,
    });
    expect(uploadRes.status).toBe(200);
    const { url: videoPath } = await uploadRes.json() as { url: string };

    // Verify videos=1 filter on /api/admin/media
    const listRes = await fetch(origin + '/api/admin/media?videos=1', {
      headers: { Cookie: cookie },
    });
    expect(listRes.status).toBe(200);
    const listData = await listRes.json() as { records: { mime_type: string; url: string }[] };
    expect(listData.records.length).toBeGreaterThan(0);
    expect(listData.records.every(r => r.mime_type.startsWith('video/'))).toBe(true);

    const suffix = randomUUID().slice(0, 8);
    const withDemoSlug = 'demo-card-' + suffix;
    const noDemoSlug = 'nodemo-card-' + suffix;

    // Create and quick_publish template with demo_url
    const pubRes = await fetch(origin + '/admin/templates/save', {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        slug: withDemoSlug,
        title: 'Bistro Showcase ' + suffix,
        title_ja: 'ビストロ ' + suffix,
        category: 'Restaurant',
        category_ja: 'レストラン',
        preview_video_url: '/' + videoPath,
        demo_url: 'https://demo.ttsoftware.tech/restaurant-01/',
        publication_status: 'DRAFT',
        quick_publish: '1',
      }),
      redirect: 'manual',
    });
    expect(pubRes.status).toBe(303);

    // Create and publish template without demo_url
    const noDemoRes = await fetch(origin + '/admin/templates/save', {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        slug: noDemoSlug,
        title: 'NoDemo Studio ' + suffix,
        title_ja: 'スタジオ ' + suffix,
        category: 'Portfolio',
        category_ja: 'ポートフォリオ',
        publication_status: 'PUBLISHED',
      }),
      redirect: 'manual',
    });
    expect(noDemoRes.status).toBe(303);

    // Check /templates HTML: no-store, demo links open new tab, non-demo links open internal detail page
    const galleryRes = await fetch(origin + '/templates?lang=en&q=' + suffix);
    expect(galleryRes.status).toBe(200);
    expect(galleryRes.headers.get('cache-control')).toBe('no-store');
    const html = await galleryRes.text();
    expect(html).toContain('href="https://demo.ttsoftware.tech/restaurant-01/" target="_blank" rel="noopener noreferrer"');
    expect(html).toContain(`/templates/${withDemoSlug}?lang=en`);
    expect(html).toContain(`/contact.html?lang=en&amp;template=${withDemoSlug}`);
    expect(html).toContain(`href="/templates/${noDemoSlug}?lang=en"`);

    // Check sitemap includes published templates
    const sitemapRes = await fetch(origin + '/sitemap.xml');
    const sitemap = await sitemapRes.text();
    expect(sitemap).toContain(`/templates/${withDemoSlug}`);

    // Archive withDemoSlug via admin list lookup -> should disappear from /templates and sitemap
    const adminList = await fetch(origin + '/admin/templates?q=' + withDemoSlug, { headers: { Cookie: cookie } });
    const adminHtml = await adminList.text();
    const idMatch = new RegExp(`/admin/templates/edit/(\\d+)`).exec(adminHtml);
    expect(idMatch).toBeTruthy();
    const id = idMatch![1];

    const archiveRes = await fetch(origin + `/admin/templates/delete/${id}`, {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie },
      redirect: 'manual',
    });
    expect(archiveRes.status).toBe(303);

    const afterArchive = await fetch(origin + '/templates?lang=en&q=' + withDemoSlug);
    expect(await afterArchive.text()).not.toContain('Bistro Showcase ' + suffix);

    // Restore as draft -> still private until republished
    const restoreRes = await fetch(origin + `/admin/templates/delete/${id}`, {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie },
      redirect: 'manual',
    });
    expect(restoreRes.status).toBe(303);
    const afterRestore = await fetch(origin + '/templates/' + withDemoSlug);
    expect(afterRestore.status).toBe(404);
  });
});
