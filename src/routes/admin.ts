import { Hono, type Context } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { bodyLimit } from 'hono/body-limit';
import { html, raw } from 'hono/html';
import { query, rows, timestamp, type Row } from '../db/repository';
import { requireAdmin } from '../auth/admin';
import { safeUrl, sameOrigin } from '../security';
import { emailMode, reply, sendEmail } from '../services/email';
import { normalizeWhatsAppNumber, publicSettings } from '../services/public-content';
import { upload, uploadMax } from '../storage/upload';
import type { AppEnv } from '../types';
import { adminModule, modules, moveContent, parseId, saveContent } from './admin-content';
import { editor, field, mediaOptions } from './admin-fields';
import { adminStyle } from './admin-styles';
import { mediaScript } from './admin-media-script';
import { mediaLibrary, mediaStyle } from './admin-media-ui';
import { archiveMedia, archivedReference, listMedia, mediaPath, mediaUsage, publicMediaUrl, replaceMedia } from '../storage/media-library';
import { imageSettingValue, imageSettings, isImageField } from '../services/image-settings';
import { allowAttempt } from '../services/rate-limit';

const pages = new Hono<AppEnv>({ strict: false });
const rest = new Hono<AppEnv>();
export const admin = new Hono<AppEnv>();
const navigation = [
  ['dashboard', 'Dashboard'], ['messages', 'Inquiries'], ...Object.entries(modules).map(([key, config]) => [key, config.title]),
  ['media', 'Media Library'], ['footer', 'Footer'], ['seo', 'SEO'], ['settings', 'Settings'], ['email-settings', 'Email settings'],
];
type AdminContext = Context<AppEnv>;
type Markup = ReturnType<typeof html>;

function page(c: AdminContext, title: string, body: Markup, status: 200 | 400 | 404 | 409 | 503 = 200) {
  const nonce = c.get('nonce');
  const selected = c.req.path.split('/')[2] || 'dashboard';
  return c.html(html`<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${title} — Tech Titans Admin</title><style nonce="${nonce}">${raw(adminStyle)}${raw(mediaStyle)}
    .ad-template-thumb{object-fit:cover;vertical-align:middle;margin-right:.65rem;border-radius:.25rem}
    @media(max-width:768px){
      body{display:block}.ad-sidebar{width:100%;min-height:0;position:relative}
      .ad-sidebar-logo,.ad-sidebar-footer{padding:1rem 1.5rem}.ad-nav{display:flex;overflow-x:auto;padding:0}
      .ad-nav a{white-space:nowrap}.ad-main{margin-left:0;min-width:0}
      .ad-topbar{padding:1.2rem;gap:1rem}.ad-topbar-user{display:none}
      .ad-content{padding:1rem}.ad-card{padding:1.4rem}
    }</style></head>
    <body><aside class="ad-sidebar"><div class="ad-sidebar-logo"><a href="/admin/dashboard">
    <img src="/wp-content/uploads/2026/03/logo2.png" alt=""><span>Tech Titans</span></a></div>
    <nav class="ad-nav" aria-label="Admin">${navigation.map(([key, label]) =>
      html`<a href="/admin/${key}" class="${key === selected ? 'active' : ''}" ${key === selected ? html`aria-current="page"` : ''}>${label}</a>`)}</nav>
    <div class="ad-sidebar-footer"><a href="/">View site</a></div></aside>
    <div class="ad-main"><header class="ad-topbar"><h1 class="ad-topbar-title">${title}</h1>
    <div class="ad-topbar-actions"><span class="ad-topbar-user">${c.get('admin')}</span>
    <form method="post" action="/admin/logout"><button class="btn btn-outline">Sign out</button></form></div></header>
    <main class="ad-content">${body}</main></div>
    <script nonce="${nonce}">
      const changed = new Set();
      document.querySelector('.ad-nav .active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      document.querySelector('[data-back]')?.addEventListener('click', () => history.back());
      document.addEventListener('input', event => {
        const target = event.target;
        if (target.form?.classList.contains('ad-form')) changed.add(target.form);
        if (target.name === 'jpy_lkr_rate') target.setCustomValidity(target.value && Number(target.value) <= 0 ? 'Enter a positive rate.' : '');
      });
      document.addEventListener('click', event => {
        const cancel = event.target.closest('[data-cancel]');
        if (cancel) {
          const details = cancel.closest('details');
          details.open = false;
          details.querySelector('summary').focus();
        }
      });
      document.addEventListener('submit', event => {
        const form = event.target;
        if (form.hasAttribute('aria-busy')) return event.preventDefault();
        changed.delete(form);
        form.setAttribute('aria-busy', 'true');
      });
      window.addEventListener('pageshow', () => {
        document.querySelectorAll('form[aria-busy]').forEach(form => form.removeAttribute('aria-busy'));
      });
      window.addEventListener('beforeunload', event => {
        if (changed.size) { event.preventDefault(); event.returnValue = true; }
      });
    </script><script nonce="${nonce}">${raw(mediaScript)}</script></body></html>`, status);
}

