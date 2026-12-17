import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', route => route.request().url().startsWith(baseURL + '/') ? route.continue() : route.abort());
});

test('visit the eight approved pages and load the protected scripts', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', response => {
    if (response.status() >= 400 && ['document', 'script', 'stylesheet'].includes(response.request().resourceType())) {
      failed.push(new URL(response.url()).pathname);
    }
  });
  for (const uri of ['/', '/solutions.html', '/process.html', '/about.html', '/contact.html',
    '/privacy-policy.html', '/cookie-policy.html', '/terms-and-conditions.html']) {
    expect((await page.goto(uri, { waitUntil: 'domcontentloaded' }))?.status()).toBe(200);
    expect(await page.title()).toBeTruthy();
    await expect(page.locator('h1').first()).toBeAttached();
  }
  expect(failed).toEqual([]);
});

test('Solutions keeps Services and Work, navigation and Japanese language switching', async ({ page, isMobile }) => {
  await page.goto('/solutions.html');
  await expect(page.locator('#our-services')).toBeAttached();
  await expect(page.locator('#our-work')).toBeAttached();
  if (isMobile) {
    const nav = page.locator('.tt-bottom-nav');
    await expect(nav).toBeVisible();
    await nav.locator('a[href*="about.html"]').click();
    await expect(page).toHaveURL(/\/about\.html$/);
    await page.goto('/solutions.html');
  }
  await page.locator('.tt-lang-btn[data-lang="ja"]:visible').first().click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await expect(page.locator('#tt-sol-services-title')).not.toHaveText('Seven core services for real business growth');
});

test('hero media and animation entry points load', async ({ page, isMobile }) => {
  await page.goto('/');
  const hero = page.locator('.tt-hero-bg-video');
  await expect(hero).toBeAttached();
  await expect.poll(() => hero.evaluate(video => (video as HTMLVideoElement).readyState)).toBeGreaterThan(0);
  const progress = await hero.evaluate(async node => {
    const video = node as HTMLVideoElement;
    video.pause();
    video.currentTime = Math.min(0.35, video.duration / 2);
    if (video.seeking) await new Promise<void>(resolve => video.addEventListener('seeked', () => resolve(), { once: true }));
    return video.currentTime;
  });
  expect(progress).toBeGreaterThan(0);
  await expect(page.locator('#tt-cv-vid-l')).toHaveAttribute('data-webm', 'last-samu-alpha.webm');
  await expect(page.locator('#tt-cv-vid-r')).toHaveAttribute('data-webm', 'sl-last.webm');
  const animation = await page.evaluate(() => {
    const globals = window as unknown as { gsap?: unknown; ScrollTrigger?: unknown };
    return { gsap: Boolean(globals.gsap), scrollTrigger: Boolean(globals.ScrollTrigger) };
  });
  expect(animation).toEqual({ gsap: true, scrollTrigger: true });
  if (isMobile) {
    const doors = page.locator('.tt-mob-hero-doors');
    await expect(doors).toBeAttached();
    await expect(doors).toBeHidden();
  }
  await page.locator('#text-reveal-container').scrollIntoViewIfNeeded();
  for (const id of ['tt-cv-vid-l', 'tt-cv-vid-r']) {
    await expect.poll(() => page.locator('#' + id).evaluate(
      node => node instanceof HTMLVideoElement ? node.readyState : 0,
    ), { timeout: 12_000 }).toBeGreaterThan(0);
  }
});

test('Admin sign-in and page navigation', async ({ page }) => {
  await page.goto('/admin/login');
  await page.getByLabel('Local admin token').fill(process.env.CF01_TEST_TOKEN!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard$/);
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await page.goto('/admin/projects');
  await expect(page.getByRole('heading', { name: 'Add record' })).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/admin\/login\?logout=true$/);
});
