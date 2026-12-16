import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { html, raw } from 'hono/html';
import { query, rows, timestamp, type Row } from '../db/repository';
import { requireAdmin } from '../auth/admin';
import { safeUrl, sameOrigin } from '../security';
import { emailMode, reply, sendEmail } from '../services/email';
import { publicSettings } from '../services/public-content';
import { upload, uploadMax } from '../storage/upload';
import type { AppEnv } from '../types';
import { adminModule, booleans, fieldDefault, modules, moveContent, multiline, numbers, options,
  parseId, saveContent } from './admin-content';
import { adminStyle } from './admin-styles';

const pages = new Hono<AppEnv>({ strict: false });
const rest = new Hono<AppEnv>();
export const admin = new Hono<AppEnv>();
const navigation = [
  ['dashboard', 'Dashboard'], ['messages', 'Inquiries'], ...Object.entries(modules).map(([key, config]) => [key, config.title]),
  ['media', 'Media library'], ['footer', 'Footer'], ['seo', 'SEO'], ['settings', 'Settings'], ['email-settings', 'Email settings'],
];
type AdminContext = Context<AppEnv>;
type Markup = ReturnType<typeof html>;

function page(c: AdminContext, title: string, body: Markup, status: 200 | 400 | 404 | 409 | 503 = 200) {
  const nonce = c.get('nonce');
  const selected = c.req.path.split('/')[2] || 'dashboard';
  return c.html(html`<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${title} — Tech Titans Admin</title><style nonce="${nonce}">${raw(adminStyle)}
    @media(max-width:640px){
      body{display:block}.ad-sidebar{width:100%;min-height:0;position:relative}
      .ad-sidebar-logo,.ad-sidebar-footer{padding:1rem 1.5rem}.ad-nav{display:flex;overflow-x:auto;padding:0}
      .ad-nav a{white-space:nowrap}.ad-main{margin-left:0;min-width:0}
      .ad-topbar{padding:1.2rem;gap:1rem}.ad-topbar-user{display:none}
      .ad-content{padding:1rem}.ad-card{padding:1.4rem}
    }</style></head>
    <body><aside class="ad-sidebar"><div class="ad-sidebar-logo"><a href="/admin/dashboard">
    <img src="/wp-content/uploads/2026/03/logo2.png" alt=""><span>Tech Titans</span></a></div>
    <nav class="ad-nav" aria-label="Admin">${navigation.map(([key, label]) =>
      html`<a href="/admin/${key}" class="${key === selected ? 'active' : ''}">${label}</a>`)}</nav>
    <div class="ad-sidebar-footer"><a href="/">View site</a></div></aside>
    <div class="ad-main"><header class="ad-topbar"><h1 class="ad-topbar-title">${title}</h1>
    <div class="ad-topbar-actions"><span class="ad-topbar-user">${c.get('admin')}</span>
    <form method="post" action="/admin/logout"><button class="btn btn-outline">Sign out</button></form></div></header>
    <main class="ad-content">${body}</main></div>
    <script nonce="${nonce}">document.addEventListener('submit', function(event) {
      if (event.target.hasAttribute('data-confirm') && !window.confirm(event.target.getAttribute('data-confirm'))) event.preventDefault();
    });</script></body></html>`, status);
}

function failure(c: AdminContext, message: string, status: 400 | 404 | 409 | 503) {
  return page(c, 'Admin Dashboard', html`<div class="ad-card" role="alert">${message}</div>`, status);
}

function action(url: string, label: string, confirm?: string) {
  return html`<form method="post" action="${url}" ${confirm ? html`data-confirm="${confirm}"` : ''}>
    <button class="${confirm ? 'btn btn-danger btn-sm' : 'btn btn-outline btn-sm'}">${label}</button></form>`;
}