function failure(c: AdminContext, message: string, status: 400 | 404 | 409 | 503) {
  return page(c, 'Action unavailable', html`<div class="ad-card" role="alert"><p>${message}</p>
    <button class="btn btn-outline" data-back type="button">Go back</button></div>`, status);
}

function action(url: string, label: string, confirm?: string) {
  if (confirm) return html`<details class="ad-confirm"><summary class="btn btn-danger btn-sm">${label}</summary>
    <form method="post" action="${url}"><p>${confirm}</p>
    <button class="btn btn-danger" type="submit">Confirm deletion</button>
    <button class="btn btn-outline" type="button" data-cancel>Cancel</button></form></details>`;
  return html`<form method="post" action="${url}"><button class="btn btn-outline btn-sm">${label}</button></form>`;
}

const placementHints: Record<string, string> = {
  services: 'Public placement: Home (Services grid) & Solutions (Our Services). Only PUBLISHED & Active records appear.',
  projects: 'Public placement: Solutions (Our Work). Client projects & internal products appear when Published, Active and shown on Solutions.',
  team: 'Public placement: About page (Leadership grid) when Active & Public visible.',
  testimonials: 'Public placement: Home (Client Feedback section) when Active. Section hides automatically if none are active.',
  technologies: 'Public placement: Home (Technologies marquee) when Active.',
  stats: 'Public placement: Extra About cards when Active. Company counts use public projects and team records. Set the business start date in Settings.',
  hero: 'The first active banner in display order appears at the top of the selected page. Set a label and destination for each button.',
  faq: 'Public placement: Home, Solutions, or Process depending on the "page" field when PUBLISHED & Active.',
  process: 'Public placement: Process page timeline when Active.',
  navbar: 'Public placement: Header and mobile links. Parent and child links must both be active.',
  'budget-ranges': 'Public placement: Contact page budget dropdown when Active.',
  'home-success-stories': 'Public placement: Home (Client Work & Success Stories slider) when Active.',
  clients: 'Private management records only. Only aggregate verified counts appear in Company Statistics.',
  'social-profiles': 'Public placement: Footer and Contact links. Profiles override legacy links configured in Footer.',
};

const notices = {
  saved: 'Changes saved.',
  deleted: 'Record deleted.',
  reordered: 'Display order updated.',
  unchanged: 'This item cannot move further in that direction.',
};
function afterWrite(c: AdminContext, path: string, kind: keyof typeof notices) {
  const id = crypto.randomUUID();
  setCookie(c, 'TTNOTICE', kind + '.' + id, {
    path: '/admin', httpOnly: true, maxAge: 60, sameSite: 'Lax', secure: c.env.APP_ENV !== 'local',
  });
  return c.redirect(path + '?notice=' + id, 303);
}

function statusBanner(c: AdminContext) {
  const [kind, id] = (getCookie(c, 'TTNOTICE') ?? '').split('.');
  if (!kind || !id || id !== c.req.query('notice') || !Object.hasOwn(notices, kind)) return '';
  deleteCookie(c, 'TTNOTICE', { path: '/admin' });
  return html`<div class="flash-success" role="status">${notices[kind as keyof typeof notices]}</div>`;
}

