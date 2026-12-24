import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

test('Templates live filtering, device preview, motion and contact handoff', async ({ page, baseURL, isMobile }) => {
  const origin = baseURL!;
  await page.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/admin/login');
  await page.getByLabel('Local admin token').fill(process.env.CF01_TEST_TOKEN!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard$/);

  const webm = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 48;
    const context = canvas.getContext('2d')!;
    const stream = canvas.captureStream(15);
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks: Blob[] = [];
    recorder.ondataavailable = event => chunks.push(event.data);
    const finished = new Promise<void>(resolve => { recorder.onstop = () => resolve(); });
    recorder.start();
    for (const color of ['#104060', '#286078', '#3890a0', '#2890b0']) {
      context.fillStyle = color;
      context.fillRect(0, 0, 64, 48);
      await new Promise(resolve => setTimeout(resolve, 90));
    }
    recorder.stop();
    await finished;
    stream.getTracks().forEach(track => track.stop());
    return Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer()));
  });
  const media = await page.request.post('/api/admin/media/upload', { headers: { Origin: origin },
    multipart: { file: { name: 'preview.webm', mimeType: 'video/webm', buffer: Buffer.from(webm) } },
  });
  expect(media.status()).toBe(200);
  const { url } = await media.json() as { url: string };
  const slug = 'motion-' + randomUUID();
  const save = await page.request.post('/admin/templates/save', { headers: { Origin: origin },
    maxRedirects: 0, form: { slug, title: 'Motion Studio ' + slug, title_ja: 'モーションスタジオ',
      category: slug, category_ja: 'デザイン', publication_status: 'PUBLISHED',
      preview_video_url: url, mobile_video_url: url },
  });
  expect(save.status()).toBe(303);

  await page.goto('/templates?lang=en');
  const results = page.locator('#template-results');
  await page.getByRole('searchbox', { name: 'Search templates' }).fill('no-match-' + slug);
  await expect(results).toContainText('No templates match');
  await page.getByRole('searchbox', { name: 'Search templates' }).fill(slug);
  await page.getByRole('combobox', { name: 'Category' }).selectOption(slug);
  await expect(results.getByRole('link', { name: /View details: Motion Studio/ })).toHaveCount(1);
  await expect.poll(() => new URL(page.url()).searchParams.get('category')).toBe(slug);
  await results.getByRole('link', { name: /View details: Motion Studio/ }).click();

  const desktop = page.locator('#desktop-preview');
  const toggle = desktop.getByRole('button', { name: 'Play preview' });
  await expect(toggle).toBeVisible();
  await expect(desktop.locator('video')).not.toHaveAttribute('src', /.+/);
  await toggle.click();
  await expect(desktop.getByRole('button', { name: 'Pause preview' })).toBeVisible();
  await desktop.getByRole('button', { name: 'Pause preview' }).click();
  await page.getByRole('button', { name: 'Mobile preview', exact: true }).click();
  await expect(page.locator('#mobile-preview')).toBeVisible();
  await expect(desktop).toBeHidden();

  const selector = isMobile ? '.tt-header .tt-mobile-lang .tt-lang-btn[data-lang="ja"]' : '#tt-lang-switcher .tt-lang-btn[data-lang="ja"]';
  const language = page.locator(selector);
  if (await language.isVisible()) {
    await language.click();
  } else {
    await page.locator('.tt-lang-btn[data-lang="ja"]:visible').first().click();
  }
  await expect(page).toHaveURL(new RegExp('/templates/' + slug + '\\?lang=ja'));
  await page.getByRole('link', { name: 'このテンプレートを相談する' }).click();
  await expect(page.locator('.ct-template-summary')).toContainText('モーションスタジオ');
});