function field(name: string, value: string | number | null) {
  const label = name.replaceAll('_', ' ').replace(/^./, letter => letter.toUpperCase());
  const select = options[name];
  const values = select ? [...new Set([...select, String(value ?? '')])].filter(Boolean) : [];
  const input = booleans.has(name) ?
    html`<select name="${name}" id="${name}"><option value="1" ${Number(value) ? 'selected' : ''}>Yes</option><option value="0" ${Number(value) ? '' : 'selected'}>No</option></select>` :
    select ? html`<select name="${name}" id="${name}">${values.map(option =>
      html`<option ${option === value ? 'selected' : ''}>${option}</option>`)}</select>` :
    multiline.has(name) ? html`<textarea name="${name}" id="${name}" maxlength="16000">${value}</textarea>` :
      html`<input name="${name}" id="${name}" type="${numbers.has(name) ? 'number' : 'text'}" value="${value}">`;
  return html`<div class="form-group"><label for="${name}">${label}</label>${input}</div>`;
}

async function contentPage(c: AdminContext, key: string, edit?: number) {
  const config = adminModule(key);
  if (!config) return failure(c, 'Page not found.', 404);
  const record = edit ? await query(c.env.DB, `SELECT * FROM ${config.table} WHERE id = ?`, [edit]).first<Row>() : null;
  if (edit && !record) return failure(c, 'Record not found.', 404);
  const cursor = parseId(c.req.query('after'));
  const order = config.order ?? 'display_order, id';
  const offset = cursor ?? 0;
  const found = await rows(c.env.DB, `SELECT * FROM ${config.table} ORDER BY ${order} LIMIT 101 OFFSET ?`, [offset]);
  const fields = config.fields.split(' ');
  const reorder = key === 'budget-ranges' || key === 'home-success-stories';
  const editMode = Boolean(record);
  const list = html`<div class="ad-card"><h2 class="ad-card-title">${config.title}</h2><div class="ad-table-wrap">
    <table><thead><tr><th scope="col">Name</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead>
    <tbody>${found.slice(0, 100).map(row => html`<tr>
      <td>${row.title ?? row.name ?? row.label ?? row.page ?? row.client_name ?? row.question ?? row.platform ?? row.id}</td>
      <td>${row.active === 0 ? 'Inactive' : row.publication_status ?? (row.active === 1 ? 'Active' : '')}</td>
      <td><a class="btn btn-edit btn-sm" href="/admin/${key}/edit/${row.id}">Edit</a>
      ${reorder ? [action(`/admin/${key}/move-up/${row.id}`, 'Move up'), action(`/admin/${key}/move-down/${row.id}`, 'Move down')] : ''}
      ${action(`/admin/${key}/delete/${row.id}`, 'Delete', 'Delete this record?')}</td></tr>`)}</tbody></table></div>
    ${cursor ? html`<a class="btn btn-outline" href="?after=${Math.max(0, offset - 100)}">Previous page</a>` : ''}
    ${found.length > 100 ? html`<a class="btn btn-outline" href="?after=${offset + 100}">Next page</a>` : ''}</div>`;
  return page(c, config.title, html`${editMode ? '' : list}<div class="ad-card">
    <h2 class="ad-card-title">${editMode ? 'Edit record' : 'Add record'}</h2>
    <form class="ad-form" action="/admin/${key}/save" method="post">
    ${editMode ? html`<input type="hidden" name="id" value="${record?.id}">` : ''}
    ${fields.map(name => field(name, record ? (record[name] ?? null) : fieldDefault(name)))}
    <div><button class="btn btn-primary">Save</button>
    ${editMode ? html`<a class="btn btn-outline" href="/admin/${key}">Cancel</a>` : ''}</div></form>
    </div>${editMode ? list : ''}`);
}