async function contentPage(c: AdminContext, key: string, edit?: number) {
  const config = adminModule(key);
  if (!config) return failure(c, 'Page not found.', 404);
  const record = edit ? await query(c.env.DB, `SELECT * FROM ${config.table} WHERE id = ?`, [edit]).first<Row>() : null;
  if (edit && !record) return failure(c, 'Record not found.', 404);
  const cursor = parseId(c.req.query('after'));
  const q = (c.req.query('q') ?? '').trim().slice(0, 100);
  const order = config.order ?? 'display_order, id';
  const status = key === 'templates' && ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(c.req.query('status') || '') ? c.req.query('status')! : '';
  const offset = cursor ?? 0;
  const fields = config.fields.split(' ');
  const searchable = fields.filter(name => /^(title|name|label|question|page|client_name|platform|publication_status)(_ja)?$/.test(name) ||
    (key === 'templates' && ['category', 'category_ja', 'slug'].includes(name)));
  const flag = fields.includes('enabled') ? 'enabled' : 'active';
  const terms = searchable.map(column => `instr(lower(${column}), lower(?)) > 0`);
  if (key !== 'templates') terms.push(`CASE WHEN ${flag} = 1 THEN 'active' ELSE 'inactive' END = lower(?)`);
  const conditions = [q ? '(' + terms.join(' OR ') + ')' : '', status ? 'publication_status = ?' : ''].filter(Boolean);
  const where = conditions.length ? ' WHERE ' + conditions.join(' AND ') : '';
  const pageQuery = (after: number) => '?' + new URLSearchParams({
    after: String(after), ...(q ? { q } : {}), ...(status ? { status } : {}),
  });
  const found = await rows(c.env.DB, `SELECT * FROM ${config.table}${where} ORDER BY ${order} LIMIT 101 OFFSET ?`,
    [...(q ? terms.map(() => q) : []), ...(status ? [status] : []), offset]);
  const refs = key === 'projects' ? await rows(c.env.DB, 'SELECT id, name FROM clients ORDER BY name') :
    key === 'navbar' ? await rows(c.env.DB, 'SELECT id, label FROM navbar_items WHERE parent_id IS NULL AND id != ? ORDER BY display_order, id', [edit ?? 0]) : [];
  const media = fields.includes('background_video') || key === 'templates' ?
    mediaOptions(await rows(c.env.DB, "SELECT original_name, file_path FROM media_files WHERE mime_type LIKE 'video/%' AND archived_at IS NULL ORDER BY id DESC LIMIT 200")) : '';
  const links = record && key === 'services' ? await rows(c.env.DB, `SELECT p.id, p.title,
    sp.project_id IS NOT NULL AS selected FROM projects p
    LEFT JOIN service_project sp ON sp.project_id = p.id AND sp.service_id = ?
    ORDER BY p.display_order, p.id`, [edit]) : null;
  const reorder = config.fields.includes('display_order');
  const editMode = Boolean(record);
  const list = html`<div class="ad-card"><h2 class="ad-card-title">${config.title}</h2>
    <form method="get" action="/admin/${key}" class="ad-filters">
      <a class="btn btn-outline btn-sm" href="${editMode ? '/admin/' + key : ''}#ad-editor">Add record</a>
      <input type="search" name="q" value="${q}" placeholder="Filter ${config.title.toLowerCase()}..." aria-label="Filter ${config.title}">
      ${key === 'templates' ? html`<select name="status" aria-label="Publication status">
        <option value="">All statuses</option>
        ${['DRAFT', 'PUBLISHED', 'ARCHIVED'].map(value => html`<option value="${value}" ${value === status ? 'selected' : ''}>${value}</option>`)}
      </select>` : ''}
      <button class="btn btn-outline btn-sm" type="submit">Filter</button>
      ${q || status ? html`<a class="btn btn-outline btn-sm" href="/admin/${key}">Clear</a>` : ''}
    </form>
    <div class="ad-table-wrap">
    <table><thead><tr><th scope="col">Name</th><th scope="col">Status</th>${key === 'templates' ? html`<th scope="col">Category</th><th scope="col">Order</th><th scope="col">Updated</th>` : ''}<th scope="col">Actions</th></tr></thead>
    <tbody>${found.length ? found.slice(0, 100).map(row => html`<tr>
      <td>${key === 'templates' && publicMediaUrl(row.poster_url) ? html`<img class="ad-template-thumb" src="${publicMediaUrl(row.poster_url)}" alt="" width="64" height="40">` : ''}${row.title ?? row.name ?? row.label ?? row.question ?? row.page ?? row.client_name ?? row.platform ?? row.id}</td>
      <td>${row[flag] === 0 ? 'Inactive' : row.publication_status ?? 'Active'}${key === 'templates' && row.featured ? ' · Featured' : ''}</td>
      ${key === 'templates' ? html`<td>${row.category}</td><td>${row.display_order}</td><td>${row.updated_at || '—'}</td>` : ''}
      <td><a class="btn btn-edit btn-sm" href="/admin/${key}/edit/${row.id}">Edit</a>
      ${reorder ? [action(`/admin/${key}/move-up/${row.id}`, 'Move up'), action(`/admin/${key}/move-down/${row.id}`, 'Move down')] : ''}
      ${key === 'templates' ? html`
        <a class="btn btn-outline btn-sm" href="${row.publication_status === 'PUBLISHED' ? '/templates/' + row.slug : '/admin/templates/preview/' + row.id}">Preview</a>
        ${action(`/admin/templates/duplicate/${row.id}`, 'Duplicate as draft')}
        ${action(`/admin/templates/delete/${row.id}`, row.publication_status === 'ARCHIVED' ? 'Restore as draft' : 'Archive')}` :
        action(`/admin/${key}/delete/${row.id}`, 'Delete', 'Delete this record?')}</td></tr>`) :
      html`<tr><td colspan="3">${q ? 'No records match the current filter.' : 'No records found.'}</td></tr>`}</tbody></table></div>
    ${cursor ? html`<a class="btn btn-outline" href="${pageQuery(Math.max(0, offset - 100))}">Previous page</a>` : ''}
    ${found.length > 100 ? html`<a class="btn btn-outline" href="${pageQuery(offset + 100)}">Next page</a>` : ''}</div>`;
  const placement = placementHints[key];
  const previewPanel = key === 'templates' ? html`<aside class="ad-template-preview-panel" id="ad-template-preview" aria-label="Live template card preview">
    <h3 class="ad-card-title">Live card preview</h3>
    <article class="ad-live-card">
      <div class="ad-live-browser" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="ad-live-screen">
        <img data-preview-poster alt="Poster preview" hidden>
        <video data-preview-video muted playsinline loop hidden></video>
      </div>
      <div class="ad-live-body">
        <p class="ad-live-eyebrow" data-preview-category>Category</p>
        <h4 class="ad-live-title" data-preview-title>Template title</h4>
        <p class="ad-live-desc" data-preview-desc></p>
        <p class="ad-live-meta" data-preview-demo></p>
      </div>
    </article>
  </aside>` : '';
  return page(c, config.title, html`${statusBanner(c)}${placement ? html`<div class="ad-card">${placement}</div>` : ''}${editMode ? '' : list}<div class="ad-card">
    <h2 class="ad-card-title" id="ad-editor">${editMode ? 'Edit record' : key === 'templates' ? 'New template' : 'Add record'}</h2>
    <form class="ad-form" action="/admin/${key}/save" method="post">
    ${editMode ? html`<input type="hidden" name="id" value="${record?.id}">` : ''}
    ${media}${editor(config, record, refs)}${previewPanel}
    <div class="ad-save"><button class="btn btn-primary" type="submit">Save</button>
    ${key === 'templates' ? html`<button class="btn btn-outline" type="submit" name="quick_publish" value="1">Publish</button>` : ''}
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
    <div class="ad-card"><h2 class="ad-card-title">Manage website</h2>
      <div class="ad-shortcuts">${navigation.slice(1).map(([key, label]) =>
        html`<a class="btn btn-outline" href="/admin/${key}">${label}</a>`)}</div></div>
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
    if (key === 'templates' && form.quick_publish === '1') {
      form.publication_status = 'PUBLISHED';
    }
    const origin = c.env.APP_ORIGIN || new URL(c.req.url).origin;
    for (const item of config.fields.split(' ').filter(name => isImageField(name) || ['background_video', 'preview_video_url', 'mobile_video_url'].includes(name))) {
      if (await archivedReference(c.env.DB, form[item], origin)) return failure(c, 'Select an active image or video.', 409);
    }
    const saved = await saveContent(c.env.DB, config, form, id);
    if (saved.record) return afterWrite(c, '/admin/' + key, 'saved');
    return failure(c, saved.error, saved.status);
  });
  pages.post('/' + key + '/delete/:id', async c => {
    const id = parseId(c.req.param('id'));
    if (!id) return failure(c, 'Record not found.', 404);
    try {
      if (key === 'navbar' && await query(c.env.DB, 'SELECT id FROM navbar_items WHERE parent_id = ?', [id]).first()) {
        return failure(c, 'Move or remove child links before deleting this parent.', 409);
      }
      const result = key === 'templates' ? await query(c.env.DB, `UPDATE website_templates SET updated_at = ?,
        publication_status = CASE WHEN publication_status = 'ARCHIVED' THEN 'DRAFT' ELSE 'ARCHIVED' END WHERE id = ?`, [timestamp(), id]).run() :
        await query(c.env.DB, `DELETE FROM ${config.table} WHERE id = ?`, [id]).run();
      if (result.meta.changes) return afterWrite(c, '/admin/' + key, 'deleted');
      return failure(c, 'Record not found.', 404);
    } catch (error) {
      if (String(error).includes('FOREIGN KEY constraint failed')) return failure(c, 'This record is referenced by other content.', 409);
      throw error;
    }
  });
  if (config.fields.includes('display_order')) {
    for (const direction of ['up', 'down'] as const) {
      pages.post(`/${key}/move-${direction}/:id`, async c => {
        const id = parseId(c.req.param('id'));
        if (!id) return failure(c, 'Record not found.', 404);
        const moved = await moveContent(c.env.DB, config, id, direction);
        return afterWrite(c, '/admin/' + key, moved ? 'reordered' : 'unchanged');
      });
    }
  }
}

pages.get('/templates/preview/:id', async c => {
  const id = parseId(c.req.param('id'));
  const row = id && await query(c.env.DB, 'SELECT * FROM website_templates WHERE id = ?', [id]).first<Row>();
  if (!row) return failure(c, 'Template not found.', 404);
  return page(c, 'Template preview', html`<div class="ad-card">
    <a href="/admin/templates/edit/${id}">Back to editor</a>
    <h2>${row.title} / ${row.title_ja}</h2><p>${row.publication_status}</p>
    <p>${row.description}</p><p lang="ja">${row.description_ja}</p>
    ${[row.desktop_url || row.poster_url, row.mobile_url, row.screenshot_1_image_url,
      row.screenshot_2_image_url, row.screenshot_3_image_url].map(value => {
      const url = publicMediaUrl(value);
      return url ? html`<p><a href="${url}" target="_blank" rel="noopener"><img src="${url}" width="320" alt="Template mockup"></a></p>` : '';
    })}
  </div>`);
});

pages.post('/templates/duplicate/:id', async c => {
  const id = parseId(c.req.param('id'));
  const config = modules.templates!;
  const source = id && await query(c.env.DB, 'SELECT * FROM website_templates WHERE id = ?', [id]).first<Row>();
  if (!source) return failure(c, 'Template not found.', 404);
  const slug = String(source.slug).slice(0, 58).replace(/-+$/, '') + '-copy-' + crypto.randomUUID().slice(0, 8);
  const saved = await saveContent(c.env.DB, config, {
    ...source, slug, featured: 0, publication_status: 'DRAFT',
  }, null);
  return saved.record ? afterWrite(c, '/admin/templates/edit/' + saved.record.id, 'saved') : failure(c, saved.error, saved.status);
});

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
  return afterWrite(c, '/admin/services/edit/' + id, 'saved');
});

for (const category of ['settings', 'footer', 'seo'] as const) {
  const title = { settings: 'Website settings', footer: 'Footer settings', seo: 'SEO settings' }[category];
  const keys = category === 'seo' ? publicSettings.filter(key => key.startsWith('seo_')) :
    category === 'footer' ? publicSettings.filter(key => /^(footer_|social_)/.test(key)) :
      [...publicSettings.filter(key => !/^(seo_|footer_|social_)/.test(key) && key !== 'contact_whatsapp'), 'business_start_date', 'jpy_lkr_rate'];
  pages.get('/' + category, async c => {
    const found = await rows(c.env.DB, 'SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN (' +
      keys.map(() => '?').join(', ') + ')', keys);
    const settings = new Map(found.map(item => [item.setting_key, item.setting_value]));
    const groups = new Map<string, string[]>();
    for (const key of keys) {
      const group = category === 'seo' ?
        /^seo_(.+?)_(?:title|description|keywords|og_image)(?:_ja)?$/.exec(key)?.[1]?.replaceAll('-', ' ') ?? 'Site defaults' :
        key === 'branding_logo_image_url' ? 'Branding' :
        key.startsWith('home_') && imageSettings.some(name => name === key) ? 'Homepage backgrounds' :
        key.startsWith('social_') ? 'Legacy social links' : key.startsWith('footer_') ? 'Footer' :
          /^(contact_|whatsapp_)/.test(key) ? 'Contact and WhatsApp' : 'General';
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group)!.push(key);
    }
    return page(c, title, html`${statusBanner(c)}<div class="ad-card"><form class="ad-form" method="post" action="/admin/${category}/save">
      ${category === 'footer' ? html`<p><a href="/admin/social-profiles">Social profiles</a> take priority over legacy links below.</p>` : ''}
      ${[...groups].map(([label, names]) => html`<fieldset><legend>${label}</legend><div class="ad-grid">
        ${names.map(key => field(key, settings.get(key) ?? ''))}</div></fieldset>`)}
      <div class="ad-save"><button class="btn btn-primary">Save</button></div></form></div>`);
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
      if (imageSettings.some(name => name === key) && stored && !imageSettingValue(key, stored)) {
        return failure(c, 'Invalid image setting: ' + key, 400);
      }
      if (isImageField(key) && await archivedReference(c.env.DB, stored, c.env.APP_ORIGIN || new URL(c.req.url).origin)) {
        return failure(c, 'Select an active image.', 409);
      }
      if (key === 'business_start_date' && stored) {
        const date = new Date(stored + 'T00:00:00Z');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(stored) || !Number.isFinite(date.getTime()) ||
          date.toISOString().slice(0, 10) !== stored || date.getTime() > Date.now() || stored.startsWith('0000')) {
          return failure(c, 'Enter a valid business start date on or before today.', 400);
        }
      }
      if (key === 'jpy_lkr_rate' && stored && (!/^\d+(?:\.\d+)?$/.test(stored) ||
        !Number.isFinite(Number(stored)) || Number(stored) <= 0)) {
        return failure(c, 'Enter a positive decimal exchange rate.', 400);
      }
      if (key === 'social_tiktok_enabled' && !['', 'true', 'false', '1', '0'].includes(stored)) {
        return failure(c, 'Select whether TikTok is enabled.', 400);
      }
      if (key === 'contact_email' && stored && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(stored)) {
        return failure(c, 'Enter a valid contact email address.', 400);
      }
      if (key === 'whatsapp_number') {
        const normalized = normalizeWhatsAppNumber(value);
        if (normalized === null) {
          return failure(c, 'Invalid setting: ' + key, 400);
        }
        stored = normalized;
      }
      changes.push([key, stored, category]);
    }
    if (!changes.length) return failure(c, 'No recognized settings were submitted.', 400);
    const statements = [];
    for (let offset = 0; offset < changes.length; offset += 25) {
      const group = changes.slice(offset, offset + 25);
      statements.push(query(c.env.DB, `INSERT INTO site_settings (setting_key, setting_value, category)
        VALUES ${group.map(() => '(?, ?, ?)').join(', ')}
        ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value
        WHERE site_settings.setting_value IS NOT excluded.setting_value`, group.flat()));
    }
    await c.env.DB.batch(statements);
    return afterWrite(c, '/admin/' + category, 'saved');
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
    `SELECT id, name, subject, status, created_at, notification_status FROM contact_messages WHERE ${clauses.join(' AND ')} ORDER BY id DESC LIMIT 101`,
    params);
  return page(c, 'Inquiries', html`<div class="ad-card">
    <form method="get" action="/admin/messages" class="ad-filters">
      <input type="search" name="q" value="${q}" placeholder="Search sender, email, subject..." aria-label="Search inquiries">
      <select name="status" aria-label="Filter by status">
        <option value="">All statuses</option>
        ${validStatuses.map(st => html`<option value="${st}" ${st === activeStatus ? 'selected' : ''}>${st}</option>`)}
      </select>
      <button class="btn btn-outline btn-sm" type="submit">Filter</button>
      ${q || activeStatus ? html`<a class="btn btn-outline btn-sm" href="/admin/messages">Clear</a>` : ''}
    </form>
  </div><div class="ad-card ad-table-wrap"><table><thead><tr><th>Sender</th><th>Subject</th><th>Status</th><th>Notification</th><th>Received</th></tr></thead><tbody>
    ${found.length ? found.slice(0, 100).map(item => html`<tr><td><a href="/admin/messages/${item.id}">${item.name}</a></td>
      <td>${item.subject}</td><td>${item.status}</td><td>${item.notification_status ?? "Unknown"}</td><td>${String(item.created_at ?? "").slice(0, 16)}</td></tr>`) :
      html`<tr><td colspan="5">No customer inquiries found.</td></tr>`}
    </tbody></table>${found.length > 100 ? html`<a href="?before=${found[99]?.id}${activeStatus ? '&status=' + activeStatus : ''}${q ? '&q=' + encodeURIComponent(q) : ''}">Older inquiries</a>` : ''}</div>`);
});
pages.get('/messages/:id', async c => {
  const id = parseId(c.req.param('id'));
  if (!id) return failure(c, 'Inquiry not found.', 404);
  const item = await query(c.env.DB, 'SELECT * FROM contact_messages WHERE id = ?', [id]).first<Row>();
  if (!item) return failure(c, 'Inquiry not found.', 404);
  const history = await rows(c.env.DB, 'SELECT reply_body, created_at, delivery_state FROM inquiry_replies WHERE message_id = ? ORDER BY created_at DESC LIMIT 100', [id]);
  return page(c, 'Inquiry', html`<div class="ad-card"><h2 class="ad-card-title">${item.subject || 'Customer inquiry'}</h2>
    <p>Notification delivery · ${item.notification_status ?? "Unknown"}</p><p>${item.name} · ${item.email} · ${item.status}</p><p>${item.phone} · ${item.company}</p>
    <p>${item.project_type} · ${item.budget} · ${item.custom_budget}</p>
    ${item.template_slug ? html`<p>Requested template · <a href="/templates/${item.template_slug}?lang=${item.template_locale}">${item.template_title}</a> · ${item.template_locale}</p>` : ''}<pre>${item.message}</pre>
    ${item.reply_delivery_status ? html`<p>Latest reply: ${item.reply_delivery_status}</p>` : ''}
    ${history.map(attempt => html`<div class="ad-card"><p>${attempt.created_at} · ${attempt.delivery_state}</p><pre>${attempt.reply_body}</pre></div>`)}
    ${item.status === 'NEW' ? action(`/admin/messages/read/${id}`, 'Mark as read') : ''}
    ${action(`/admin/messages/archive/${id}`, 'Archive')}
    ${action(`/admin/messages/delete/${id}`, 'Delete', 'Permanently delete this inquiry and its reply history?')}
    </div><div class="ad-card"><form class="ad-form" action="/admin/messages/reply/${id}" method="post">
    <input type="hidden" name="key" value="${crypto.randomUUID()}">
    <div class="form-group"><label for="reply">Reply</label><textarea id="reply" name="reply" maxlength="4000" required></textarea></div>
    <div>${emailMode(c.env) === 'disabled' ? html`<p>Email is disabled in this environment. Inquiries are still saved.</p>` :
      html`<button class="btn btn-primary" name="mode" value="send">Send reply</button>`}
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
  const list = await listMedia(c.env.DB, new URL(c.req.url).searchParams);
  return page(c, 'Media Library', html`${statusBanner(c)}${mediaLibrary(list, !!c.env.MEDIA)}`);
});

