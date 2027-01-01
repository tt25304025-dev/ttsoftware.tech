import { query, rows, timestamp, type Row } from '../db/repository';

const references = [
  ['services', 'image_url'], ['projects', 'image_url'], ['team_members', 'image_url'],
  ['process_steps', 'image_url'], ['technologies', 'logo_url'], ['testimonials', 'avatar_url'],
  ['hero_sections', 'background_image'], ['hero_sections', 'background_video'],
  ['home_success_stories', 'main_image_url'], ['home_success_stories', 'logo_image_url'],
  ['site_settings', 'setting_value'],
  ['website_templates', 'poster_url'], ['website_templates', 'preview_video_url'],
  ['website_templates', 'desktop_url'], ['website_templates', 'mobile_url'], ['website_templates', 'mobile_video_url'],
  ['website_templates', 'screenshot_1_image_url'], ['website_templates', 'screenshot_2_image_url'], ['website_templates', 'screenshot_3_image_url'],
] as const;

export function mediaPath(path: unknown) {
  return typeof path === 'string' && /^\/?uploads\/cms\/[a-zA-Z\d_-]+\.[a-z0-9]+$/i.test(path)
    ? path.replace(/^\//, '') : null;
}

export function publicMediaUrl(path: unknown) {
  const key = mediaPath(path);
  return key ? '/' + key : '';
}

export async function listMedia(db: D1Database, params: URLSearchParams, imagesOnly = false) {
  const q = (params.get('q') ?? '').trim().slice(0, 100);
  const type = params.get('type') ?? '';
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime'];
  const mode = imagesOnly ? 'active' : params.get('status') === 'archived' ? 'archived' : 'active';
  const page = Math.max(1, Math.min(100000, Number.parseInt(params.get('page') ?? '1', 10) || 1));
  const sort = params.get('sort') === 'size' ? 'size' : params.get('sort') === 'oldest' ? 'oldest' : 'newest';
  const order = sort === 'size' ? 'file_size DESC, id DESC' : sort === 'oldest' ? 'id ASC' : 'id DESC';
  const where = [mode === 'archived' ? 'archived_at IS NOT NULL' : 'archived_at IS NULL'];
  const binds: unknown[] = [];
  if (q) {
    where.push('(instr(lower(original_name), lower(?)) > 0 OR instr(lower(title), lower(?)) > 0)');
    binds.push(q, q);
  }
  if (imagesOnly) where.push("mime_type LIKE 'image/%'");
  else if (params.get('videos') === '1') where.push("mime_type LIKE 'video/%'");
  if (allowedTypes.includes(type)) {
    where.push('mime_type = ?');
    binds.push(type);
  }
  const selection = 'SELECT id, original_name, title, file_path, mime_type, file_size, alt_text, width, height, uploaded_at FROM media_files';
  const found = await rows(db, selection + ' WHERE ' + where.join(' AND ') + ' ORDER BY ' + order + ' LIMIT 25 OFFSET ?', [...binds, (page - 1) * 24]);
  return {
    records: found.slice(0, 24).map((row): Row & { url: string } => {
      const { file_path, ...data } = row;
      return { ...data, url: publicMediaUrl(file_path) };
    }),
    next: found.length > 24, page, q, type, sort, mode,
  };
}

export async function mediaUsage(db: D1Database, key: string) {
  const sql = references.map(([table, field]) =>
    "SELECT '" + table + '.' + field + "' AS field, COUNT(*) AS uses FROM " + table + ' WHERE instr(lower(' + field + '), lower(?)) > 0');
  return (await rows(db, sql.join(' UNION ALL '), references.map(() => key))).filter(row => row.uses);
}

async function mediaRecord(db: D1Database, id: number) {
  return query(db, 'SELECT id, file_path, mime_type, archived_at FROM media_files WHERE id = ?', [id]).first<Row>();
}

export async function archiveMedia(db: D1Database, id: number) {
  const record = await mediaRecord(db, id);
  const key = mediaPath(record?.file_path);
  if (!key) return 404 as const;
  const conditions = references.map(([table, field]) =>
    'NOT EXISTS (SELECT 1 FROM ' + table + ' WHERE instr(lower(' + field + '), lower(?)) > 0)');
  const result = await query(db,
    'UPDATE media_files SET archived_at = ?, updated_at = ? WHERE id = ? AND ' + conditions.join(' AND '),
    [timestamp(), timestamp(), id, ...references.map(() => key)]).run();
  if (result.meta.changes) console.info(JSON.stringify({ event: 'media_archived', id }));
  return result.meta.changes ? 200 as const : 409 as const;
}

export async function replaceMedia(db: D1Database, id: number, destination: number, origin: string) {
  if (id === destination) return null;
  const [from, to] = await Promise.all([mediaRecord(db, id), mediaRecord(db, destination)]);
  const source = mediaPath(from?.file_path);
  const target = publicMediaUrl(to?.file_path);
  if (!source || !target || from?.archived_at || to?.archived_at ||
      !String(from?.mime_type).startsWith('image/') || !String(to?.mime_type).startsWith('image/')) return null;
  const names = [source, '/' + source, new URL('/' + source, origin).href];
  const statements = references.filter(([, field]) => !['background_video', 'preview_video_url', 'mobile_video_url'].includes(field)).map(([table, field]) => {
    const normalized = "substr(" + field + ",1,min(instr(" + field + "||'?','?'),instr(" + field + "||'#','#'))-1)";
    return query(db, 'UPDATE ' + table + ' SET ' + field + ' = ? WHERE ' +
      normalized + ' IN (?, ?, ?) AND EXISTS (SELECT 1 FROM media_files WHERE id = ? AND archived_at IS NULL)',
    [target, ...names, destination]);
  });
  const outcomes = await db.batch(statements);
  const changed = outcomes.reduce((sum, outcome) => sum + outcome.meta.changes, 0);
  console.info(JSON.stringify({ event: 'media_replaced', id, destination, changed }));
  return changed;
}

export async function archivedReference(db: D1Database, value: unknown, origin: string) {
  if (typeof value !== 'string' || !value) return false;
  try {
    const parsed = new URL(value, origin);
    if (parsed.origin !== new URL(origin).origin) return false;
    const key = mediaPath(parsed.pathname);
    if (!key) return false;
    return !!await query(db, 'SELECT 1 AS archived FROM media_files WHERE file_path IN (?, ?) AND archived_at IS NOT NULL LIMIT 1',
      [key, '/' + key]).first();
  } catch (error) {
    if (error instanceof TypeError) return false;
    throw error;
  }
}
