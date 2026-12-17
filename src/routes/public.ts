import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { z } from 'zod';
import { query, rows, timestamp } from '../db/repository';
import { allowAttempt } from '../services/rate-limit';
import { sendEmail } from '../services/email';
import { solutionsCatalogue } from '../services/solutions-catalogue';
import { safeUrl } from '../security';
import { budgets, companyStatistics, defaultHero, hero, pageKey, publicList, publicListNames,
  publicSettings, settingValue, stories } from '../services/public-content';
import type { AppEnv } from '../types';

export const publicApi = new Hono<AppEnv>();
publicApi.get('/solutions-catalogue', async c =>
  c.json(await solutionsCatalogue(c.env.DB)));
const pageFilter = (value?: string) => value?.trim().toLowerCase().slice(0, 80);
for (const name of publicListNames) {
  publicApi.get('/' + name, async c => {
    const filter = pageFilter(name === 'stats' ? c.req.query('group') : name === 'faq' ? c.req.query('page') : undefined);
    return c.json(await publicList(c.env.DB, name, filter));
  });
}

publicApi.get('/team/:id', async c => {
  const id = Number(c.req.param('id'));
  if (!/^\d+$/.test(c.req.param('id')) || !Number.isSafeInteger(id) || id < 1) return c.body(null, 404);
  const [member] = await publicList(c.env.DB, 'team', id);
  return member ? c.json(member) : c.body(null, 404);
});

publicApi.get('/hero/:page', async c => {
  const page = pageKey(c.req.param('page'));
  return c.json(await hero(c.env.DB, page) ?? defaultHero(page));
});

publicApi.get('/pages/:slug', async c => {
  const slug = pageKey(c.req.param('slug'));
  const content = await hero(c.env.DB, slug);
  if (!content) return c.body(null, 404);
  const [services, stats, technologies, testimonials, processSteps, team] = await Promise.all([
    publicList(c.env.DB, 'services'), publicList(c.env.DB, 'stats'),
    publicList(c.env.DB, 'technologies'), publicList(c.env.DB, 'testimonials'),
    ['home', 'process'].includes(slug) ? publicList(c.env.DB, 'process-steps') : undefined,
    slug === 'about' ? publicList(c.env.DB, 'team') : undefined,
  ]);
  return c.json({ slug, hero: content, sections: { services, stats, processSteps, team, technologies, testimonials } });
});

publicApi.get('/home/success-stories', async c =>
  c.json(await stories(c.env.DB)));
publicApi.get('/company-statistics', async c =>
  c.json(await companyStatistics(c.env.DB)));
publicApi.get('/budget-ranges', async c =>
  c.json(await budgets(c.env.DB)));

publicApi.get('/settings', async c => {
  const [settings, profiles] = await Promise.all([
    rows(c.env.DB, 'SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN (' +
      publicSettings.map(() => '?').join(', ') + ')', publicSettings),
    rows(c.env.DB, 'SELECT platform, profile_url, enabled FROM social_profiles ORDER BY display_order, id').catch(() => []),
  ]);
  const data = Object.fromEntries(settings.map(row => [String(row.setting_key), settingValue(String(row.setting_key), row.setting_value)]));
  for (const profile of profiles) {
    const rawPlatform = String(profile.platform ?? '').trim().toLowerCase();
    const key = rawPlatform === 'x' ? 'social_twitter' : `social_${rawPlatform}`;
    if (!publicSettings.includes(key)) continue;
    const enabled = profile.enabled === 1;
    const url = enabled ? (safeUrl(profile.profile_url) ?? '') : '';
    data[key] = url;
    if (rawPlatform === 'tiktok') data.social_tiktok_enabled = enabled && url ? 'true' : 'false';
  }
  return c.json(data);
});

publicApi.get('/settings/:key', async c => {
  const key = c.req.param('key');
  const canonical = key.toLowerCase();
  if (!publicSettings.includes(canonical)) return c.body(null, 404);
  const value = await query(c.env.DB, 'SELECT setting_value FROM site_settings WHERE setting_key = ?', [canonical])
    .first<string>('setting_value');
  return c.json({ key, value: settingValue(canonical, value) });
});

const optional = (max: number) => z.string().max(max).nullish().transform(value => value?.trim() ?? '');
const contact = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.email().max(200).transform(value => value.toLowerCase()),
  message: z.string().trim().min(1).max(20_000),
  phone: optional(200), company: optional(200), projectType: optional(100),
  budget: optional(2000), customBudget: optional(500), subject: optional(200), website: optional(200),
});
const contactSuccess = { success: true, message: "Your message has been received. We'll be in touch soon!" };
const invalid = { success: false, message: 'Please check the form and try again.' };

publicApi.post('/contact', bodyLimit({ maxSize: 150_000 }), async c => {
  const origin = c.req.header('Origin');
  if ((origin && origin !== (c.env.APP_ORIGIN || new URL(c.req.url).origin)) ||
    c.req.header('Sec-Fetch-Site') === 'cross-site') return c.json(invalid, 403);
  if (!/^application\/json(?:\s*;|$)/i.test(c.req.header('Content-Type') ?? '')) return c.json(invalid, 415);
  const parsed = contact.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json(invalid, 400);
  const data = parsed.data;
  if (data.website) return c.json(contactSuccess);
  const ip = c.req.header('CF-Connecting-IP') || 'unknown';
  if (!await allowAttempt(c.env.DB, 'contact', ip, 5, 600)) {
    c.header('Retry-After', '600');
    return c.json({ success: false, message: 'Too many requests. Please wait a few minutes before trying again.' }, 429);
  }
  const now = new Date();
  // One statement makes the duplicate check and insert atomic on the D1 primary.
  const id = await query(c.env.DB, `INSERT INTO contact_messages
    (name, email, phone, company, project_type, budget, custom_budget, subject, message, status, ip_address, created_at)
    SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW', ?, ?
    WHERE NOT EXISTS (SELECT 1 FROM contact_messages WHERE email = ? AND created_at > ? AND message = ?) RETURNING id`,
  [data.name, data.email, data.phone, data.company, data.projectType, data.budget, data.customBudget,
    data.subject, data.message, ip, timestamp(now), data.email, timestamp(new Date(now.getTime() - 120_000)), data.message]).first<number>('id');
  if (id && c.env.EMAIL_NOTIFY_TO) {
    c.executionCtx.waitUntil(sendEmail(c.env, { to: c.env.EMAIL_NOTIFY_TO, subject: 'New Tech Titans inquiry',
      text: 'A new inquiry is available in the Admin Dashboard.', key: 'contact-notification/' + id }));
  }
  return c.json(id ? contactSuccess :
    { success: true, message: "Your message has already been received. We'll be in touch soon!" });
});