pages.use('*', requireAdmin, sameOrigin, bodyLimit({ maxSize: uploadMax + 16_384 }));
rest.use('*', requireAdmin, sameOrigin, bodyLimit({ maxSize: uploadMax + 16_384 }));
pages.get('/', c => c.redirect('/admin/dashboard'));
pages.get('/dashboard', async c => {
  const [summary, recent] = await Promise.all([c.env.DB.prepare(`SELECT
    (SELECT COUNT(*) FROM contact_messages WHERE status = 'NEW') AS inquiries,
    (SELECT COUNT(*) FROM services) AS services, (SELECT COUNT(*) FROM projects) AS projects,
    (SELECT COUNT(*) FROM team_members) AS team, (SELECT COUNT(*) FROM testimonials) AS testimonials`).first<Row>(),
  rows(c.env.DB, 'SELECT id, name, subject, status FROM contact_messages ORDER BY id DESC LIMIT 5')]);
  return page(c, 'Dashboard', html`<div class="ad-stats">${Object.entries(summary ?? {}).map(([key, value]) =>
    html`<div class="ad-stat"><div class="ad-stat-val">${value}</div><div class="ad-stat-lbl">${key}</div></div>`)}</div>
    <div class="ad-card ad-table-wrap"><h2 class="ad-card-title">Recent inquiries</h2>
    <table><thead><tr><th>Sender</th><th>Subject</th><th>Status</th></tr></thead><tbody>
    ${recent.map(item => html`<tr><td><a href="/admin/messages/${item.id}">${item.name}</a></td>
    <td>${item.subject}</td><td>${item.status}</td></tr>`)}</tbody></table></div>`);
});

for (const [key, config] of Object.entries(modules)) {
  pages.get('/' + key, c => contentPage(c, key));
  pages.get('/' + key + '/edit/:id', c => {
    const id = parseId(c.req.param('id'));
    return id ? contentPage(c, key, id) : failure(c, 'Record not found.', 404);
  });
  pages.post('/' + key + '/save', async c => {
    const form = await c.req.parseBody();
    const id = typeof form.id === 'string' && form.id ? parseId(form.id) : null;
    if (form.id && !id) return failure(c, 'Record not found.', 404);
    const saved = await saveContent(c.env.DB, config, form, id);
    return saved.record ? c.redirect('/admin/' + key, 303) : failure(c, saved.error, saved.status);
  });
  pages.post('/' + key + '/delete/:id', async c => {
    const id = parseId(c.req.param('id'));
    if (!id) return failure(c, 'Record not found.', 404);
    try {
      const result = await query(c.env.DB, `DELETE FROM ${config.table} WHERE id = ?`, [id]).run();
      return result.meta.changes ? c.redirect('/admin/' + key, 303) : failure(c, 'Record not found.', 404);
    } catch (error) {
      if (String(error).includes('FOREIGN KEY constraint failed')) return failure(c, 'This record is referenced by other content.', 409);
      throw error;
    }
  });
  if (key === 'budget-ranges' || key === 'home-success-stories') {
    for (const direction of ['up', 'down'] as const) {
      pages.post(`/${key}/move-${direction}/:id`, async c => {
        const id = parseId(c.req.param('id'));
        if (!id) return failure(c, 'Record not found.', 404);
        await moveContent(c.env.DB, config, id, direction);
        return c.redirect('/admin/' + key, 303);
      });
    }
  }
}

for (const category of ['settings', 'footer', 'seo'] as const) {
  const title = { settings: 'Website settings', footer: 'Footer settings', seo: 'SEO settings' }[category];
  const keys = category === 'seo' ? publicSettings.filter(key => key.startsWith('seo_')) :
    category === 'footer' ? publicSettings.filter(key => /^(footer_|social_)/.test(key)) :
      [...publicSettings, 'business_start_date', 'jpy_lkr_rate'];
  pages.get('/' + category, async c => {
    const found = await rows(c.env.DB, 'SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN (' +
      keys.map(() => '?').join(', ') + ')', keys);
    const settings = new Map(found.map(item => [item.setting_key, item.setting_value]));
    return page(c, title, html`<div class="ad-card"><form class="ad-form" method="post" action="/admin/${category}/save">
      ${keys.map(key => field(key, settings.get(key) ?? ''))}<button class="btn btn-primary">Save</button></form></div>`);
  });
  pages.post('/' + category + '/save', async c => {
    const fields = await c.req.parseBody();
    const changes = [];
    for (const key of keys) {
      if (!Object.hasOwn(fields, key)) continue;
      const value = fields[key];
      if (typeof value !== 'string' || value.length > 4000 || (value.trim() &&
        ((key.startsWith('social_') && key !== 'social_tiktok_enabled' && !safeUrl(value)) ||
        (key.endsWith('og_image') && !safeUrl(value, { relative: true }))))) {
        return failure(c, 'Invalid setting: ' + key, 400);
      }
      changes.push(query(c.env.DB, `INSERT INTO site_settings (setting_key, setting_value, category)
        VALUES (?, ?, ?) ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value
        WHERE site_settings.setting_value IS NOT excluded.setting_value`, [key, value.trim(), category]));
    }
    if (changes.length) await c.env.DB.batch(changes);
    return c.redirect('/admin/' + category, 303);
  });
}

