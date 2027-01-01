import { randomUUID } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import { editorialCopy } from '../src/services/editorial-copy';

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

describe('M02 & M09: Templates routing, business_start_date boundaries & leadership copy', () => {
  test('leadership and process editorialCopy mappings align between EN and JA', () => {
    const founder = editorialCopy({
      role: 'Founder & CEO',
      bio: 'Founder & CEO of Tech Titans Software Solutions. Passionate full stack developer focused on building modern web applications, business systems, AI-powered solutions, and scalable digital experiences with Japanese precision and Sri Lankan creativity.',
    }, ['role', 'bio']);
    expect(founder.bio).toContain('Founder and CEO');
    expect(founder.bio).not.toContain('CTO');
    expect(founder.bioJa).toContain('創業者');
    expect(founder.bioJa).not.toContain('共同創業者');

    const cto = editorialCopy({
      role: 'Co-Founder & CTO',
      bio: 'Co-Founder and Chief Technology Officer at Tech Titans Software Solutions, leading system architecture, cloud infrastructure, scalable backend engineering, and advanced technology innovation.',
    }, ['role', 'bio']);
    expect(cto.bioJa).toContain('共同創業者');
  });

  test('business_start_date hides missing, invalid, and under-1-year values and shows whole years cleanly in EN/JA', async () => {
    const cookie = await adminCookie();
    expect(cookie).toBeTruthy();

    async function setStartDate(value: string) {
      const res = await fetch(origin + '/admin/settings/save', {
        method: 'POST',
        headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ business_start_date: value }),
        redirect: 'manual',
      });
      return res;
    }

    // Missing -> hidden
    expect((await setStartDate('')).status).toBe(303);
    let stats = await (await fetch(origin + '/api/company-statistics')).json() as { years_of_service: { visible: boolean; value: number | null } };
    expect(stats.years_of_service.visible).toBe(false);
    expect(stats.years_of_service.value).toBeNull();

    // Invalid date -> rejected or hidden
    const invalid = await setStartDate('2026-02-30');
    expect([303, 400]).toContain(invalid.status);

    // Under 1 year (today) -> hidden
    const today = new Date().toISOString().slice(0, 10);
    expect((await setStartDate(today)).status).toBe(303);
    stats = await (await fetch(origin + '/api/company-statistics')).json() as { years_of_service: { visible: boolean; value: number | null } };
    expect(stats.years_of_service.visible).toBe(false);

    // Whole year boundary (2 years ago today) -> visible = true, value = 2
    const twoYearsAgo = `${Number(today.slice(0, 4)) - 2}${today.slice(4)}`;
    expect((await setStartDate(twoYearsAgo)).status).toBe(303);
    stats = await (await fetch(origin + '/api/company-statistics')).json() as { years_of_service: { visible: boolean; value: number | null } };
    expect(stats.years_of_service.visible).toBe(true);
    expect(stats.years_of_service.value).toBe(2);

    // EN view must not display Japanese-only label as visible text
    const aboutEn = await (await fetch(origin + '/about.html?lang=en')).text();
    expect(aboutEn).toContain('>Years of Service</span>');
    expect(aboutEn).not.toContain('>事業年数</span>');
    expect(aboutEn).not.toContain('>年の実務経験</span>');

    // Reset
    await setStartDate('');
  });

  test('/templates handles empty/populated/draft/sitemap cleanly', async () => {
    const cookie = await adminCookie();
    const suffix = randomUUID().slice(0, 8);
    const draftSlug = 'm02-draft-' + suffix;
    const pubSlug = 'm02-pub-' + suffix;

    for (const [slug, status] of [[draftSlug, 'DRAFT'], [pubSlug, 'PUBLISHED']] as const) {
      const res = await fetch(origin + '/admin/templates/save', {
        method: 'POST',
        headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          slug, title: 'T ' + slug, title_ja: 'T ' + slug, category: 'Retail', category_ja: '小売',
          publication_status: status,
        }),
        redirect: 'manual',
      });
      expect(res.status).toBe(303);
    }

    expect((await fetch(origin + '/templates')).status).toBe(200);
    expect((await fetch(origin + '/templates/' + pubSlug)).status).toBe(200);
    expect((await fetch(origin + '/templates/' + draftSlug)).status).toBe(404);

    const sitemap = await (await fetch(origin + '/sitemap.xml')).text();
    expect(sitemap).toContain('/templates/' + pubSlug);
    expect(sitemap).not.toContain('/templates/' + draftSlug);
  });
});
