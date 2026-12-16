import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, test } from 'vitest';

const origin = process.env.CF01_TEST_ORIGIN!;
const token = process.env.CF01_TEST_TOKEN!;
const get = (path: string, headers?: HeadersInit) => fetch(new URL(path, origin), { redirect: 'manual', headers });
function form(path: string, values: Record<string, string>, cookie?: string) {
  return fetch(origin + path, {
    method: 'POST',
    redirect: 'manual',
    headers: { Origin: origin, ...(cookie ? { Cookie: cookie } : {}) },
    body: new URLSearchParams(values),
  });
}

describe('Admin CMS lifecycle & usability', () => {
  let cookie = '';
  const auth = () => ({ Cookie: cookie });

  beforeAll(async () => {
    const login = await form('/admin/login', { token });
    expect(login.status).toBe(303);
    cookie = (login.headers.get('set-cookie') ?? '').split(';')[0]!;
    expect(cookie).toContain('TTSESSION=');
  });

  test('Projects & internal product lifecycle in solutions-catalogue', async () => {
    const suffix = randomUUID().slice(0, 8);
    const title = `Synthetic Product ${suffix}`;
    expect((await form('/admin/projects/save', {
      title,
      title_ja: `合成プロダクト ${suffix}`,
      project_type: 'INTERNAL_PRODUCT',
      publication_status: 'DRAFT',
      solutions_visible: '1',
      live_url: 'javascript:alert(1)',
    }, cookie)).status).toBe(400);

    expect((await form('/admin/projects/save', {
      title,
      title_ja: `合成プロダクト ${suffix}`,
      project_type: 'INTERNAL_PRODUCT',
      publication_status: 'DRAFT',
      solutions_visible: '1',
      live_url: 'https://example.invalid/app',
    }, cookie)).status).toBe(303);

    let catalogue = await (await get('/api/solutions-catalogue')).json() as { projects: Array<{ id: string; classification: string; en: { name: string }; ja: { name: string } }> };
    expect(catalogue.projects.some(p => p.en.name === title)).toBe(false);

    const listHtml = await (await get('/admin/projects?q=' + encodeURIComponent(suffix), auth())).text();
    expect(listHtml).toContain(title);
    const id = /\/admin\/projects\/edit\/(\d+)/.exec(listHtml)?.[1];
    expect(id).toBeDefined();

    expect((await form('/admin/projects/save', {
      id: id!,
      title,
      title_ja: `合成プロダクト ${suffix}`,
      project_type: 'INTERNAL_PRODUCT',
      publication_status: 'PUBLISHED',
      solutions_visible: '1',
      live_url: 'https://example.invalid/app',
    }, cookie)).status).toBe(303);

    catalogue = await (await get('/api/solutions-catalogue')).json() as typeof catalogue;
    const found = catalogue.projects.find(p => p.en.name === title);
    expect(found).toMatchObject({ classification: 'internal', ja: { name: `合成プロダクト ${suffix}` } });

    expect((await form('/admin/projects/delete/' + id!, {}, cookie)).status).toBe(303);
    catalogue = await (await get('/api/solutions-catalogue')).json() as typeof catalogue;
    expect(catalogue.projects.some(p => p.en.name === title)).toBe(false);
  });

  test('Process steps, technologies, stats, hero, stories, and navbar lifecycle', async () => {
    const suffix = randomUUID().slice(0, 8);

    // Process step
    expect((await form('/admin/process/save', {
      title: `Step ${suffix}`,
      title_ja: `ステップ ${suffix}`,
      step_number: '1',
      description: 'Discovery phase',
      description_ja: 'ヒアリング',
      duration: '1 week',
      active: '1',
    }, cookie)).status).toBe(303);
    const steps = await (await get('/api/process-steps')).json() as Array<{ title: string; titleJa: string; duration: string }>;
    expect(steps.some(s => s.title === `Step ${suffix}` && s.titleJa === `ステップ ${suffix}`)).toBe(true);
    const procHtml = await (await get('/admin/process?q=' + encodeURIComponent(suffix), auth())).text();
    const procId = /\/admin\/process\/edit\/(\d+)/.exec(procHtml)?.[1];
    expect((await form('/admin/process/delete/' + procId!, {}, cookie)).status).toBe(303);

    // Technology
    expect((await form('/admin/technologies/save', { name: `Tech ${suffix}`, category: 'Backend', active: '1' }, cookie)).status).toBe(303);
    expect((await (await get('/api/technologies')).json() as Array<{ name: string }>).some(t => t.name === `Tech ${suffix}`)).toBe(true);
    const techHtml = await (await get('/admin/technologies?q=' + encodeURIComponent(suffix), auth())).text();
    const techId = /\/admin\/technologies\/edit\/(\d+)/.exec(techHtml)?.[1];
    expect((await form('/admin/technologies/delete/' + techId!, {}, cookie)).status).toBe(303);

    // Global stats
    expect((await form('/admin/stats/save', {
      label: `Stat ${suffix}`,
      stat_key: `stat_${suffix}`,
      stat_value: '42',
      suffix: '+',
      page_group: 'ABOUT_GLOBAL',
      active: '1',
    }, cookie)).status).toBe(303);
    const stats = await (await get('/api/stats?page=about')).json() as Array<{ statKey: string; value: string }>;
    expect(stats.some(s => s.statKey === `stat_${suffix}` && s.value === '42')).toBe(true);
    const statHtml = await (await get('/admin/stats?q=' + encodeURIComponent(suffix), auth())).text();
    const statId = /\/admin\/stats\/edit\/(\d+)/.exec(statHtml)?.[1];
    expect((await form('/admin/stats/delete/' + statId!, {}, cookie)).status).toBe(303);

    // Hero
    expect((await form('/admin/hero/save', {
      page: 'home',
      eyebrow: `Eyebrow ${suffix}`,
      eyebrow_ja: `アイブロウ ${suffix}`,
      title: 'Build Fast',
      title_ja: '高速開発',
      active: '1',
    }, cookie)).status).toBe(303);
    const heroJson = await (await get('/api/hero/home')).json() as { eyebrow: string; eyebrowJa: string; defaulted: boolean };
    expect(heroJson).toMatchObject({ eyebrow: `Eyebrow ${suffix}`, eyebrowJa: `アイブロウ ${suffix}`, defaulted: false });
    const heroHtml = await (await get('/admin/hero', auth())).text();
    const heroId = /\/admin\/hero\/edit\/(\d+)/.exec(heroHtml)?.[1];
    expect((await form('/admin/hero/delete/' + heroId!, {}, cookie)).status).toBe(303);

    // Homepage success stories + invalid highlights_json rejection
    expect((await form('/admin/home-success-stories/save', {
      title: `Story ${suffix}`,
      highlights_json: '{bad json',
    }, cookie)).status).toBe(400);
    expect((await form('/admin/home-success-stories/save', {
      title: `Story ${suffix}`,
      client_name: 'Synthetic Client',
      highlights_json: JSON.stringify([{ text: 'Fast delivery', dotColor: '#00e5ff' }]),
      active: '1',
    }, cookie)).status).toBe(303);
    const stories = await (await get('/api/home/success-stories')).json() as Array<{ title: string; highlights: Array<{ text: string }> }>;
    expect(stories.some(s => s.title === `Story ${suffix}` && s.highlights[0]?.text === 'Fast delivery')).toBe(true);
    const storyHtml = await (await get('/admin/home-success-stories?q=' + encodeURIComponent(suffix), auth())).text();
    const storyId = /\/admin\/home-success-stories\/edit\/(\d+)/.exec(storyHtml)?.[1];
    expect((await form('/admin/home-success-stories/delete/' + storyId!, {}, cookie)).status).toBe(303);

    // Navbar slot validation & lifecycle
    expect((await form('/admin/navbar/save', {
      label: 'Invalid',
      menu_slot: 'bad-slot',
      url: '/solutions.html',
    }, cookie)).status).toBe(400);
    expect((await form('/admin/navbar/save', {
      label: `Solutions ${suffix}`,
      label_ja: `ソリューション ${suffix}`,
      menu_slot: 'solutions',
      url: '/solutions.html',
      active: '1',
    }, cookie)).status).toBe(303);
    const nav = await (await get('/api/navbar')).json() as Array<{ menuSlot: string; label: string; labelJa: string }>;
    expect(nav.some(n => n.menuSlot === 'solutions' && n.labelJa === `ソリューション ${suffix}`)).toBe(true);
    const navHtml = await (await get('/admin/navbar?q=' + encodeURIComponent(suffix), auth())).text();
    const navId = /\/admin\/navbar\/edit\/(\d+)/.exec(navHtml)?.[1];
    expect((await form('/admin/navbar/delete/' + navId!, {}, cookie)).status).toBe(303);
  });

  test('Admin empty states, search filters, and logout', async () => {
    const emptyFilter = await (await get('/admin/services?q=' + randomUUID(), auth())).text();
    expect(emptyFilter).toContain('No records match the current filter.');
    const emptyMessages = await (await get('/admin/messages?status=ARCHIVED&q=' + randomUUID(), auth())).text();
    expect(emptyMessages).toContain('No customer inquiries found.');
    const mediaPage = await (await get('/admin/media', auth())).text();
    expect(mediaPage).toContain('No uploaded media files yet.');

    const logout = await form('/admin/logout', {}, cookie);
    expect(logout.status).toBe(303);
    expect(logout.headers.get('location')).toBe('/admin/login?logout=true');
    expect((await get('/admin/dashboard', auth())).headers.get('location')).toBe('/admin/login');
  });
});
