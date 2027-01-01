import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

async function createSampleWebm(page: import('@playwright/test').Page) {
  return page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 100;
    const ctx = canvas.getContext('2d')!;
    const stream = canvas.captureStream(15);
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks: Blob[] = [];
    recorder.ondataavailable = event => chunks.push(event.data);
    const done = new Promise<void>(resolve => { recorder.onstop = () => resolve(); });
    recorder.start();
    for (const [i, color] of ['#0e7490', '#1d4ed8', '#047857', '#b45309'].entries()) {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 160, 100);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(20 + i * 24, 25, 36, 50);
      await new Promise(resolve => setTimeout(resolve, 90));
    }
    recorder.stop();
    await done;
    stream.getTracks().forEach(t => t.stop());
    return Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer()));
  });
}

test('Admin video upload auto-generates poster, live card preview, and publishes to /templates', async ({ page, baseURL }) => {
  const origin = baseURL!;
  await page.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());

  await page.goto('/admin/login');
  await page.getByLabel('Local admin token').fill(process.env.CF01_TEST_TOKEN!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard$/);

  await page.goto('/admin/templates');
  const slug = 'e2e-demo-' + randomUUID().slice(0, 8);
  await page.locator('#slug').fill(slug);
  await page.locator('#title').fill('Showcase Bistro ' + slug);
  await page.locator('#title_ja').fill('ショーケースビストロ');
  await page.locator('#category').fill('Restaurant');
  await page.locator('#category_ja').fill('レストラン');
  await page.locator('#demo_url').fill('https://demo.ttsoftware.tech/restaurant-01/');

  const webmBytes = await createSampleWebm(page);
  const videoPicker = page.locator('[data-video-picker][data-video-field="preview_video_url"]');
  await videoPicker.locator('details').evaluate(el => { (el as HTMLDetailsElement).open = true; });
  await videoPicker.locator('input[type="file"]').setInputFiles({
    name: 'bistro-preview.webm',
    mimeType: 'video/webm',
    buffer: Buffer.from(webmBytes),
  });
  await videoPicker.locator('[data-video-upload]').click();

  await expect(page.locator('#preview_video_url')).toHaveValue(/^\/uploads\/cms\/.+\.webm$/);
  await expect(page.locator('#poster_url')).toHaveValue(/^\/uploads\/cms\/.+\.jpg$/, { timeout: 15000 });

  const liveCard = page.locator('#ad-template-preview');
  await expect(liveCard).toContainText('Showcase Bistro ' + slug);
  await expect(liveCard.locator('[data-preview-poster]')).toBeVisible();

  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/templates\?notice=/);

  await page.goto('/templates?lang=en&q=' + slug);
  const card = page.locator('.cards .card').first();
  await expect(card.locator('.card-title a')).toHaveAttribute('href', 'https://demo.ttsoftware.tech/restaurant-01/');
  await expect(card.locator('.card-title a')).toHaveAttribute('target', '_blank');
  await expect(card.locator('.preview-link')).toHaveAttribute('href', 'https://demo.ttsoftware.tech/restaurant-01/');
  await expect(card.locator('.preview-screen img')).toBeVisible();

  // Toggle playback button without navigating to demo
  const toggle = card.locator('button.motion-toggle');
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(page).toHaveURL(new RegExp('/templates\\?lang=en&q=' + slug));

  // Responsive check: no horizontal overflow
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);

  // Replace video & poster in Admin UI, test failed upload preservation, archive -> restore as draft -> republish
  await page.goto('/admin/templates?q=' + slug);
  await page.getByRole('link', { name: 'Edit' }).first().click();
  const originalVideo = await page.locator('#preview_video_url').inputValue();
  const originalPoster = await page.locator('#poster_url').inputValue();

  // Failed upload must preserve existing working media
  await page.route('**/api/admin/media/upload', route =>
    route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'Simulated upload failure' }) })
  );
  await videoPicker.locator('details').evaluate(el => { (el as HTMLDetailsElement).open = true; });
  await videoPicker.locator('input[type="file"]').setInputFiles({
    name: 'failed-clip.webm',
    mimeType: 'video/webm',
    buffer: Buffer.from(webmBytes),
  });
  await videoPicker.locator('[data-video-upload]').click();
  await expect(videoPicker.locator('[data-video-status]')).toContainText('Previous media and draft fields were preserved');
  await expect(page.locator('#preview_video_url')).toHaveValue(originalVideo);
  await expect(page.locator('#poster_url')).toHaveValue(originalPoster);
  await page.unroute('**/api/admin/media/upload');

  // Replace video and manually replace poster
  await videoPicker.locator('input[type="file"]').setInputFiles({
    name: 'replaced-clip.webm',
    mimeType: 'video/webm',
    buffer: Buffer.from(webmBytes),
  });
  await videoPicker.locator('[data-video-upload]').click();
  await expect(page.locator('#preview_video_url')).not.toHaveValue(originalVideo);
  const replacedVideo = await page.locator('#preview_video_url').inputValue();

  const posterPicker = page.locator('[data-media-picker]').first();
  await posterPicker.locator('details').evaluate(el => { (el as HTMLDetailsElement).open = true; });
  const pngBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64'
  );
  await posterPicker.locator('input[type="file"]').setInputFiles({
    name: 'replaced-poster.png',
    mimeType: 'image/png',
    buffer: pngBytes,
  });
  await posterPicker.locator('[data-media-upload]').click();
  await expect(page.locator('#poster_url')).toHaveValue(/^\/uploads\/cms\/.+\.png$/);
  const replacedPoster = await page.locator('#poster_url').inputValue();

  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/templates\?notice=/);

  // Normal reload on /templates shows replaced video & poster
  await page.goto('/templates?lang=en&q=' + slug);
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('.cards .card').first().locator('video')).toHaveAttribute('data-source', replacedVideo);
  await expect(page.locator('.cards .card').first().locator('.preview-screen img')).toHaveAttribute('src', replacedPoster);

  // Archive -> hidden/404 -> Restore as draft -> still private/404 -> Republish -> visible again
  await page.goto('/admin/templates?q=' + slug);
  await page.getByRole('button', { name: 'Archive' }).first().click();
  await expect(page).toHaveURL(/\/admin\/templates\?notice=/);
  expect((await page.request.get('/templates/' + slug)).status()).toBe(404);

  await page.goto('/admin/templates?status=ARCHIVED&q=' + slug);
  await page.getByRole('button', { name: 'Restore as draft' }).first().click();
  await expect(page).toHaveURL(/\/admin\/templates\?notice=/);
  expect((await page.request.get('/templates/' + slug)).status()).toBe(404);

  await page.goto('/admin/templates?status=DRAFT&q=' + slug);
  await page.getByRole('link', { name: 'Edit' }).first().click();
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/templates\?notice=/);
  expect((await page.request.get('/templates/' + slug)).status()).toBe(200);
});

