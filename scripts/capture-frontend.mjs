import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium, devices } from '@playwright/test';

const [legacy, current, destination] = process.argv.slice(2);
if (!legacy || !current || !destination ||
  [legacy, current].some(uri => !['127.0.0.1', 'localhost'].includes(new URL(uri).hostname))) {
  throw new Error('Usage: node scripts/capture-frontend.mjs <Spring loopback> <Worker loopback> <private evidence folder>');
}
const pages = ['/', '/solutions.html', '/process.html', '/about.html', '/contact.html',
  '/privacy-policy.html', '/cookie-policy.html', '/terms-and-conditions.html', '/admin/login'];
const browser = await chromium.launch();
try {
  for (const [device, config] of [
    ['desktop', { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 950 } }],
    ['mobile', devices['Pixel 7']],
  ]) {
    const contexts = await Promise.all([legacy, current].map(async url => {
      const origin = new URL(url).origin;
      const context = await browser.newContext({ ...config, reducedMotion: 'reduce' });
      await context.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
      return { origin, context, page: await context.newPage() };
    }));
    try {
      for (const route of pages) {
        await Promise.all(contexts.map(async ({ page, origin }, index) => {
          const response = await page.goto(origin + route, { waitUntil: 'load', timeout: 15_000 });
          if (!response?.ok()) throw new Error(origin + route + ' failed');
          await page.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all([...document.querySelectorAll('video')].map(async video => {
              video.pause();
              if (video.readyState > 0) video.currentTime = Math.min(0.15, video.duration / 2);
            }));
          });
          await page.waitForTimeout(route === '/' ? 3200 : 500);
          const folder = path.join(destination, index === 0 ? 'spring' : 'worker', device);
          await mkdir(folder, { recursive: true });
          const output = route === '/' ? 'home' : route.slice(1).replace('.html', '').replaceAll('/', '-');
          await page.screenshot({ path: path.join(folder, output + '.png'), animations: 'disabled', timeout: 15_000 });
        }));
      }
    } finally {
      await Promise.all(contexts.map(({ context }) => context.close()));
    }
  }
} finally {
  await browser.close();
}