async function uploadMedia(c: AdminContext, imageOnly: boolean) {
  if (!await allowAttempt(c.env.DB, 'media-upload', c.get('admin'), 40, 600)) {
    return { status: 429 as const, error: 'Upload limit reached. Try again in ten minutes.' };
  }
  const form = await c.req.parseBody();
  return upload(c.env, form.file, imageOnly, form.altText, c.get('admin'));
}

pages.post('/media/upload', async c => {
  const result = await uploadMedia(c, false);
  return result.status === 200 ? afterWrite(c, '/admin/media', 'saved') :
    result.status === 429 ? c.text(result.error, 429) : failure(c, result.error, result.status);
});

pages.get('/media/:id', async c => {
  const id = parseId(c.req.param('id'));
  const record = id && await query(c.env.DB, 'SELECT * FROM media_files WHERE id = ?', [id]).first<Row>();
  const key = record && mediaPath(record.file_path);
  if (!record || !key) return failure(c, 'Media file not found.', 404);
  const usage = await mediaUsage(c.env.DB, key);
  const url = publicMediaUrl(record.file_path);
  const image = String(record.mime_type).startsWith('image/');
  return page(c, 'Media details', html`${statusBanner(c)}<div class="ad-card">
    <p><a href="/admin/media">Back to Media Library</a></p><h2>${record.title || record.original_name}</h2>
    <p>${record.original_name} · ${record.mime_type} · ${record.file_size} bytes · ${record.uploaded_at}</p>
    <p>${record.width && record.height ? [record.width, record.height].join(' × ') : 'Dimensions unavailable'}</p>
    ${record.archived_at ? html`<p>Deleted from public delivery on ${record.archived_at}. The object is available for recovery.</p>
      <form method="post" action="/admin/media/restore/${id}"><button class="btn btn-primary">Restore</button></form>` :
      html`<p><a href="${url}" target="_blank" rel="noopener">Open full-size file</a></p>
      ${image ? html`<img class="ad-preview" alt="${record.alt_text || ''}" src="${url}">` : ''}
      <form class="ad-form" method="post" action="/admin/media/metadata/${id}">
        <label>Title <input name="title" maxlength="200" value="${record.title}"></label>
        <label>Alt text <input name="altText" maxlength="300" value="${record.alt_text}"></label>
        <button class="btn btn-primary">Save metadata</button>
      </form>`}
    <h3>Usage, including drafts</h3>
    ${usage.length ? html`<ul>${usage.map(item => html`<li>${item.field} · ${item.uses}</li>`)}</ul>` : html`<p>No stored references found.</p>`}
    ${!record.archived_at && image && usage.length ? html`<form class="ad-form" method="post" action="/admin/media/replace/${id}"
      data-media-confirm="Update these image references, including published content? The original file will remain available.">
      ${field('replacement_image_url', '')}
      <button class="btn btn-outline">Replace references</button></form>` : ''}
    </div>`);
});