pages.get('/messages', async c => {
  const cursor = parseId(c.req.query('before')) ?? Number.MAX_SAFE_INTEGER;
  const found = await rows(c.env.DB, 'SELECT id, name, subject, status, created_at FROM contact_messages WHERE id < ? ORDER BY id DESC LIMIT 101', [cursor]);
  return page(c, 'Inquiries', html`<div class="ad-card ad-table-wrap"><table><thead><tr><th>Sender</th><th>Subject</th><th>Status</th><th>Received</th></tr></thead><tbody>
    ${found.slice(0, 100).map(item => html`<tr><td><a href="/admin/messages/${item.id}">${item.name}</a></td>
      <td>${item.subject}</td><td>${item.status}</td><td>${item.created_at}</td></tr>`)}
    </tbody></table>${found.length > 100 ? html`<a href="?before=${found[99]?.id}">Older inquiries</a>` : ''}</div>`);
});
pages.get('/messages/:id', async c => {
  const id = parseId(c.req.param('id'));
  if (!id) return failure(c, 'Inquiry not found.', 404);
  const item = await query(c.env.DB, 'SELECT * FROM contact_messages WHERE id = ?', [id]).first<Row>();
  if (!item) return failure(c, 'Inquiry not found.', 404);
  const history = await rows(c.env.DB, 'SELECT reply_body, created_at, delivery_state FROM inquiry_replies WHERE message_id = ? ORDER BY created_at DESC LIMIT 100', [id]);
  return page(c, 'Inquiry', html`<div class="ad-card"><h2 class="ad-card-title">${item.subject || 'Customer inquiry'}</h2>
    <p>${item.name} · ${item.email} · ${item.status}</p><p>${item.phone} · ${item.company}</p>
    <p>${item.project_type} · ${item.budget} · ${item.custom_budget}</p><pre>${item.message}</pre>
    ${item.reply_delivery_status ? html`<p>Latest reply: ${item.reply_delivery_status}</p>` : ''}
    ${history.map(attempt => html`<div class="ad-card"><p>${attempt.created_at} · ${attempt.delivery_state}</p><pre>${attempt.reply_body}</pre></div>`)}
    ${item.status === 'NEW' ? action(`/admin/messages/read/${id}`, 'Mark as read') : ''}
    ${action(`/admin/messages/archive/${id}`, 'Archive')}
    ${action(`/admin/messages/delete/${id}`, 'Delete', 'Permanently delete this inquiry and its reply history?')}
    </div><div class="ad-card"><form class="ad-form" action="/admin/messages/reply/${id}" method="post">
    <input type="hidden" name="key" value="${crypto.randomUUID()}">
    <div class="form-group"><label for="reply">Reply</label><textarea id="reply" name="reply" maxlength="4000" required></textarea></div>
    <div><button class="btn btn-primary" name="mode" value="send">Send reply</button>
    <button class="btn btn-outline" name="mode" value="external">Mark as replied externally</button></div>
    </form></div>`);
});