test('5x Home -> Templates -> demo -> return -> details -> Contact journey & responsive EN/JA check', async ({ page, baseURL }) => {
  const origin = baseURL!;
  await page.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());

  await page.goto('/admin/login');
  await page.getByLabel('Local admin token').fill(process.env.CF01_TEST_TOKEN!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard$/);

  const slug = 'journey-' + randomUUID().slice(0, 8);
  const save = await page.request.post('/admin/templates/save', {
    headers: { Origin: origin },
    maxRedirects: 0,
    form: {
      slug,
      title: 'Journey Bistro ' + slug,
      title_ja: 'ジャーニービストロ ' + slug,
      category: 'Restaurant',
      category_ja: 'レストラン',
      demo_url: 'https://demo.ttsoftware.tech/restaurant-01/',
      publication_status: 'PUBLISHED',
      featured: '1',
    },
  });
  expect(save.status()).toBe(303);

  for (let i = 0; i < 5; i++) {
    await page.goto('/?lang=en');
    await page.goto('/templates?lang=en&q=' + slug);
    const card = page.locator('.cards .card').first();
    await expect(card.locator('.preview-link')).toHaveAttribute('href', 'https://demo.ttsoftware.tech/restaurant-01/');
    await card.getByRole('link', { name: /View details:/ }).click();
    await expect(page).toHaveURL(new RegExp('/templates/' + slug + '\\?lang=en'));
    await page.getByRole('link', { name: 'Request this template' }).click();
    await expect(page).toHaveURL(new RegExp('/contact\\.html\\?lang=en&template=' + slug));
    await expect(page.locator('.ct-template-summary')).toContainText('Journey Bistro ' + slug);
  }

  for (const vp of [
    { width: 360, height: 740 },
    { width: 667, height: 375 },
    { width: 768, height: 1024 },
    { width: 1440, height: 950 },
  ]) {
    await page.setViewportSize(vp);
    for (const lang of ['en', 'ja']) {
      await page.goto(`/templates?lang=${lang}`);
      const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(hasOverflow, `Overflow at ${vp.width}x${vp.height} (${lang})`).toBe(false);
    }
  }
});
