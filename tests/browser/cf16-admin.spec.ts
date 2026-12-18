import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('FAQ owner flow confirms deletion in-page and removes the record from D1 and the homepage', async ({ page }) => {
  const question = 'Synthetic FAQ ' + randomUUID();
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error' && /content security policy/i.test(message.text())) errors.push(message.text());
  });
  await page.goto('/admin/login');
  await page.getByLabel('Local admin token').fill(process.env.CF01_TEST_TOKEN!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard$/);
  await page.goto('/admin/faq');
  await page.locator('#question').fill(question);
  await page.locator('#answer').fill('Synthetic answer');
  await page.locator('#page').selectOption('home');
  await page.locator('#publication_status').selectOption('PUBLISHED');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('saved');
  const row = page.getByRole('row').filter({ hasText: question });
  const edit = await row.getByRole('link', { name: 'Edit' }).getAttribute('href');
  expect(await (await page.request.get('/')).text()).toContain(question);
  await row.getByText('Delete', { exact: true }).click();
  await expect(row.getByRole('button', { name: 'Confirm deletion' })).toBeVisible();
  await row.getByRole('button', { name: 'Cancel' }).click();
  await expect(row.getByRole('button', { name: 'Confirm deletion' })).toBeHidden();
  await row.getByText('Delete', { exact: true }).click();
  await row.getByRole('button', { name: 'Confirm deletion' }).click();
  await expect(page.getByRole('status')).toContainText('deleted');
  await expect(row).toHaveCount(0);
  expect((await page.request.get(edit!)).status()).toBe(404);
  expect(await (await page.request.get('/')).text()).not.toContain(question);
  expect(errors).toEqual([]);
});

test('Admin modules fit the viewport and the service editor preserves bilingual lists and previews', async ({ page }, testInfo) => {
  test.setTimeout(65_000);
  await page.goto('/admin/login');
  await page.getByLabel('Local admin token').fill(process.env.CF01_TEST_TOKEN!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard$/);
  const links = await page.locator('.ad-nav a').evaluateAll(items => items.map(item => item.getAttribute('href')!));
  expect(links.length).toBeGreaterThanOrEqual(21);
  if (testInfo.project.name === 'mobile') await page.setViewportSize({ width: 320, height: 568 });
  for (const link of links) {
    const response = await page.goto(link);
    expect(response?.status(), link).toBe(200);
    await expect(page.locator('main')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), link).toBe(true);
    expect(await page.evaluate(() => [...document.querySelectorAll('main .ad-form input:not([type=hidden]), main .ad-form textarea, main .ad-form select')]
      .every(el => el.getBoundingClientRect().right <= innerWidth + 1)), link).toBe(true);
  }
  const marker = randomUUID();
  await page.goto('/admin/services?saved=1');
  await expect(page.getByRole('status')).toHaveCount(0);
  await page.locator('#title').fill(marker);
  await page.locator('#solution_key').fill('test-' + marker);
  await page.locator('#features').fill('Search\nSearch');
  await page.locator('#presentation_ja_capabilities').fill('検索\n検索');
  await page.locator('#image_url').fill('/new-hero-poster.jpg');
  await page.locator('#image_url').blur();
  await expect(page.locator('.ad-preview')).toBeVisible();
  await expect(page.locator('#publication_status')).toHaveValue('DRAFT');
  await page.locator('#publication_status').selectOption('PUBLISHED');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('saved');
  const row = page.getByRole('row').filter({ hasText: marker });
  await row.getByRole('link', { name: 'Edit' }).click();
  await expect(page.locator('#presentation_ja_capabilities')).toHaveValue('検索');
  await expect(page.locator('.ad-preview')).toBeVisible();
  const catalogue = await (await page.request.get('/api/solutions-catalogue')).json();
  expect(catalogue.services).toContainEqual(expect.objectContaining({
    id: 'test-' + marker,
    en: expect.objectContaining({ capabilities: ['Search'] }),
    ja: expect.objectContaining({ capabilities: ['検索'] }),
  }));
  await row.getByText('Delete', { exact: true }).click();
  await row.getByRole('button', { name: 'Confirm deletion' }).click();
  await expect(page.getByRole('status')).toContainText('deleted');
  await expect(row).toHaveCount(0);
});
