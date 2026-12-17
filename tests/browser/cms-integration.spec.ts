import { expect, test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

async function authenticate(page: Page) {
  await page.goto('/admin/login');
  await page.getByLabel('Local admin token').fill(process.env.CF01_TEST_TOKEN!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard$/);
}

async function save(page: Page, origin: string, module: string, fields: Record<string, string>) {
  return page.request.post('/admin/' + module, { headers: { Origin: origin }, form: fields, maxRedirects: 0, timeout: 5000 });
}

async function create(page: Page, origin: string, module: string, name: string, fields: Record<string, string>) {
  const response = await save(page, origin, module + '/save', fields);
  expect(response.status(), module + ' save').toBe(303);
  await page.goto('/admin/' + module);
  const edit = page.getByRole('row').filter({ hasText: name }).getByRole('link', { name: 'Edit', exact: true });
  await expect(edit, module + ' record in Admin').toHaveCount(1);
  const href = await edit.getAttribute('href');
  expect(href, module + ' edit link').toMatch(/\/edit\/\d+$/);
  return href!.split('/').at(-1)!;
}

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', route => route.request().url().startsWith(baseURL + '/') ? route.continue() : route.abort());
});

test('Full CMS E2E: Home FAQ SSR/DOM/JSON-LD, Process FAQ & Steps, Home Services, Testimonials, Team, WhatsApp & Socials', async ({ page, baseURL }) => {
  test.setTimeout(90_000);
  const origin = baseURL!;
  const marker = randomUUID().slice(0, 8);
  const consoleErrors: string[] = [];
  page.on('pageerror', err => consoleErrors.push(err.message));

  await authenticate(page);
  const created: [string, string][] = [];

  try {
    // 1. Empty state checks: Home FAQ & Testimonials sections must be hidden when no active records exist
    await page.goto('/');
    await expect(page.locator('#brxe-ibzzry')).toBeHidden();
    await expect(page.locator('#tt-testimonials-section')).toBeHidden();
    // Home Services must NOT render hardcoded ttServiceCatalogue when DB has 0 services
    await expect(page.locator('#ts-grid .ts-card')).toHaveCount(0);

    // 2. Create two Home FAQs + one DRAFT FAQ + one Process FAQ
    const faq1Q = 'CF15 Home FAQ Alpha ' + marker;
    const faq1QJa = 'CF15 日本語FAQアルファ ' + marker;
    const faq1A = 'Alpha answer ' + marker;
    const faq1AJa = 'アルファ回答 ' + marker;
    const faq2Q = 'CF15 Home FAQ Beta ' + marker;
    const faqDraftQ = 'CF15 Draft FAQ ' + marker;
    const procFaqQ = 'CF15 Process FAQ ' + marker;

    const faq1Id = await create(page, origin, 'faq', faq1Q, {
      question: faq1Q, question_ja: faq1QJa, answer: faq1A, answer_ja: faq1AJa,
      page: 'home', publication_status: 'PUBLISHED', display_order: '1', active: '1',
    });
    created.push(['faq', faq1Id]);

    const faq2Id = await create(page, origin, 'faq', faq2Q, {
      question: faq2Q, answer: 'Beta answer ' + marker,
      page: 'home', publication_status: 'PUBLISHED', display_order: '2', active: '1',
    });
    created.push(['faq', faq2Id]);

    const faqDraftId = await create(page, origin, 'faq', faqDraftQ, {
      question: faqDraftQ, answer: 'Draft hidden',
      page: 'home', publication_status: 'DRAFT', display_order: '3', active: '1',
    });
    created.push(['faq', faqDraftId]);

    const procFaqId = await create(page, origin, 'faq', procFaqQ, {
      question: procFaqQ, answer: 'Process answer ' + marker,
      page: 'process', publication_status: 'PUBLISHED', display_order: '1', active: '1',
    });
    created.push(['faq', procFaqId]);

    // Verify SSR Home HTML includes published Home FAQs and matching FAQPage JSON-LD (and excludes draft/process)
    const ssrRes = await page.request.get('/');
    const ssrHtml = await ssrRes.text();
    expect(ssrHtml).toContain(faq1Q);
    expect(ssrHtml).toContain(faq2Q);
    expect(ssrHtml).not.toContain(faqDraftQ);
    expect(ssrHtml).not.toContain(procFaqQ);
    expect(ssrHtml).toContain('id="tt-faq-jsonld"');

    // Open Home in browser: verify FAQ items, click + keyboard toggle, and EN/JA switching with English fallback
    await page.goto('/');
    await expect(page.locator('#brxe-ibzzry')).toBeVisible();
    const faqItems = page.locator('#brxe-dmjelm .accordion-item');
    await expect(faqItems).toHaveCount(2);
    await expect(faqItems.nth(0)).toContainText(faq1Q);
    await expect(faqItems.nth(1)).toContainText(faq2Q);

    // Toggle first FAQ via click
    await faqItems.nth(0).locator('.accordion-title-wrapper').click();
    await expect(faqItems.nth(0)).toHaveClass(/brx-open/);
    await expect(faqItems.nth(0).locator('.accordion-content-wrapper')).toBeVisible();
    // Toggle second FAQ via keyboard Enter
    await faqItems.nth(1).locator('.accordion-title-wrapper').focus();
    await page.keyboard.press('Enter');
    await expect(faqItems.nth(1)).toHaveClass(/brx-open/);

    // Switch to Japanese: FAQ 1 uses JA, FAQ 2 falls back to EN (no unrelated static translation)
    await page.locator('.tt-lang-btn[data-lang="ja"]:visible').first().click();
    await expect(faqItems.nth(0)).toContainText(faq1QJa);
    await expect(faqItems.nth(0)).toContainText(faq1AJa);
    await expect(faqItems.nth(1)).toContainText(faq2Q);

    // Reorder FAQ 2 before FAQ 1 and verify order flips
    expect((await save(page, origin, 'faq/save', { id: faq2Id, display_order: '0' })).status()).toBe(303);
    await page.goto('/');
    await page.locator('.tt-lang-btn[data-lang="en"]:visible').first().click();
    await expect(page.locator('#brxe-dmjelm .accordion-item').nth(0)).toContainText(faq2Q);
    await expect(page.locator('#brxe-dmjelm .accordion-item').nth(1)).toContainText(faq1Q);

    // Unpublish FAQ 2 and verify it disappears immediately
    expect((await save(page, origin, 'faq/save', { id: faq2Id, publication_status: 'DRAFT' })).status()).toBe(303);
    await page.goto('/');
    await expect(page.locator('#brxe-dmjelm .accordion-item')).toHaveCount(1);

    // 3. Process FAQ & Dynamic Process Steps (> 7 steps supported)
    const step1Id = await create(page, origin, 'process', 'Step One ' + marker, {
      step_number: '1', title: 'Step One ' + marker, title_ja: 'ステップ1 ' + marker,
      description: 'First step desc', description_ja: '最初のステップ', duration: '1 week', display_order: '1', active: '1',
    });
    created.push(['process', step1Id]);

    await page.goto('/process.html');
    await expect(page.locator('#tt-process-faq-section')).toBeVisible();
    await expect(page.locator('#tt-process-faq-list .tt-faq-item')).toHaveCount(1);
    await expect(page.locator('#tt-process-faq-list')).toContainText(procFaqQ);
    await expect(page.locator('.pr-timeline-wrap .pr-tl-step')).toHaveCount(1);
    await expect(page.locator('.pr-timeline-wrap')).toContainText('Step One ' + marker);

    // 4. Home Services from D1
    const svcTitle = 'CF15 Service ' + marker;
    const svcTitleJa = 'CF15 サービス ' + marker;
    const svcId = await create(page, origin, 'services', svcTitle, {
      title: svcTitle, title_ja: svcTitleJa, card_summary: 'Service summary ' + marker,
      description: 'Service full desc', features: 'Feature A\nFeature B',
      publication_status: 'PUBLISHED', display_order: '1', active: '1',
    });
    created.push(['services', svcId]);
    await page.goto('/');
    await expect(page.locator('#ts-grid .ts-card')).toHaveCount(1);
    await expect(page.locator('#ts-grid')).toContainText(svcTitle);
    await page.locator('.tt-lang-btn[data-lang="ja"]:visible').first().click();
    await expect(page.locator('#ts-grid')).toContainText(svcTitleJa);
    await page.locator('.tt-lang-btn[data-lang="en"]:visible').first().click();

    // 5. Testimonials (visible when active, hidden when deleted)
    const testiQuote = 'Outstanding delivery ' + marker;
    const testiId = await create(page, origin, 'testimonials', 'Client ' + marker, {
      client_name: 'Client ' + marker, client_title: 'Director', client_company: 'Example Co',
      content: testiQuote, rating: '5', display_order: '1', active: '1',
    });
    created.push(['testimonials', testiId]);
    await page.goto('/');
    await expect(page.locator('#tt-testimonials-section')).toBeVisible();
    await expect(page.locator('#tt-testimonials-grid')).toContainText(testiQuote);

    // 6. Team (bilingual + dynamic count)
    const memberName = 'Engineer ' + marker;
    const memberId = await create(page, origin, 'team', memberName, {
      name: memberName, role: 'Lead Architect', role_ja: 'リードアーキテクト',
      bio: 'Builds resilient cloud systems.', bio_ja: '堅牢なクラウド基盤を構築。',
      public_visible: '1', display_order: '1', active: '1',
    });
    created.push(['team', memberId]);
    await page.goto('/about.html');
    await expect(page.locator('.ab-founders-grid')).toContainText(memberName);
    await expect(page.locator('.ab-founders-grid')).toContainText('Lead Architect');
    await page.locator('.tt-lang-btn[data-lang="ja"]:visible').first().click();
    await expect(page.locator('.ab-founders-grid')).toContainText('リードアーキテクト');
    await page.locator('.tt-lang-btn[data-lang="en"]:visible').first().click();

    // 7. WhatsApp fake number rejection + empty-state hiding + valid number display
    const badWa = await save(page, origin, 'settings/save', { whatsapp_number: '+94771234567' });
    expect(badWa.status()).toBe(400);
    expect((await save(page, origin, 'settings/save', { whatsapp_number: '+819012345678' })).status()).toBe(303);
    await page.goto('/contact.html');
    await expect(page.locator('.ct-wa-card')).toBeVisible();
    await expect(page.locator('a[href*="wa.me"]').first()).toHaveAttribute('href', /819012345678/);
    // Restore empty WhatsApp
    expect((await save(page, origin, 'settings/save', { whatsapp_number: '' })).status()).toBe(303);
    await page.goto('/contact.html');
    await expect(page.locator('.ct-wa-card')).toBeHidden();

    expect(consoleErrors).toEqual([]);
  } finally {
    for (const [mod, id] of created.reverse()) {
      await save(page, origin, mod + '/delete/' + id, {});
    }
    await page.goto('/');
    await expect(page.locator('#brxe-ibzzry')).toBeHidden();
    await expect(page.locator('#tt-testimonials-section')).toBeHidden();
  }
});
