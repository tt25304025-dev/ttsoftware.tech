import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { html, raw } from 'hono/html';
import { query, rows, timestamp, type Row } from '../db/repository';
import { requireAdmin } from '../auth/admin';
import { safeUrl, sameOrigin } from '../security';
import { emailMode, reply, sendEmail } from '../services/email';
import { invalidatePublicCache } from '../services/cache';
import { normalizeWhatsAppNumber, publicSettings } from '../services/public-content';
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

const placementHints: Record<string, string> = {
  services: 'Public placement: Home (Services grid) & Solutions (Our Services). Only PUBLISHED & Active records appear.',
  projects: 'Public placement: Solutions (Our Work). Client projects & internal products appear when PUBLISHED & Active.',
  team: 'Public placement: About page (Leadership grid) when Active & Public visible.',
  testimonials: 'Public placement: Home (Client Feedback section) when Active. Section hides automatically if none are active.',
  technologies: 'Public placement: Home (Technologies marquee) when Active.',
  stats: 'Public placement: Statistics cards on Home, About, and Solutions/Legacy pages when Active.',
  hero: 'Public placement: Hero banner on Home, About, Contact, and Solutions/Services pages when Active.',
  faq: 'Public placement: Home (#brxe-dmjelm), Solutions, or Process depending on the "page" field when PUBLISHED & Active.',
  process: 'Public placement: Process page timeline when Active.',
  navbar: 'Public placement: Top navigation & mobile navigation labels/URLs by menu_slot when Active.',
  'budget-ranges': 'Public placement: Contact page budget dropdown when Active.',
  'home-success-stories': 'Public placement: Home (Client Work & Success Stories slider) when Active.',
  clients: 'Private management records only. Only aggregate verified counts appear in Company Statistics.',
  'social-profiles': 'Public placement: Footer & Contact social links when Enabled.',
};

function statusBanner(c: AdminContext) {
  const saved = c.req.query('saved');
  const deleted = c.req.query('deleted');
  const reordered = c.req.query('reordered');
  const msg = saved === '1' ? 'Changes saved and verified in D1.' :
    deleted === '1' ? 'Record deleted from D1.' :
    reordered === '1' ? 'Display order updated in D1.' : '';
  return msg ? html`<div class="ad-card" role="status" style="border-left:3px solid #10b981">${msg}</div>` : '';
}