for (const name of ['archive', 'read', 'delete'] as const) {
  pages.post(`/messages/${name}/:id`, async c => {
    const id = parseId(c.req.param('id'));
    if (!id) return failure(c, 'Inquiry not found.', 404);
    const sql = name === 'delete' ? 'DELETE FROM contact_messages WHERE id = ?' : name === 'archive' ?
      "UPDATE contact_messages SET status = 'ARCHIVED', archived_at = COALESCE(archived_at, ?) WHERE id = ?" :
      "UPDATE contact_messages SET status = 'READ', read_at = COALESCE(read_at, ?) WHERE id = ? AND status = 'NEW'";
    await query(c.env.DB, sql, name === 'delete' ? [id] : [timestamp(), id]).run();
    return c.redirect(name === 'delete' ? '/admin/messages' : '/admin/messages/' + id, 303);
  });
}
pages.post('/messages/reply/:id', async c => {
  const id = parseId(c.req.param('id'));
  if (!id) return failure(c, 'Inquiry not found.', 404);
  const email = await query(c.env.DB, 'SELECT email FROM contact_messages WHERE id = ?', [id]).first<string>('email');
  if (!email) return failure(c, 'Inquiry not found.', 404);
  const form = await c.req.parseBody();
  const body = typeof form.reply === 'string' ? form.reply.trim() : '';
  if (!body || body.length > 4000) return failure(c, 'Enter a reply of up to 4,000 characters.', 400);
  if (form.mode === 'external') {
    await query(c.env.DB, "UPDATE contact_messages SET status = 'REPLIED', reply_note = ?, reply_delivery_status = 'MARKED_EXTERNAL', replied_at = ? WHERE id = ?",
      [body, timestamp(), id]).run();
  } else {
    if (form.mode !== 'send' || typeof form.key !== 'string' || !/^[a-f\d-]{36}$/.test(form.key)) {
      return failure(c, 'Invalid reply submission.', 400);
    }
    if (emailMode(c.env) === 'disabled') return failure(c, 'Email delivery is disabled.', 503);
    await reply(c.env, id, email, body, form.key);
  }
  return c.redirect('/admin/messages/' + id, 303);
});

