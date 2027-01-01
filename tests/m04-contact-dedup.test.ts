import { randomUUID } from 'node:crypto';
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

async function postContact(body: Record<string, unknown>, ip: string) {
  return fetch(origin + '/api/contact', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
    body: JSON.stringify(body),
  });
}

describe('M04: Contact inquiry deduplication per template intent', () => {
  test('preserves distinct template/general inquiries while deduplicating identical template retries', async () => {
    const cookie = await adminCookie();
    expect(cookie).toBeTruthy();

    const suffix = randomUUID().slice(0, 8);
    const slugA = 'dedup-a-' + suffix;
    const slugB = 'dedup-b-' + suffix;
    const slugDraft = 'dedup-draft-' + suffix;

    for (const [slug, title, titleJa, status] of [
      [slugA, 'Template Alpha ' + suffix, 'テンプレートA ' + suffix, 'PUBLISHED'],
      [slugB, 'Template Beta ' + suffix, 'テンプレートB ' + suffix, 'PUBLISHED'],
      [slugDraft, 'Secret Draft ' + suffix, '下書き ' + suffix, 'DRAFT'],
    ]) {
      const save = await fetch(origin + '/admin/templates/save', {
        method: 'POST',
        headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          slug, title, title_ja: titleJa, category: 'Business', category_ja: 'ビジネス',
          publication_status: status,
        }),
        redirect: 'manual',
      });
      expect(save.status).toBe(303);
    }

    const email = `dedup-${suffix}@example.invalid`;
    const msg = `Inquiry message ${suffix}`;

    // 1. Same sender, message and published A twice within 120s -> 1 record
    const ip1 = `198.51.100.${Math.floor(Math.random() * 200) + 1}`;
    const rA1 = await postContact({ name: 'User', email, message: msg, templateSlug: slugA, templateLocale: 'en' }, ip1);
    expect(rA1.status).toBe(200);
    expect((await rA1.json() as { message: string }).message).not.toContain('already');

    const rA2 = await postContact({ name: 'User', email, message: msg, templateSlug: slugA, templateLocale: 'en' }, ip1);
    expect(rA2.status).toBe(200);
    expect((await rA2.json() as { message: string }).message).toContain('already');

    // 2. Same A retried in another language (ja) -> still 1 record, retains original 'en' snapshot
    const rAJa = await postContact({ name: 'User', email, message: msg, templateSlug: slugA, templateLocale: 'ja' }, ip1);
    expect(rAJa.status).toBe(200);
    expect((await rAJa.json() as { message: string }).message).toContain('already');

    // 3. Same sender and message for published B within 10s -> 2nd record created for B
    const rB = await postContact({ name: 'User', email, message: msg, templateSlug: slugB, templateLocale: 'en' }, ip1);
    expect(rB.status).toBe(200);
    expect((await rB.json() as { message: string }).message).not.toContain('already');

    // 4. General inquiry (no template) with same sender and message -> 3rd record created
    const rGen = await postContact({ name: 'User', email, message: msg }, ip1);
    expect(rGen.status).toBe(200);
    expect((await rGen.json() as { message: string }).message).not.toContain('already');

    // 5. Verify inbox contains exactly 3 records for this email: A (en), B (en), and general
    const inbox = await (await fetch(origin + '/admin/messages?q=' + encodeURIComponent(email), {
      headers: { Cookie: cookie },
    })).text();
    const ids = [...inbox.matchAll(/\/admin\/messages\/(\d+)/g)].map(m => m[1]);
    expect(ids).toHaveLength(3);

    const details = await Promise.all(ids.map(async id =>
      (await fetch(origin + '/admin/messages/' + id, { headers: { Cookie: cookie } })).text()
    ));
    expect(details.filter(d => d.includes('Template Alpha ' + suffix))).toHaveLength(1);
    expect(details.filter(d => d.includes('Template Beta ' + suffix))).toHaveLength(1);
    expect(details.some(d => d.includes('テンプレートA'))).toBe(false);

    // 6. Draft/missing template -> safe fallback to general inquiry, templateUnavailable: true, no draft title leaked
    const ip2 = `198.51.100.${Math.floor(Math.random() * 200) + 1}`;
    const rDraft = await postContact({ name: 'User', email: `draft-${suffix}@example.invalid`, message: 'Draft test ' + suffix, templateSlug: slugDraft }, ip2);
    expect(rDraft.status).toBe(200);
    const draftJson = await rDraft.json() as { success: boolean; templateUnavailable?: boolean };
    expect(draftJson.success).toBe(true);
    expect(draftJson.templateUnavailable).toBe(true);
  });
});