pages.post('/media/metadata/:id', async c => {
  const id = parseId(c.req.param('id'));
  if (!id) return failure(c, 'Media file not found.', 404);
  const form = await c.req.parseBody();
  if (typeof form.title !== 'string' || typeof form.altText !== 'string' || form.title.length > 200 || form.altText.length > 300) {
    return failure(c, 'Enter a title up to 200 characters and alt text up to 300 characters.', 400);
  }
  const result = await query(c.env.DB, 'UPDATE media_files SET title = ?, alt_text = ?, updated_at = ? WHERE id = ? AND archived_at IS NULL',
    [form.title.trim(), form.altText.trim(), timestamp(), id]).run();
  if (!result.meta.changes) return failure(c, 'Active media file not found.', 404);
  console.info(JSON.stringify({ event: 'media_metadata_updated', id }));
  return afterWrite(c, '/admin/media/' + id, 'saved');
});

pages.post('/media/replace/:id', async c => {
  const id = parseId(c.req.param('id'));
  const form = await c.req.parseBody();
  const path = mediaPath(form.replacement_image_url);
  if (!id || !path) return failure(c, 'Choose an active image from the Media Library.', 400);
  const target = await query(c.env.DB, 'SELECT id FROM media_files WHERE file_path IN (?, ?) AND archived_at IS NULL LIMIT 1',
    [path, '/' + path]).first<number>('id');
  if (!target) return failure(c, 'Replacement image not found.', 404);
  if (!c.env.MEDIA) return failure(c, 'Media storage is unavailable.', 503);
  const object = await c.env.MEDIA.head(path);
  if (!object?.httpMetadata?.contentType?.startsWith('image/')) return failure(c, 'Replacement object is unavailable.', 409);
  const changed = await replaceMedia(c.env.DB, id, target, c.env.APP_ORIGIN || new URL(c.req.url).origin);
  if (changed === null) return failure(c, 'Choose a different active image.', 409);
  return afterWrite(c, '/admin/media/' + id, changed ? 'saved' : 'unchanged');
});