async function contentPage(c: AdminContext, key: string, edit?: number) {
  const config = adminModule(key);
  if (!config) return failure(c, 'Page not found.', 404);
  const record = edit ? await query(c.env.DB, `SELECT * FROM ${config.table} WHERE id = ?`, [edit]).first<Row>() : null;
  if (edit && !record) return failure(c, 'Record not found.', 404);
  const cursor = parseId(c.req.query('after'));
  const q = (c.req.query('q') ?? '').trim().slice(0, 100);
  const order = config.order ?? 'display_order, id';
  const offset = cursor ?? 0;
  const allFound = await rows(c.env.DB, `SELECT * FROM ${config.table} ORDER BY ${order} LIMIT 250 OFFSET ?`, [offset]);
  const needle = q.toLowerCase();
  const found = needle ? allFound.filter(row => {
    const label = String(row.title ?? row.name ?? row.label ?? row.question ?? row.page ?? row.client_name ?? row.platform ?? row.id ?? '').toLowerCase();
    const status = String(row.publication_status ?? (row.active === 0 ? 'inactive' : 'active')).toLowerCase();
    return label.includes(needle) || status.includes(needle);
  }) : allFound;
  const fields = config.fields.split(' ');
  const links = record && key === 'services' ? await rows(c.env.DB, `SELECT p.id, p.title,
    sp.project_id IS NOT NULL AS selected FROM projects p
    LEFT JOIN service_project sp ON sp.project_id = p.id AND sp.service_id = ?
    ORDER BY p.display_order, p.id`, [edit]) : null;
  const reorder = key === 'budget-ranges' || key === 'home-success-stories';
  const editMode = Boolean(record);
  const list = html`<div class="ad-card"><h2 class="ad-card-title">${config.title}</h2>
    <form method="get" action="/admin/${key}" style="display:flex;gap:.5rem;margin-bottom:1rem;flex-wrap:wrap">
      <input type="search" name="q" value="${q}" placeholder="Filter ${config.title.toLowerCase()}..." aria-label="Filter ${config.title}" style="max-width:260px">
      <button class="btn btn-outline btn-sm" type="submit">Filter</button>
      ${q ? html`<a class="btn btn-outline btn-sm" href="/admin/${key}">Clear</a>` : ''}
    </form>
    <div class="ad-table-wrap">
    <table><thead><tr><th scope="col">Name</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead>
    <tbody>${found.length ? found.slice(0, 100).map(row => html`<tr>
      <td>${row.title ?? row.name ?? row.label ?? row.question ?? row.page ?? row.client_name ?? row.platform ?? row.id}</td>
      <td>${row.active === 0 ? 'Inactive' : row.publication_status ?? (row.active === 1 ? 'Active' : '')}</td>
      <td><a class="btn btn-edit btn-sm" href="/admin/${key}/edit/${row.id}">Edit</a>
      ${reorder ? [action(`/admin/${key}/move-up/${row.id}`, 'Move up'), action(`/admin/${key}/move-down/${row.id}`, 'Move down')] : ''}
      ${action(`/admin/${key}/delete/${row.id}`, 'Delete', 'Delete this record?')}</td></tr>`) :
      html`<tr><td colspan="3">${q ? 'No records match the current filter.' : 'No records found.'}</td></tr>`}</tbody></table></div>
    ${cursor ? html`<a class="btn btn-outline" href="?after=${Math.max(0, offset - 100)}${q ? '&q=' + encodeURIComponent(q) : ''}">Previous page</a>` : ''}
    ${!q && allFound.length > 100 ? html`<a class="btn btn-outline" href="?after=${offset + 100}">Next page</a>` : ''}</div>`;
  const placement = placementHints[key];
  return page(c, config.title, html`${statusBanner(c)}${placement ? html`<div class="ad-card" style="font-size:.92rem;opacity:.85">${placement}</div>` : ''}${editMode ? '' : list}<div class="ad-card">
    <h2 class="ad-card-title">${editMode ? 'Edit record' : 'Add record'}</h2>
    <form class="ad-form" action="/admin/${key}/save" method="post">
    ${editMode ? html`<input type="hidden" name="id" value="${record?.id}">` : ''}
    ${fields.map(name => field(name, record ? (record[name] ?? null) : fieldDefault(name)))}
    <div><button class="btn btn-primary">Save</button>
    ${editMode ? html`<a class="btn btn-outline" href="/admin/${key}">Cancel</a>` : ''}</div></form>
    </div>${links ? html`<div class="ad-card">
      <h2 class="ad-card-title">Related projects</h2>
      <form class="ad-form" method="post" action="/admin/services/related/${edit}">
        ${links.map(project => html`<label><input type="checkbox" name="projects" value="${project.id}"
          ${project.selected === 1 ? 'checked' : ''}> ${project.title}</label>`)}
        <button class="btn btn-primary">Save related projects</button>
      </form></div>` : ''}${editMode ? list : ''}`);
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
    ${recent.length ? recent.map(item => html`<tr><td><a href="/admin/messages/${item.id}">${item.name}</a></td>
    <td>${item.subject}</td><td>${item.status}</td></tr>`) :
    html`<tr><td colspan="3">No customer inquiries yet.</td></tr>`}</tbody></table></div>`);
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
    if (saved.record) { invalidatePublicCache(c.env.DB); return c.redirect('/admin/' + key + '?saved=1', 303); }
    return failure(c, saved.error, saved.status);
  });
  pages.post('/' + key + '/delete/:id', async c => {
    const id = parseId(c.req.param('id'));
    if (!id) return failure(c, 'Record not found.', 404);
    try {
      const result = await query(c.env.DB, `DELETE FROM ${config.table} WHERE id = ?`, [id]).run();
      if (result.meta.changes) { invalidatePublicCache(c.env.DB); return c.redirect('/admin/' + key + '?deleted=1', 303); }
      return failure(c, 'Record not found.', 404);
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
        invalidatePublicCache(c.env.DB);
        return c.redirect('/admin/' + key + '?reordered=1', 303);
      });
    }
  }
}

pages.post('/services/related/:id', async c => {
  const id = parseId(c.req.param('id'));
  if (!id || !await query(c.env.DB, 'SELECT id FROM services WHERE id = ?', [id]).first()) {
    return failure(c, 'Service not found.', 404);
  }
  const form = await c.req.parseBody({ all: true });
  const submitted = form.projects;
  const values = Array.isArray(submitted) ? submitted : submitted === undefined ? [] : [submitted];
  const projects = values.map(value => typeof value === 'string' ? parseId(value) : null);
  if (projects.length > 20 || projects.some(value => value === null) || new Set(projects).size !== projects.length) {
    return failure(c, 'Select up to 20 distinct projects.', 400);
  }
  try {
    await c.env.DB.batch([
      query(c.env.DB, 'DELETE FROM service_project WHERE service_id = ?', [id]),
      ...projects.map((project, index) => query(c.env.DB,
        'INSERT INTO service_project (service_id, project_id, display_order) VALUES (?, ?, ?)', [id, project, index + 1])),
    ]);
  } catch (error) {
    if (String(error).includes('FOREIGN KEY constraint failed')) return failure(c, 'A selected project no longer exists.', 409);
    throw error;
  }
  return invalidatePublicCache(c.env.DB), c.redirect('/admin/services/edit/' + id, 303);
});

for (const category of ['settings', 'footer', 'seo'] as const) {
  const title = { settings: 'Website settings', footer: 'Footer settings', seo: 'SEO settings' }[category];
  const keys = category === 'seo' ? publicSettings.filter(key => key.startsWith('seo_')) :
    category === 'footer' ? publicSettings.filter(key => /^(footer_|social_)/.test(key)) :
      [...publicSettings, 'business_start_date', 'jpy_lkr_rate'];
  pages.get('/' + category, async c => {
    const found = await rows(c.env.DB, 'SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN (' +
      keys.map(() => '?').join(', ') + ')', keys);
    const settings = new Map(found.map(item => [item.setting_key, item.setting_value]));
    return page(c, title, html`${statusBanner(c)}<div class="ad-card"><form class="ad-form" method="post" action="/admin/${category}/save">
      ${keys.map(key => field(key, settings.get(key) ?? ''))}<button class="btn btn-primary">Save</button></form></div>`);
  });
  pages.post('/' + category + '/save', async c => {
    const fields = await c.req.parseBody();
    const changes: [string, string, string][] = [];
    for (const key of keys) {
      if (!Object.hasOwn(fields, key)) continue;
      const value = fields[key];
      if (typeof value !== 'string' || value.length > 4000 || (value.trim() &&
        ((key.startsWith('social_') && key !== 'social_tiktok_enabled' && !safeUrl(value)) ||
        (key.endsWith('og_image') && !safeUrl(value, { relative: true })) ||
        (key === 'ga4_measurement_id' && !/^G-[A-Z0-9]{6,16}$/.test(value.trim())) ||
        (key.startsWith('seo_') && !key.endsWith('og_image') && /[<>]/.test(value))))) {
        return failure(c, 'Invalid setting: ' + key, 400);
      }
      let stored = value.trim();
      if (key === 'whatsapp_number') {
        const normalized = normalizeWhatsAppNumber(value);
        if (normalized === null) {
          return failure(c, 'Invalid setting: ' + key, 400);
        }
        stored = normalized;
      }
      changes.push([key, stored, category]);
    }
    if (changes.length) {
      const statements = [];
      for (let offset = 0; offset < changes.length; offset += 25) {
        const group = changes.slice(offset, offset + 25);
        statements.push(query(c.env.DB, `INSERT INTO site_settings (setting_key, setting_value, category)
          VALUES ${group.map(() => '(?, ?, ?)').join(', ')}
          ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value
          WHERE site_settings.setting_value IS NOT excluded.setting_value`, group.flat()));
      }
      await c.env.DB.batch(statements);
      invalidatePublicCache(c.env.DB);
    }
    return c.redirect('/admin/' + category + '?saved=1', 303);
  });
}

pages.get('/messages', async c => {
  const cursor = parseId(c.req.query('before')) ?? Number.MAX_SAFE_INTEGER;
  const statusFilter = (c.req.query('status') ?? '').trim().toUpperCase();
  const q = (c.req.query('q') ?? '').trim().slice(0, 100);
  const validStatuses = ['NEW', 'READ', 'REPLIED', 'ARCHIVED'];
  const activeStatus = validStatuses.includes(statusFilter) ? statusFilter : '';
  const clauses = ['id < ?'];
  const params: (string | number)[] = [cursor];
  if (activeStatus) { clauses.push('status = ?'); params.push(activeStatus); }
  if (q) {
    clauses.push('(name LIKE ? OR email LIKE ? OR subject LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like);
  }
  const found = await rows(c.env.DB,
    `SELECT id, name, subject, status, created_at FROM contact_messages WHERE ${clauses.join(' AND ')} ORDER BY id DESC LIMIT 101`,
    params);
  return page(c, 'Inquiries', html`<div class="ad-card">
    <form method="get" action="/admin/messages" style="display:flex;gap:.5rem;flex-wrap:wrap">
      <input type="search" name="q" value="${q}" placeholder="Search sender, email, subject..." aria-label="Search inquiries" style="max-width:260px">
      <select name="status" aria-label="Filter by status" style="max-width:160px">
        <option value="">All statuses</option>
        ${validStatuses.map(st => html`<option value="${st}" ${st === activeStatus ? 'selected' : ''}>${st}</option>`)}
      </select>
      <button class="btn btn-outline btn-sm" type="submit">Filter</button>
      ${q || activeStatus ? html`<a class="btn btn-outline btn-sm" href="/admin/messages">Clear</a>` : ''}
    </form>
  </div><div class="ad-card ad-table-wrap"><table><thead><tr><th>Sender</th><th>Subject</th><th>Status</th><th>Received</th></tr></thead><tbody>
    ${found.length ? found.slice(0, 100).map(item => html`<tr><td><a href="/admin/messages/${item.id}">${item.name}</a></td>
      <td>${item.subject}</td><td>${item.status}</td><td>${item.created_at}</td></tr>`) :
      html`<tr><td colspan="4">No customer inquiries found.</td></tr>`}
    </tbody></table>${found.length > 100 ? html`<a href="?before=${found[99]?.id}${activeStatus ? '&status=' + activeStatus : ''}${q ? '&q=' + encodeURIComponent(q) : ''}">Older inquiries</a>` : ''}</div>`);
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
  return page(c, 'Media library', html`${!c.env.MEDIA ? html`<div class="ad-card" role="status">Media storage (R2) is not configured in this environment. File uploads are unavailable until R2 is bound.</div>` : ''}
    <div class="ad-card">
    <form class="ad-form" method="post" enctype="multipart/form-data" action="/admin/media/upload">
      <div class="form-group"><label for="file">Media file</label><input id="file" name="file" type="file" accept="image/png,image/jpeg,image/gif,image/webp,video/mp4,video/webm,video/quicktime" required></div>
      <div class="form-group"><label for="altText">Alt text</label><input id="altText" name="altText" maxlength="300"></div>
      <button class="btn btn-primary" ${!c.env.MEDIA ? 'disabled' : ''}>Upload</button></form></div>
    <div class="ad-card ad-table-wrap"><table><thead><tr><th>File</th><th>MIME type</th><th>Actions</th></tr></thead><tbody>
      ${found.length ? found.map(item => html`<tr><td><a href="${mediaPath(item.file_path) ?? '#'}">${item.original_name}</a></td>
      <td>${item.mime_type}</td><td>${action(`/admin/media/delete/${item.id}`, 'Delete', 'Delete this media file?')}</td></tr>`) :
      html`<tr><td colspan="3">No uploaded media files yet.</td></tr>`}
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
  return result.record ? (invalidatePublicCache(c.env.DB), c.json(budgetResponse(result.record))) : c.json({ message: result.error }, result.status);
});
rest.delete('/budget-ranges/:id', async c => {
  const id = parseId(c.req.param('id'));
  if (!id) return c.body(null, 404);
  await query(c.env.DB, 'DELETE FROM budget_ranges WHERE id = ?', [id]).run();
  invalidatePublicCache(c.env.DB);
  return c.body(null, 204);
});

admin.route('/admin', pages);
admin.route('/api/admin', rest);
