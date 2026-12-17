import { describe, expect, test } from 'vitest';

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
    for (const url of [
      'https://ttsoftware.tech/',
      'https://ttsoftware.tech/solutions.html',
      'https://ttsoftware.tech/process.html',
      'https://ttsoftware.tech/about.html',
      'https://ttsoftware.tech/contact.html',
      'https://ttsoftware.tech/privacy-policy.html',
      'https://ttsoftware.tech/cookie-policy.html',
      'https://ttsoftware.tech/terms-and-conditions.html',
    ]) {
      expect(xml).toContain(`<loc>${url}</loc>`);
    }
    expect(xml).not.toContain('/admin');
    expect(xml).not.toContain('/api/');
    expect(xml).not.toContain('/services.html');
    expect(xml).not.toContain('/projects.html');

    const llms = await fetch(origin + '/llms.txt');
    expect(llms.status).toBe(200);
    expect(llms.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(await llms.text()).toContain('Tech Titans Software');

    const home = await fetch(origin + '/');
    expect(home.status).toBe(200);
    expect(home.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(await home.text()).toContain('content="noindex, nofollow"');
  });

  test('public pages include canonical URLs, social metadata, and valid JSON-LD', async () => {
    const pages: [string, string, string[]][] = [
      ['/about.html', 'https://ttsoftware.tech/about.html', ['AboutPage', 'Organization', 'BreadcrumbList']],
      ['/contact.html', 'https://ttsoftware.tech/contact.html', ['ContactPage', 'Organization', 'BreadcrumbList']],
      ['/process.html', 'https://ttsoftware.tech/process.html', ['WebPage', 'BreadcrumbList']],
      ['/solutions.html', 'https://ttsoftware.tech/solutions.html', ['BreadcrumbList']],
      ['/privacy-policy.html', 'https://ttsoftware.tech/privacy-policy.html', ['WebPage', 'BreadcrumbList']],
      ['/cookie-policy.html', 'https://ttsoftware.tech/cookie-policy.html', ['WebPage', 'BreadcrumbList']],
      ['/terms-and-conditions.html', 'https://ttsoftware.tech/terms-and-conditions.html', ['WebPage', 'BreadcrumbList']],
    ];

    for (const [path, canonical, expectedTypes] of pages) {
      const res = await fetch(origin + path);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain(`<link rel="canonical" href="${canonical}"`);
      expect(html.match(/<link[^>]*rel=["']canonical["']/gi)?.length).toBe(1);
      expect(html.match(/<meta[^>]*property=["']og:title["']/gi)?.length).toBe(1);
      expect(html.match(/<meta[^>]*name=["']twitter:card["']/gi)?.length).toBe(1);
      const blocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
      expect(blocks.length).toBeGreaterThan(0);
      const parsed = blocks.map(b => JSON.parse(b[1]));
      const serialized = JSON.stringify(parsed);
      for (const type of expectedTypes) {
        expect(serialized).toContain(`"${type}"`);
      }
    }
  });

  test('Admin SEO validation blocks injection/invalid GA4, propagates updates, and keeps GA4 disabled on non-prod', async () => {
    const cookie = await adminCookie();
    expect(cookie).toBeTruthy();

    const badSeo = await fetch(origin + '/admin/seo/save', {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ seo_title: '<script>alert(1)</script>' }),
      redirect: 'manual',
    });
    expect(badSeo.status).toBe(400);

    const badOgImg = await fetch(origin + '/admin/seo/save', {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ seo_og_image: 'javascript:alert(1)' }),
      redirect: 'manual',
    });
    expect(badOgImg.status).toBe(400);

    const saveSeo = await fetch(origin + '/admin/seo/save', {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        seo_about_title: 'CF13B About Title',
        seo_about_description: 'CF13B About Description',
        seo_about_title_ja: 'テックタイタンズについて',
      }),
      redirect: 'manual',
    });
    expect(saveSeo.status).toBe(303);

    const updatedAbout = await (await fetch(origin + '/about.html')).text();
    expect(updatedAbout).toContain('<title data-tt-cms-seo="">CF13B About Title</title>');
    expect(updatedAbout).toContain('content="CF13B About Description"');

    // Restore SEO overrides
    await fetch(origin + '/admin/seo/save', {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ seo_about_title: '', seo_about_description: '', seo_about_title_ja: '' }),
      redirect: 'manual',
    });

    const badGa4 = await fetch(origin + '/admin/settings/save', {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ ga4_measurement_id: 'INVALID-ID' }),
      redirect: 'manual',
    });
    expect(badGa4.status).toBe(400);

    const goodGa4 = await fetch(origin + '/admin/settings/save', {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ ga4_measurement_id: 'G-TEST123456' }),
      redirect: 'manual',
    });
    expect(goodGa4.status).toBe(303);

    // Non-production environment must NEVER emit GA4 script tags
    const homeHtml = await (await fetch(origin + '/')).text();
    expect(homeHtml).not.toContain('googletagmanager.com/gtag/js');
    expect(homeHtml).not.toContain('G-TEST123456');

    // Reset GA4 setting
    await fetch(origin + '/admin/settings/save', {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ ga4_measurement_id: '' }),
      redirect: 'manual',
    });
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