pages.post('/media/delete/:id', async c => {
  const id = parseId(c.req.param('id'));
  const status = id ? await archiveMedia(c.env.DB, id) : 404;
  if (status === 404) return failure(c, 'Media file not found.', 404);
  if (status === 409) return failure(c, 'Remove content references before deleting this file.', 409);
  return afterWrite(c, '/admin/media', 'deleted');
});

pages.post('/media/restore/:id', async c => {
  const id = parseId(c.req.param('id'));
  if (!id) return failure(c, 'Media file not found.', 404);
  const record = await query(c.env.DB, 'SELECT file_path FROM media_files WHERE id = ? AND archived_at IS NOT NULL',
    [id]).first<string>('file_path');
  const key = mediaPath(record);
  if (!key) return failure(c, 'Deleted media file not found.', 404);
  if (!c.env.MEDIA || !await c.env.MEDIA.head(key)) return failure(c, 'Stored object is unavailable.', 503);
  await query(c.env.DB, 'UPDATE media_files SET archived_at = NULL, updated_at = ? WHERE id = ?', [timestamp(), id]).run();
  console.info(JSON.stringify({ event: 'media_restored', id }));
  return afterWrite(c, '/admin/media/' + id, 'saved');
});

pages.get('/email-settings', c => page(c, 'Email settings', html`<div class="ad-card">
  <p>Delivery provider: ${emailMode(c.env)}</p><p>Worker bindings control the sender and delivery credentials.</p>
  ${c.env.APP_ENV === 'staging' ? html`<p>Staging saves test inquiries without sending notifications or replies to real addresses.</p>` : ''}
  ${emailMode(c.env) === 'mock' ? html`<p>Local messages use a mock provider.</p>` : ''}</div>`));

