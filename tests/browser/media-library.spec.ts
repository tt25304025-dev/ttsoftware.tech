import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('upload and reuse an image without losing form edits', async ({ page }) => {
  const title = 'Synthetic draft ' + randomUUID();
  const name = randomUUID() + '.png';
  await page.goto('/admin/login');
  await page.getByLabel('Local admin token').fill(process.env.CF01_TEST_TOKEN!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard$/);
  await page.goto('/admin/services');
  await page.locator('#title').fill(title);
  const picker = page.locator('[data-media-picker]').filter({ has: page.locator('#image_url') });
  await picker.getByText('Upload image', { exact: true }).click();
  await picker.locator('input[type=file]').setInputFiles({
    name, mimeType: 'image/png',
    buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64'),
  });
  await expect(picker.locator('img')).toBeVisible();
  await picker.getByRole('button', { name: 'Upload', exact: true }).click();
  await expect(page.locator('#image_url')).toHaveValue(/^\/uploads\/cms\//);
  const url = await page.locator('#image_url').inputValue();
  await expect(page.locator('#title')).toHaveValue(title);
  await picker.getByRole('button', { name: 'Remove image' }).click();
  await picker.getByRole('button', { name: 'Media Library', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('searchbox').fill(name);
  await dialog.getByRole('button', { name: 'Search', exact: true }).click();
  await dialog.getByRole('button', { name, exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('#image_url')).toHaveValue(url);
  await page.locator('#publication_status').selectOption('DRAFT');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Changes saved.', { exact: false })).toBeVisible();
  const row = page.getByRole('row').filter({ hasText: title });
  await row.getByText('Delete', { exact: true }).click();
  await row.getByRole('button', { name: 'Confirm deletion' }).click();
  await expect(row).toHaveCount(0);
  const media = await (await page.request.get('/api/admin/media?q=' + name)).json();
  const id = media.records[0].id;
  expect((await page.request.post('/admin/media/delete/' + id, {
    headers: { Origin: new URL(page.url()).origin }, form: {}, maxRedirects: 0,
  })).status()).toBe(303);
});
