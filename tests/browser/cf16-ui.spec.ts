import { expect, test } from '@playwright/test';

test.beforeEach(async ({page,baseURL}) => {
  await page.route('**/*', route => route.request().url().startsWith(baseURL + '/') ? route.continue() : route.abort());
});

test('responsive public shell, landmarks, keyboard skip links and footer targets', async ({page, isMobile}, info) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const widths = isMobile ? [[430,932],[414,896],[390,844],[393,852],[375,812],[360,800],[320,568],[844,390]]
    : [[2560,1440],[1920,1080],[1536,864],[1440,900],[1366,768],[1280,720],[1024,1366],[1024,768],[820,1180],[768,1024],[901,760]];
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const path of ['/', '/about.html', '/process.html', '/solutions.html', '/contact.html',
    '/privacy-policy.html', '/cookie-policy.html', '/terms-and-conditions.html']) {
    await page.goto(path, {waitUntil:'domcontentloaded'});
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('img:not([alt])')).toHaveCount(0);
    await expect(page.locator('a[href="#"]')).toHaveCount(0);
    await page.keyboard.press('Tab');
    const firstTarget = await page.evaluate(() => {
      const focused = document.activeElement;
      return focused instanceof HTMLAnchorElement && !!focused.hash && document.querySelector(focused.hash)?.tagName;
    });
    expect(firstTarget, path).toBe('MAIN');
    for (const [width,height] of widths) {
      await page.setViewportSize({width,height});
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, path + ' at ' + width).toBeLessThanOrEqual(1);
    }
    if (path === '/') {
      await page.setViewportSize(isMobile ? {width:390,height:844} : {width:1440,height:900});
      await page.keyboard.press('Escape');
      await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
      const title = (await page.locator('#brxe-213453').boundingBox())!;
      const about = (await page.locator('#tt-about-section').boundingBox())!;
      expect(title.y + title.height).toBeLessThanOrEqual(about.y + 1);
      await page.screenshot({path:info.outputPath('home-reduced.png'),scale:'css'});
    }
    const terms = page.locator('#tt-footer a[href="terms-and-conditions.html"]');
    await terms.scrollIntoViewIfNeeded();
    await terms.click({trial:true});
  }
  expect(errors).toEqual([]);
});

test('language setting survives navigation and validation errors are announced without losing the request', async ({page}) => {
  await page.goto('/contact.html?lang=ja');
  const form = page.locator('#ct-contact-form');
  await expect(form.locator('label[for="ct-name"]')).toContainText('名');
  await page.locator('.tt-lang-btn[data-lang="en"]:visible').first().click();
  await expect(page).toHaveURL(/lang=en/);
  await page.goto('/contact.html');
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  await page.route('**/api/contact', route => route.fulfill({status:400,json:{success:false}}));
  await form.locator('#ct-name').fill('Example');
  await form.locator('#ct-email').fill('test@example.invalid');
  await form.locator('#ct-project-type').selectOption('Other');
  await form.locator('#ct-message').fill('Synthetic contact form test');
  await form.locator('[type=submit]').click();
  await expect(form.getByRole('alert')).toBeFocused();
  await expect(form.locator('#ct-message')).toHaveValue('Synthetic contact form test');
  await expect(form.locator('[type=submit]')).toBeEnabled();
});

test('expanded Solutions panel separates artwork from copy and restores trigger focus on Escape', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/solutions-catalogue', route => route.fulfill({json:{
    services:[{id:'service',image:'/new-hero-poster.jpg',relatedProjects:['project'],en:{
      title:'Service', shortDescription:'Summary', overview:'Sample text '.repeat(50), benefits:['Benefit'], needs:['Need'], capabilities:['Capability']
    }}],
    projects:[{id:'project',en:{name:'Related project',shortDescription:'Example'}}],faqs:[{id:'one',en:{question:'Question',answer:'Answer'}}]
  }}));
  await page.goto('/solutions.html');
  await page.locator('.tt-sol-service-card__trigger').click();
  const art = page.locator('.tt-sol-service-panel__img');
  await expect.poll(() => art.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const media = (await art.boundingBox())!;
  const copy = (await page.locator('.tt-sol-service-panel__content').boundingBox())!;
  expect(media.x + 1 >= copy.x + copy.width || media.y + media.height <= copy.y + 1).toBe(true);
  const trigger = page.getByRole('link',{name:'Related project'});
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  const faq = page.locator('.tt-sol-faq-item__trigger');
  await faq.focus();
  await page.keyboard.press('Enter');
  await expect(faq).toHaveAttribute('aria-expanded','true');
  await expect(faq).toBeFocused();
});
