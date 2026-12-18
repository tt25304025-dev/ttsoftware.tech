import { test, expect } from '@playwright/test';

test('published counts and translations stay stable through first paint, slow APIs and reload', async ({ page, baseURL }, testInfo) => {
  test.setTimeout(90_000);
  await page.goto('/admin/login');
  await page.getByLabel('Local admin token').fill(process.env.CF01_TEST_TOKEN!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard$/);
  const name = 'Render-' + crypto.randomUUID();
  const save = (path: string, form: Record<string,string>) => page.request.post('/admin/'+path,
    { form, headers:{ Origin:baseURL! }, maxRedirects:0 });
  expect((await save('team/save',{ name, role:'Developer', role_ja:'開発者', active:'1', public_visible:'1' })).status()).toBe(303);
  const record = (await (await page.request.get('/api/team')).json()).find((row: {name:string}) => row.name === name);
  const requests: string[] = [];
  await page.route('**/api/**', async route => {
    requests.push(route.request().url());
    await new Promise(resolve => setTimeout(resolve, 500));
    await route.abort();
  });
  await page.addInitScript(() => {
    const samples: unknown[] = [];
    let shifts = 0;
    const selector = '#brxe-rkkamd [data-stat-key],.ab-stats-grid [data-stat-key]';
    function sample(reason: string) {
      samples.push({ reason, time: performance.now(), shifts,
        cards: Array.from(document.querySelectorAll(selector), card => [
          card.getAttribute('data-stat-key'),card.querySelector('.count,.ab-stat-num')?.textContent,
        ]) });
    }
    new MutationObserver(changes => {
      for (const change of changes) {
        if (change.target instanceof Element && change.target.closest(selector)) sample('mutation');
      }
    }).observe(document,{subtree:true,childList:true,characterData:true});
    if (PerformanceObserver.supportedEntryTypes.includes('layout-shift')) {
      new PerformanceObserver(list => list.getEntries().forEach((entry:any) => {
        if (!entry.hadRecentInput) shifts += entry.value;
      })).observe({ type:'layout-shift', buffered:true });
    }
    if (PerformanceObserver.supportedEntryTypes.includes('paint')) {
      new PerformanceObserver(list => list.getEntries().forEach(entry => sample(entry.name))).observe({type:'paint',buffered:true});
    }
    for (const ms of [50,100,200,500,1000,2000,5000]) setTimeout(() => sample(String(ms)), ms);
    Object.assign(window, { samples });
  });
  try {
    for (const path of ['/?lang=ja','/about.html']) {
      const stats = await (await page.request.get('/api/company-statistics')).json();
      const expected = ['years_of_service','completed_projects','internal_products','team_members']
        .filter(k => stats[k].visible).map(k => [k,String(stats[k].value)]);
      const response = await page.goto(path, {waitUntil:'domcontentloaded'});
      const html = await response!.text();
      expect(html).not.toContain('foundingDate');
      expect(html).toContain('data-stat-key="team_members"');
      expect(html).toContain('lang="ja"');
      await page.waitForFunction(() => (window as any).samples.some((s:any) => s.reason === '5000'));
      const samples = await page.evaluate(() => (window as any).samples);
      await testInfo.attach('early-frames-'+(path.startsWith('/?')?'home':'about'), {body:JSON.stringify(samples),contentType:'application/json'});
      for (const s of samples) {
        if (!s.cards.length && s.reason !== '5000') continue;
        expect(s.cards).toEqual(expected);
        expect(s.shifts).toBeLessThanOrEqual(0.1);
      }
      await expect(page.locator('[data-stat-key="team_members"]')).toContainText('チームメンバー');
      expect(requests).toEqual([]);
    }
    await page.reload();
    await expect(page.locator('.ab-founder-role').filter({hasText:'開発者'})).toHaveCount(1);
    expect((await save('team/save',{id:String(record.id),public_visible:'0'})).status()).toBe(303);
    await page.reload();
    await expect(page.getByText(name,{exact:true})).toHaveCount(0);
  } finally {
    expect((await save('team/delete/'+record.id,{})).status()).toBe(303);
  }
});
