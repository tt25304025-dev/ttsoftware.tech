import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, test } from 'vitest';

const origin = process.env.CF01_TEST_ORIGIN!;
const token = process.env.CF01_TEST_TOKEN!;
const get = (path: string, headers?: HeadersInit) => fetch(new URL(path, origin), { redirect: 'manual', headers });
function form(path: string, values: Record<string, string>, cookie?: string, from = origin) {
  return fetch(origin + path, {
    method: 'POST',
    redirect: 'manual',
    headers: { Origin: from, ...(cookie ? { Cookie: cookie } : {}) },
    body: new URLSearchParams(values),
  });
}
function postJson(path: string, value: unknown, headers: Record<string, string> = {}) {
  return fetch(origin + path, {
    method: 'POST',
    redirect: 'manual',
    headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(value),
  });
}

// 1x1 transparent PNG (68 bytes)
const validPng = Uint8Array.from(
  Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    'base64',
  ),
);

describe('Comprehensive QA: Admin modules, Media, Inquiries, Security & Rate Limits', () => {
  let cookie = '';
  const auth = () => ({ Cookie: cookie });

  beforeAll(async () => {
    const login = await form('/admin/login', { token });
    expect(login.status).toBe(303);
    cookie = (login.headers.get('set-cookie') ?? '').split(';')[0]!;
    expect(cookie).toContain('TTSESSION=');
  });

  test('Testimonials, Clients, Social Profiles, Stories reorder & Settings lifecycle', async () => {
    const suffix = randomUUID().slice(0, 8);

    // Testimonials
    expect((await form('/admin/testimonials/save', {
      client_name: `Client ${suffix}`,
      client_title: 'CTO',
      client_company: 'Example Co',
      content: 'Great engineering.',
      rating: '5',
      active: '1',
    }, cookie)).status).toBe(303);
    expect((await (await get('/api/testimonials')).json() as Array<{ clientName: string }>)
      .some(t => t.clientName === `Client ${suffix}`)).toBe(true);
    const tHtml = await (await get('/admin/testimonials?q=' + suffix, auth())).text();
    const tId = /\/admin\/testimonials\/edit\/(\d+)/.exec(tHtml)?.[1];
    expect(tId).toBeDefined();
    expect((await form('/admin/testimonials/save', {
      id: tId!, client_name: `Client ${suffix}`, content: 'Great engineering.', rating: '5', active: '0',
    }, cookie)).status).toBe(303);
    expect((await (await get('/api/testimonials')).json() as Array<{ clientName: string }>)
      .some(t => t.clientName === `Client ${suffix}`)).toBe(false);
    expect((await form('/admin/testimonials/delete/' + tId!, {}, cookie)).status).toBe(303);

    // Clients & company-statistics propagation
    const beforeStats = await (await get('/api/company-statistics')).json() as { total_clients: { value: number } };
    expect((await form('/admin/clients/save', {
      name: `Corp ${suffix}`, country: 'Japan', industry: 'FinTech', verified: '1', active: '1',
    }, cookie)).status).toBe(303);
    const afterStats = await (await get('/api/company-statistics')).json() as { total_clients: { value: number } };
    expect(afterStats.total_clients.value).toBe(beforeStats.total_clients.value + 1);
    const cHtml = await (await get('/admin/clients?q=' + suffix, auth())).text();
    const cId = /\/admin\/clients\/edit\/(\d+)/.exec(cHtml)?.[1];
    expect(cId).toBeDefined();
    expect((await form('/admin/clients/delete/' + cId!, {}, cookie)).status).toBe(303);

    // Social profiles
    expect((await form('/admin/social-profiles/save', {
      platform: `github_${suffix}`, profile_url: 'javascript:alert(1)', enabled: '1',
    }, cookie)).status).toBe(400);
    expect((await form('/admin/social-profiles/save', {
      platform: `github_${suffix}`, profile_url: 'https://github.com/tt25304025-dev', enabled: '1',
    }, cookie)).status).toBe(303);
    const sHtml = await (await get('/admin/social-profiles?q=' + suffix, auth())).text();
    const sId = /\/admin\/social-profiles\/edit\/(\d+)/.exec(sHtml)?.[1];
    expect(sId).toBeDefined();
    expect((await form('/admin/social-profiles/delete/' + sId!, {}, cookie)).status).toBe(303);

    // Home success stories reorder
    expect((await form('/admin/home-success-stories/save', {
      title: `Story A ${suffix}`, client_name: 'Client A', display_order: '1', active: '1',
    }, cookie)).status).toBe(303);
    expect((await form('/admin/home-success-stories/save', {
      title: `Story B ${suffix}`, client_name: 'Client B', display_order: '2', active: '1',
    }, cookie)).status).toBe(303);
    const stHtml = await (await get('/admin/home-success-stories?q=' + suffix, auth())).text();
    const storyIds = [...stHtml.matchAll(/\/admin\/home-success-stories\/edit\/(\d+)/g)].map(m => m[1]!);
    expect(storyIds.length).toBe(2);
    expect((await form('/admin/home-success-stories/move-up/' + storyIds[1], {}, cookie)).status).toBe(303);
    const stories = await (await get('/api/home/success-stories')).json() as Array<{ title: string }>;
    const idxA = stories.findIndex(s => s.title === `Story A ${suffix}`);
    const idxB = stories.findIndex(s => s.title === `Story B ${suffix}`);
    expect(idxB).toBeLessThan(idxA);
    for (const id of storyIds) expect((await form('/admin/home-success-stories/delete/' + id, {}, cookie)).status).toBe(303);
  });

  test('Media upload validation, serving headers, reference guard & cleanup', async () => {
    // Reject SVG
    const svgForm = new FormData();
    svgForm.append('file', new File(['<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'], 'evil.svg', { type: 'image/svg+xml' }));
    const svgRes = await fetch(origin + '/admin/media/upload', { method: 'POST', headers: { Origin: origin, ...auth() }, body: svgForm, redirect: 'manual' });
    expect(svgRes.status).toBe(400);

    // Reject MIME mismatch (PNG bytes claimed as image/jpeg)
    const mismatchForm = new FormData();
    mismatchForm.append('file', new File([validPng], 'fake.jpg', { type: 'image/jpeg' }));
    const mismatchRes = await fetch(origin + '/admin/media/upload', { method: 'POST', headers: { Origin: origin, ...auth() }, body: mismatchForm, redirect: 'manual' });
    expect(mismatchRes.status).toBe(400);

    // Valid PNG upload via REST JSON endpoint
    const pngForm = new FormData();
    pngForm.append('file', new File([validPng], 'qa-pixel.png', { type: 'image/png' }));
    pngForm.append('altText', 'QA Pixel');
    const upRes = await fetch(origin + '/api/admin/uploads/image', { method: 'POST', headers: { Origin: origin, ...auth() }, body: pngForm });
    expect(upRes.status).toBe(200);
    const { url } = await upRes.json() as { url: string };
    expect(url).toMatch(/^uploads\/cms\/[a-f0-9-]+\.png$/);

    // Verify serving & security headers
    const served = await get('/' + url);
    expect(served.status).toBe(200);
    expect(served.headers.get('Content-Type')).toBe('image/png');
    expect(served.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(served.headers.get('Accept-Ranges')).toBe('bytes');

    // Find media ID in /admin/media
    const mediaHtml = await (await get('/admin/media', auth())).text();
    const mediaId = new RegExp(`href="/${url}"[\\s\\S]*?/admin/media/delete/(\\d+)`).exec(mediaHtml)?.[1];
    expect(mediaId).toBeDefined();

    // Reference guard: link to a service, verify 409 on delete
    const svcTitle = 'MediaGuard ' + randomUUID().slice(0, 8);
    expect((await form('/admin/services/save', { title: svcTitle, image_url: '/' + url, publication_status: 'DRAFT' }, cookie)).status).toBe(303);
    const svcHtml = await (await get('/admin/services?q=' + encodeURIComponent(svcTitle), auth())).text();
    const svcId = /\/admin\/services\/edit\/(\d+)/.exec(svcHtml)?.[1];
    expect((await form('/admin/media/delete/' + mediaId!, {}, cookie)).status).toBe(409);

    // Unlink & delete service, then delete media cleanly
    expect((await form('/admin/services/delete/' + svcId!, {}, cookie)).status).toBe(303);
    expect((await form('/admin/media/delete/' + mediaId!, {}, cookie)).status).toBe(303);
    expect((await get('/' + url)).status).toBe(404);
  });

  test('Inquiry status transitions (NEW -> READ -> REPLIED external -> ARCHIVED -> DELETE) & XSS escaping', async () => {
    const marker = randomUUID().slice(0, 8);
    const xssPayload = `<script>alert("xss-${marker}")</script>`;
    const ip = `198.51.100.${Math.floor(Math.random() * 200) + 1}`;
    const res = await postJson('/api/contact', {
      name: `QA ${marker} ${xssPayload}`,
      email: `qa-${marker}@example.invalid`,
      subject: `Subject ${xssPayload}`,
      message: `Hello ${xssPayload}`,
    }, { 'CF-Connecting-IP': ip });
    expect(res.status).toBe(200);

    const listHtml = await (await get('/admin/messages?status=NEW&q=' + marker, auth())).text();
    const id = /\/admin\/messages\/(\d+)/.exec(listHtml)?.[1];
    expect(id).toBeDefined();

    const detailHtml = await (await get('/admin/messages/' + id!, auth())).text();
    expect(detailHtml).not.toContain('<script>alert(');
    expect(detailHtml).toContain('&lt;script&gt;alert(');

    expect((await form('/admin/messages/read/' + id!, {}, cookie)).status).toBe(303);
    expect(await (await get('/admin/messages/' + id!, auth())).text()).toContain('READ');

    expect((await form('/admin/messages/reply/' + id!, { mode: 'external', reply: 'Replied via phone' }, cookie)).status).toBe(303);
    expect(await (await get('/admin/messages/' + id!, auth())).text()).toContain('MARKED_EXTERNAL');

    expect((await form('/admin/messages/archive/' + id!, {}, cookie)).status).toBe(303);
    expect(await (await get('/admin/messages/' + id!, auth())).text()).toContain('ARCHIVED');

    expect((await form('/admin/messages/delete/' + id!, {}, cookie)).status).toBe(303);
    expect((await get('/admin/messages/' + id!, auth())).status).toBe(404);
  });

  test('Security: SQLi, path traversal, Content-Type, bodyLimit, FK protection & contact rate limit', async () => {
    // SQL injection probes
    expect((await get("/api/faq?page=' OR 1=1--")).status).toBe(200);
    expect(await (await get("/api/faq?page=' OR 1=1--")).json()).toEqual([]);
    expect((await get('/api/team/1%20OR%201=1')).status).toBe(404);
    expect((await get("/admin/messages?q='; DROP TABLE services;--", auth())).status).toBe(200);

    // Path traversal
    expect((await get('/uploads/cms/..%2f..%2f.env')).status).toBe(404);
    expect((await get('/uploads/cms/../../wrangler.jsonc')).status).toBe(404);

    // Unsupported media type & oversized payload
    const wrongType = await fetch(origin + '/api/contact', {
      method: 'POST', headers: { Origin: origin, 'Content-Type': 'text/plain' }, body: 'hello',
    });
    expect(wrongType.status).toBe(415);

    const huge = await postJson('/api/contact', {
      name: 'Big', email: 'big@example.invalid', message: 'A'.repeat(160_000),
    });
    expect(huge.status).toBe(413);

    // Rate limit on /api/contact (5 per 600s per IP)
    const rateIp = `203.0.113.${Math.floor(Math.random() * 200) + 1}`;
    for (let i = 0; i < 5; i++) {
      const r = await postJson('/api/contact', {
        name: 'Rate', email: 'rate@example.invalid', message: `Msg ${i} ${randomUUID()}`,
      }, { 'CF-Connecting-IP': rateIp });
      expect(r.status).toBe(200);
    }
    const blocked = await postJson('/api/contact', {
      name: 'Rate', email: 'rate@example.invalid', message: `Msg 6 ${randomUUID()}`,
    }, { 'CF-Connecting-IP': rateIp });
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('Retry-After')).toBe('600');

    // Clean up rate test inquiries
    const inbox = await (await get('/admin/messages?q=rate@example.invalid', auth())).text();
    for (const m of inbox.matchAll(/\/admin\/messages\/(\d+)/g)) {
      await form('/admin/messages/delete/' + m[1], {}, cookie);
    }
  });

  test('Dynamic WhatsApp management: empty, invalid, valid, and removed states without redeploy', async () => {
    const initialSettings = await (await get('/api/settings')).json() as Record<string, string>;
    const originalWa = initialSettings.whatsapp_number ?? '';
    try {
      const clearRes = await form('/admin/settings/save', { whatsapp_number: '' }, cookie);
      expect(clearRes.status).toBe(303);
      const emptyApi = await (await get('/api/settings')).json() as Record<string, string>;
      expect(emptyApi.whatsapp_number ?? '').toBe('');
      const emptyHtml = await (await get('/contact.html')).text();
      expect(emptyHtml).not.toContain('href="https://wa.me/');
      expect(emptyHtml).toContain('data-tt-wa-hidden="1"');

      for (const bad of ['+94771234567', '94771234567', 'not-a-number', '123']) {
        const badRes = await form('/admin/settings/save', { whatsapp_number: bad }, cookie);
        expect(badRes.status, `expected 400 for ${bad}`).toBe(400);
      }

      const validRes = await form('/admin/settings/save', {
        whatsapp_number: '+81 90 0000 0000',
        whatsapp_message: 'Hello Tech Titans',
      }, cookie);
      expect(validRes.status).toBe(303);
      const validApi = await (await get('/api/settings')).json() as Record<string, string>;
      expect(validApi.whatsapp_number).toBe('+819000000000');
      const validHtml = await (await get('/contact.html')).text();
      expect(validHtml).toContain('href="https://wa.me/819000000000?text=Hello%20Tech%20Titans"');
      expect(validHtml).not.toContain('data-tt-wa-hidden="1"');

      const removeRes = await form('/admin/settings/save', { whatsapp_number: '' }, cookie);
      expect(removeRes.status).toBe(303);
      const removedHtml = await (await get('/contact.html')).text();
      expect(removedHtml).not.toContain('href="https://wa.me/');
      expect(removedHtml).toContain('data-tt-wa-hidden="1"');
    } finally {
      await form('/admin/settings/save', { whatsapp_number: originalWa }, cookie);
    }
  });
});