pages.get('/media', async c => {
  const found = await rows(c.env.DB, 'SELECT id, original_name, file_path, mime_type FROM media_files ORDER BY id DESC LIMIT 200');
  return page(c, 'Media library', html`<div class="ad-card">
    <form class="ad-form" method="post" enctype="multipart/form-data" action="/admin/media/upload">
      <div class="form-group"><label for="file">Media file</label><input id="file" name="file" type="file" accept="image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm,video/quicktime" required></div>
      <div class="form-group"><label for="altText">Alt text</label><input id="altText" name="altText" maxlength="300"></div>
      <button class="btn btn-primary">Upload</button></form></div>
    <div class="ad-card ad-table-wrap"><table><thead><tr><th>File</th><th>MIME type</th><th>Actions</th></tr></thead><tbody>
      ${found.map(item => html`<tr><td><a href="${mediaPath(item.file_path) ?? '#'}">${item.original_name}</a></td>
      <td>${item.mime_type}</td><td>${action(`/admin/media/delete/${item.id}`, 'Delete', 'Delete this media file?')}</td></tr>`)}
    </tbody></table></div>`);
});
pages.post('/media/upload', async c => {
  const form = await c.req.parseBody();
  const result = await upload(c.env, form.file, false, form.altText);
  return result.status === 200 ? c.redirect('/admin/media', 303) : failure(c, result.error, result.status);
});
function mediaPath(path: unknown) {
  return typeof path === 'string' && /^\/?uploads\/cms\/[a-zA-Z\d_-]+\.[a-z]+$/i.test(path) ? '/' + path.replace(/^\//, '') : null;
}
pages.post('/media/delete/:id', async c => {
  const id = parseId(c.req.param('id'));
  const savedPath = id && await query(c.env.DB, 'SELECT file_path FROM media_files WHERE id = ?', [id]).first<string>('file_path');
  const file = mediaPath(savedPath);
  if (!file) return failure(c, 'Media file not found.', 404);
  if (!c.env.MEDIA) return failure(c, 'Media storage is unavailable.', 503);
  const referenced = await query(c.env.DB, `SELECT
    EXISTS(SELECT 1 FROM services WHERE image_url = ? OR image_url = ?) OR
    EXISTS(SELECT 1 FROM projects WHERE image_url = ? OR image_url = ?) OR
    EXISTS(SELECT 1 FROM team_members WHERE image_url = ? OR image_url = ?) OR
    EXISTS(SELECT 1 FROM technologies WHERE logo_url = ? OR logo_url = ?) OR
    EXISTS(SELECT 1 FROM testimonials WHERE avatar_url = ? OR avatar_url = ?) OR
    EXISTS(SELECT 1 FROM hero_sections WHERE background_image IN (?, ?) OR background_video IN (?, ?)) OR
    EXISTS(SELECT 1 FROM home_success_stories WHERE main_image_url IN (?, ?) OR logo_image_url IN (?, ?)) OR
    EXISTS(SELECT 1 FROM site_settings WHERE setting_value IN (?, ?)) AS used`,
  Array.from({ length: 10 }, () => [file, file.slice(1)]).flat()).first<number>('used');
  if (referenced) return failure(c, 'Remove content references before deleting this file.', 409);
  await c.env.MEDIA.delete(file.slice(1));
  await query(c.env.DB, 'DELETE FROM media_files WHERE id = ?', [id]).run();
  return c.redirect('/admin/media', 303);
});

pages.get('/email-settings', c => page(c, 'Email settings', html`<div class="ad-card">
  <p>Delivery provider: ${emailMode(c.env)}</p><p>Worker bindings control the sender and delivery credentials.</p>
  ${emailMode(c.env) === 'mock' ? html`<p>Local messages use a mock provider.</p>` : ''}</div>`));

rest.post('/uploads/image', async c => {
  const form = await c.req.parseBody();
  const result = await upload(c.env, form.file, true, form.altText);
  return result.status === 200 ? c.json({ url: result.url }) : c.json({ error: result.error }, result.status);
});
rest.get('/email-settings', c => c.json({ provider: emailMode(c.env), mailFrom: c.env.EMAIL_FROM ?? null }));
rest.put('/email-settings', c => c.json({ message: 'Manage the delivery provider through Worker bindings.' }, 409));
rest.post('/email-settings/test', async c => {
  if (emailMode(c.env) !== 'mock') return c.json({ message: 'The test endpoint requires local mock mode.' }, 409);
  const result = await sendEmail(c.env, { to: 'test@example.invalid', subject: 'Test', text: 'Mock', key: crypto.randomUUID() });
  return c.json({ status: result.state });
});

const budget = modules['budget-ranges']!;
function budgetResponse(row: Row) {
  return { id: row.id, label: row.label, rangeType: row.range_type, minPrice: row.min_price, maxPrice: row.max_price,
    currency: row.currency, displayOrder: row.display_order, active: row.active === 1 };
}
rest.get('/budget-ranges', async c => c.json((await rows(c.env.DB, 'SELECT * FROM budget_ranges ORDER BY display_order, id')).map(budgetResponse)));
rest.on(['POST', 'PUT'], ['/budget-ranges', '/budget-ranges/:id'], async c => {
  const id = parseId(c.req.param('id'));
  if (c.req.method === 'PUT' && !id) return c.body(null, 404);
  if (c.req.method === 'POST' && c.req.param('id')) return c.body(null, 404);
  const input: unknown = await c.req.json().catch(() => null);
  if (!input || typeof input !== 'object' || Array.isArray(input)) return c.json({ message: 'Invalid budget range.' }, 400);
  const data = input as Record<string, unknown>;
  const result = await saveContent(c.env.DB, budget, { label: data.label, range_type: data.rangeType,
    min_price: data.minPrice, max_price: data.maxPrice, currency: data.currency,
    display_order: id && data.displayOrder === 0 ? undefined : data.displayOrder, active: data.active }, id);
  return result.record ? c.json(budgetResponse(result.record)) : c.json({ message: result.error }, result.status);
});
rest.delete('/budget-ranges/:id', async c => {
  const id = parseId(c.req.param('id'));
  if (!id) return c.body(null, 404);
  await query(c.env.DB, 'DELETE FROM budget_ranges WHERE id = ?', [id]).run();
  return c.body(null, 204);
});

admin.route('/admin', pages);
admin.route('/api/admin', rest);