rest.get('/media', async c => {
  const params = new URL(c.req.url).searchParams;
  return c.json(await listMedia(c.env.DB, params, params.get('images') === '1'));
});
for (const [path, imageOnly] of [['/uploads/image', true], ['/media/upload', false]] as const) {
  rest.post(path, async c => {
    const result = await uploadMedia(c, imageOnly);
    return result.status === 200
      ? c.json({ url: result.url, id: result.id }) : c.json({ error: result.error }, result.status);
  });
}
rest.get('/email-settings', c => c.json({ provider: emailMode(c.env), mailFrom: c.env.EMAIL_FROM ?? null }));
rest.put('/email-settings', c => c.json({ message: 'Manage the delivery provider through Worker bindings.' }, 409));
rest.post('/email-settings/test', async c => {
  if (emailMode(c.env) !== 'mock') return c.json({ message: 'The test endpoint requires local mock mode.' }, 409);
  const result = await sendEmail(c.env, { to: 'test@example.invalid', subject: 'Test', text: 'Mock', key: crypto.randomUUID() });
  return c.json({ status: result.state });
});

const budget = modules['budget-ranges']!;
function budgetResponse(row: Row) {
  return { id: row.id, label: row.label, labelJa: row.label_ja, rangeType: row.range_type, minPrice: row.min_price, maxPrice: row.max_price,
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
  const result = await saveContent(c.env.DB, budget, { label: data.label, label_ja: data.labelJa, range_type: data.rangeType,
    min_price: data.minPrice, max_price: data.maxPrice, currency: data.currency,
    display_order: id && data.displayOrder === 0 ? undefined : data.displayOrder, active: data.active }, id);
  return result.record ? (c.json(budgetResponse(result.record))) : c.json({ message: result.error }, result.status);
});
rest.delete('/budget-ranges/:id', async c => {
  const id = parseId(c.req.param('id'));
  if (!id) return c.body(null, 404);
  await query(c.env.DB, 'DELETE FROM budget_ranges WHERE id = ?', [id]).run();
  return c.body(null, 204);
});

admin.route('/admin', pages);
admin.route('/api/admin', rest);
