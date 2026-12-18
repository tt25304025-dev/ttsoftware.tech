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
  const response = await save(page, origin, module + '/save', { active: '1', ...fields });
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

test('Admin publication, updates, bilingual content, associations and existing page slots', async ({ page, baseURL }) => {
  test.setTimeout(65_000);
  const origin = baseURL!;
  const marker = randomUUID().slice(0, 8);
  const first = 'Editorial service ' + marker;
  const second = 'Second service ' + marker;
  const project = 'Editorial project ' + marker;
  const faq = 'Editorial FAQ ' + marker;
  const titleJa = '公開サービス ' + marker;
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const unauthorized = await save(page, origin, 'services/related/1', { projects: '1' });
  expect(unauthorized.headers().location).toBe('/admin/login');
  await authenticate(page);
  const created: [string, string][] = [];
  try {
    const serviceId = await create(page, origin, 'services', first, {
      title: first, title_ja: titleJa, description: 'Initial overview', description_ja: '日本語の概要',
      publication_status: 'DRAFT', display_order: '20', slug: 'fixture-' + marker, category_code: 'web-mobile',
    });
    created.push(['services', serviceId]);
    const secondId = await create(page, origin, 'services', second, {
      title: second, publication_status: 'PUBLISHED', display_order: '10',
    });
    created.push(['services', secondId]);
    const projectId = await create(page, origin, 'projects', project, {
      title: project, title_ja: '社内テスト製品', publication_status: 'PUBLISHED', project_type: 'INTERNAL_PRODUCT',
      card_summary: 'Public summary', image_url: '/new-hero-poster.jpg', live_url: 'https://example.invalid/project',
    });
    created.push(['projects', projectId]);
    const faqId = await create(page, origin, 'faq', faq, {
      question: faq, question_ja: 'よくある質問', answer: 'Verified answer', answer_ja: '検証済みの回答',
      page: 'solutions', publication_status: 'PUBLISHED',
    });
    created.push(['faq', faqId]);
    await page.goto('/solutions.html');
    await expect(page.locator('.tt-sol-service-card')).toHaveCount(1);
    await expect(page.getByText(first, { exact: true })).toHaveCount(0);

    expect((await save(page, origin, 'services/related/' + serviceId, { projects: projectId })).status()).toBe(303);
    expect((await save(page, origin, 'services/save', {
      id: serviceId, publication_status: 'PUBLISHED', display_order: '5', category_code: 'cloud',
      card_summary: 'Literal <b>content</b>', image_url: '/new-hero-poster.jpg',
    })).status()).toBe(303);
    const rejected = await save(page, origin, 'projects/save', { id: projectId, live_url: 'javascript:alert(1)' });
    expect(rejected.status()).toBe(400);
    await page.goto('/solutions.html');
    const cards = page.locator('.tt-sol-service-card');
    await expect(cards).toHaveCount(2);
    await expect(cards.first()).toContainText(first);
    await expect(cards.first().locator('.tt-sol-service-card__summary')).toHaveText('Literal <b>content</b>');
    expect(await cards.first().locator('b').count()).toBe(0);
    await cards.first().locator('.tt-sol-service-card__trigger').click();
    await expect(cards.first().locator('.tt-sol-service-panel__img')).toHaveAttribute('src', '/new-hero-poster.jpg');
    await cards.first().getByRole('link', { name: project }).click();
    const modal = page.locator('#tt-sol-project-modal');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Internal Product');
    await expect(modal).toContainText(project);
    await page.keyboard.press('Escape');
    const originalNode = await cards.first().elementHandle();
    await page.locator('.tt-lang-btn[data-lang="ja"]:visible').first().click();
    await expect(cards.first().locator('.tt-sol-service-card__title')).toHaveText(titleJa);
    expect(await originalNode!.evaluate(node => node.isConnected)).toBe(true);
    await expect(page.getByText('よくある質問', { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await expect(cards.first().locator('.tt-sol-service-card__title')).toHaveText(titleJa);

    expect((await save(page, origin, 'projects/save', { id: projectId, publication_status: 'DRAFT' })).status()).toBe(303);
    expect((await save(page, origin, 'services/save', { id: serviceId, title_ja: titleJa + '更新', category_code: 'ai' })).status()).toBe(303);
    await page.reload();
    await expect(cards.first().locator('.tt-sol-service-card__title')).toHaveText(titleJa + '更新');
    const published = await (await page.request.get('/api/solutions-catalogue')).json();
    expect(published.services[0].legacyCategories).toEqual(['ai']);
    expect(published.services[0].relatedProjects).toEqual([]);
    expect(published.projects).toEqual([]);
    expect((await save(page, origin, 'services/save', { id: serviceId, publication_status: 'DRAFT' })).status()).toBe(303);
    await page.reload();
    await expect(cards).toHaveCount(1);
    await expect(page.getByText(titleJa + '更新', { exact: true })).toHaveCount(0);
    expect((await save(page, origin, 'services/related/' + serviceId, {})).status()).toBe(303);
    expect((await save(page, origin, 'services/delete/' + serviceId, {})).status()).toBe(303);
    expect((await page.request.get('/admin/services/edit/' + serviceId)).status()).toBe(404);
    created.splice(created.findIndex(([module, id]) => module === 'services' && id === serviceId), 1);

    const hero = 'Editorial hero ' + marker;
    const heroId = await create(page, origin, 'hero', hero, {
      page: 'home', title: hero, title_ja: 'ホーム見出し ' + marker,
      title_highlight: 'Editable highlight', background_video: '/new.mp4',
    });
    created.push(['hero', heroId]);
    const name = 'Editorial team ' + marker;
    const memberId = await create(page, origin, 'team', name, { name, role: 'Fixture role', role_ja: '役割' });
    created.push(['team', memberId]);
    const nav = 'Editorial navigation ' + marker;
    const navId = await create(page, origin, 'navbar', nav, {
      label: nav, label_ja: '公開ナビゲーション', menu_slot: 'about', url: '/about.html#editorial',
    });
    created.push(['navbar', navId]);
    const step = 'Editorial step ' + marker;
    const stepId = await create(page, origin, 'process', step, {
      title: step, title_ja: '工程の編集', description_ja: '日本語の説明', step_number: '1', display_order: '1',
    });
    created.push(['process', stepId]);
    const budget = 'Editorial budget ' + marker;
    const budgetId = await create(page, origin, 'budget-ranges', budget, { label: budget, range_type: 'NOT_SURE' });
    created.push(['budget-ranges', budgetId]);
    expect((await save(page, origin, 'seo/save', { seo_solutions_title: 'Editorial SEO ' + marker })).status()).toBe(303);
    expect((await save(page, origin, 'footer/save', { footer_copyright: 'Editorial footer ' + marker })).status()).toBe(303);

    await page.goto('/');
    await expect(page.locator('#hero-text-left')).toHaveText('ホーム見出し ' + marker);
    await expect(page.locator('.tt-hero-bg-video')).toHaveAttribute('src', 'new.mp4');
    await page.goto('/about.html');
    await expect(page.locator('.ab-founder-name').filter({ hasText: name })).toHaveCount(1);
    await expect(page.locator('.ab-founder-role').filter({ hasText: '役割' })).toHaveCount(1);
    await expect(page.locator('#tt-nav a[href="/about.html#editorial"]')).toHaveText('公開ナビゲーション');
    expect((await save(page, origin, 'team/save', { id: memberId, public_visible: '0' })).status()).toBe(303);
    await page.reload();
    await expect(page.getByText(name, { exact: true })).toHaveCount(0);
    expect((await page.request.get('/api/team/' + memberId)).status()).toBe(404);
    await page.goto('/process.html');
    await expect(page.locator('.pr-tl-card h3').first()).toHaveText('工程の編集');
    await page.goto('/contact.html');
    await expect(page.locator('#ct-budget option[value="' + budget + '"]')).toHaveCount(1);
    await page.goto('/solutions.html');
    await expect(page).toHaveTitle('Editorial SEO ' + marker);
    await expect(page.locator('.tt-footer-bottom > p').first()).toHaveText('Editorial footer ' + marker);
    expect(errors).toEqual([]);
  } finally {
    for (const [module, id] of created.filter(([module]) => module === 'services')) {
      await save(page, origin, module + '/related/' + id, {});
    }
    for (const [module, id] of created.reverse()) await save(page, origin, module + '/delete/' + id, {});
    await save(page, origin, 'seo/save', { seo_solutions_title: '' });
    await save(page, origin, 'footer/save', { footer_copyright: '' });
  }
});

test('slow and failed catalogue calls do not expose static or stale publication content', async ({ page }) => {
  let release: () => void;
  const wait = new Promise<void>(resolve => { release = resolve; });
  let calls = 0;
  await page.route('**/api/solutions-catalogue', async route => {
    calls++;
    await wait;
    return route.fulfill({ json: { services: [{
      id: 'slow-fixture', en: { title: 'English fixture' }, ja: { title: '日本語の検証' },
    }], projects: [], faqs: [] } });
  });
  await page.goto('/solutions.html', { waitUntil: 'domcontentloaded' });
  await page.locator('.tt-lang-btn[data-lang="ja"]:visible').first().click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await expect(page.locator('.tt-sol-service-card')).toHaveCount(0);
  release!();
  await expect(page.locator('.tt-sol-service-card__title')).toHaveText('日本語の検証');
  expect(calls).toBe(1);
  expect(await page.evaluate(() => performance.getEntriesByType('navigation').length)).toBe(1);
  await page.unroute('**/api/solutions-catalogue');
  await page.route('**/api/solutions-catalogue', route => route.fulfill({ status: 503, json: { message: 'Unavailable' } }));
  await page.reload();
  await expect(page.locator('#our-services')).toBeAttached();
  await expect(page.locator('.tt-sol-service-card')).toHaveCount(0);
  await expect(page.locator('.tt-sol-project-card__action')).toHaveCount(0);
});
