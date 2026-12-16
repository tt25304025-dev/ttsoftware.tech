import { describe, expect, test } from 'vitest';

const origin = process.env.CF01_TEST_ORIGIN!;

describe('SEO, GEO, and security regression checks', () => {
  test('non-production environment excludes search indexing and serves sitemap/llms', async () => {
    const robots = await fetch(origin + '/robots.txt');
    expect(robots.status).toBe(200);
    expect(await robots.text()).toContain('Disallow: /');

    const sitemap = await fetch(origin + '/sitemap.xml');
    expect(sitemap.status).toBe(200);
    expect(sitemap.headers.get('Content-Type')).toContain('application/xml');
    expect(sitemap.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    const xml = await sitemap.text();
    expect(xml).toContain('https://ttsoftware.tech/solutions.html');
    expect(xml).toContain('https://ttsoftware.tech/contact.html');

    const llms = await fetch(origin + '/llms.txt');
    expect(llms.status).toBe(200);
    expect(llms.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(await llms.text()).toContain('Tech Titans Software');

    const home = await fetch(origin + '/');
    expect(home.status).toBe(200);
    expect(home.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(await home.text()).toContain('content="noindex, nofollow"');
  });

  test('contact endpoint rejects cross-site Sec-Fetch-Site even without Origin', async () => {
    const res = await fetch(origin + '/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Sec-Fetch-Site': 'cross-site',
      },
      body: JSON.stringify({ name: 'Test', email: 'test@example.invalid', message: 'Hello' }),
    });
    expect(res.status).toBe(403);
  });
});
