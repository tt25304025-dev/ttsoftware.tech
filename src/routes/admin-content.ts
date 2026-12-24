import { query, timestamp, type Row } from '../db/repository';
import { safeUrl } from '../security';
import { templateSlugPattern } from '../services/template-inquiry';
import { mediaPath } from '../storage/media-library';
import { urlFields } from '../services/public-content';

export type Module = { table: string; title: string; fields: string; order?: string };
const visibility = 'display_order active';
const publishing = 'seo_title seo_description publication_status featured ' + visibility;

export const templateImages = ['poster_url', 'desktop_url', 'mobile_url', 'screenshot_1_image_url', 'screenshot_2_image_url', 'screenshot_3_image_url'] as const;
export const templateVideos = ['preview_video_url', 'mobile_video_url'] as const;
export const modules: Record<string, Module> = {
  templates: { table: 'website_templates', title: 'Templates', fields:
    'slug title title_ja category category_ja description description_ja overview overview_ja business_types business_types_ja included_pages included_pages_ja features features_ja customization customization_ja seo_title seo_title_ja seo_description seo_description_ja poster_url desktop_url mobile_url screenshot_1_image_url screenshot_2_image_url screenshot_3_image_url preview_video_url mobile_video_url demo_url featured display_order publication_status' },
  services: { table: 'services', title: 'Services', fields:
    'title title_ja solution_key slug card_summary card_summary_ja description description_ja category_code category_label features customer_problems target_customers business_benefits typical_deliverables image_url icon_svg accent_color solutions_visible ' + publishing },
  projects: { table: 'projects', title: 'Projects', fields:
    'title title_ja solution_key slug card_summary card_summary_ja description description_ja category project_type industry client_id country development_status image_url live_url demo_url is_live technologies business_problem our_solution main_features verified_outcomes solutions_visible ' + publishing },
  team: { table: 'team_members', title: 'Team', fields:
    'name name_ja role role_ja bio bio_ja expertise image_url linkedin_url twitter_url portfolio_url professional_url department public_visible ' + visibility },
  testimonials: { table: 'testimonials', title: 'Testimonials', fields:
    'client_name client_title client_title_ja client_company content content_ja avatar_url rating ' + visibility },
  technologies: { table: 'technologies', title: 'Technologies', fields: 'name logo_url category ' + visibility },
  stats: { table: 'global_stats', title: 'Statistics', fields:
    'label label_ja stat_key stat_value suffix description description_ja icon accent_color page_group ' + visibility },
  hero: { table: 'hero_sections', title: 'Hero', fields:
    'page eyebrow eyebrow_ja title title_ja title_highlight title_highlight_ja subtitle subtitle_ja cta_primary_text cta_primary_text_ja cta_primary_url cta_secondary_text cta_secondary_text_ja cta_secondary_url background_video background_image ' + visibility },
  faq: { table: 'faq_items', title: 'FAQ', fields:
    'question question_ja answer answer_ja solution_key category page publication_status featured ' + visibility },
  process: { table: 'process_steps', title: 'Process', fields:
    'title title_ja step_number description description_ja duration image_url icon accent_color ' + visibility },
  navbar: { table: 'navbar_items', title: 'Navigation', fields: 'label label_ja menu_slot url parent_id ' + visibility },
  'budget-ranges': { table: 'budget_ranges', title: 'Budget ranges', fields:
    'label range_type min_price max_price currency label_ja ' + visibility },
  'home-success-stories': { table: 'home_success_stories', title: 'Homepage stories', fields:
    'title title_ja subtitle subtitle_ja client_name industry industry_ja service_name service_name_ja website_url status_badge status_badge_ja main_image_url logo_image_url button_text button_text_ja button_link highlights_json highlights_json_ja ' + visibility },
  clients: { table: 'clients', title: 'Clients', fields: 'name country industry website_url notes verified active', order: 'id' },
  'social-profiles': { table: 'social_profiles', title: 'Social profiles', fields: 'platform profile_url enabled display_order' },
};

export const booleans = new Set(['is_live', 'featured', 'active', 'public_visible', 'verified', 'enabled', 'solutions_visible']);
export const numbers = new Set(['parent_id', 'client_id', 'step_number', 'rating', 'display_order', 'min_price', 'max_price']);
export const multiline = new Set('card_summary card_summary_ja description description_ja seo_description features customer_problems target_customers business_benefits typical_deliverables technologies business_problem our_solution main_features verified_outcomes bio bio_ja content content_ja subtitle subtitle_ja question question_ja answer answer_ja highlights_json highlights_json_ja notes overview overview_ja business_types business_types_ja included_pages included_pages_ja features_ja customization customization_ja seo_description_ja'.split(' '));
const required = new Set('name title client_name content label question answer stat_value page step_number platform'.split(' '));
export const options: Record<string, readonly string[]> = {
  publication_status: ['DRAFT', 'PUBLISHED', 'ARCHIVED'], project_type: ['CLIENT', 'INTERNAL_PRODUCT', 'DEMO'],
  development_status: ['COMPLETED', 'LIVE', 'IN_DEVELOPMENT', 'ARCHIVED'],
  range_type: ['STANDARD', 'NOT_SURE', 'CUSTOM_REQUEST'], currency: ['JPY', 'LKR'],
};
const defaults: Record<string, string | number> = {
  publication_status: 'DRAFT', project_type: 'CLIENT', development_status: 'COMPLETED',
  range_type: 'STANDARD', currency: 'JPY', active: 0, public_visible: 1, solutions_visible: 1, verified: 0, rating: 5, display_order: 0,
};

export function fieldDefault(field: string, module: Module) {
  // Modules with an explicit status stay private until published.
  if (field === 'active' && module.fields.includes('publication_status')) return 1;
  return defaults[field] ?? '';
}

export const adminModule = (key: string) => Object.hasOwn(modules, key) ? modules[key] : undefined;

export function parseId(raw?: string) {
  const id = Number(raw);
  return raw && /^\d+$/.test(raw) && Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function isRequired(module: Module, field: string) {
  if (module.table === 'website_templates' && ['slug', 'title', 'title_ja', 'category', 'category_ja'].includes(field)) return true;
  return required.has(field) &&
    !(field === 'page' && module.table === 'faq_items') &&
    !(field === 'client_name' && module.table === 'home_success_stories') &&
    !(field === 'label' && module.table === 'budget_ranges');
}

function fieldValue(module: Module, field: string, given: unknown, previous: Row | null) {
  const value = given === undefined ? previous?.[field] ?? fieldDefault(field, module) : given;
  const mandatory = isRequired(module, field);
  if (booleans.has(field)) {
    if ([true, 1, '1', 'true', 'on'].includes(value as string)) return 1;
    if ([false, 0, '0', 'false', '', null].includes(value as string)) return 0;
    throw new Error('Invalid ' + field);
  }
  if (numbers.has(field)) {
    if (value === '' || value === null) {
      if (mandatory) throw new Error('Required ' + field);
      return field === 'display_order' ? 0 : field === 'rating' ? 5 : null;
    }
    const numeric = Number(value);
    if ((typeof value !== 'number' && (typeof value !== 'string' || !/^\d+$/.test(value))) ||
      !Number.isSafeInteger(numeric) || numeric < 0 || (['step_number', 'parent_id', 'client_id'].includes(field) && !numeric) || (field === 'rating' && (numeric < 1 || numeric > 5))) {
      throw new Error('Invalid ' + field);
    }
    return numeric;
  }
  if (value === null && !mandatory) return null;
  if (typeof value !== 'string') throw new Error('Invalid ' + field);
  const text = value.trim();
  const limit = multiline.has(field) ? 16000 : urlFields.has(field) || field === 'profile_url' ? 500 : 300;
  if (text.length > limit || (mandatory && !text)) throw new Error('Invalid ' + field);
  if (options[field] && !options[field].includes(text) && text !== previous?.[field]) throw new Error('Invalid ' + field);
  if (field === 'solution_key' && text && !/^[a-z0-9][a-z0-9-]{0,79}$/.test(text)) throw new Error('Invalid solution key');
  if (field === 'menu_slot' && text && !/^(home|solutions|process|about|contact)$/.test(text)) {
    throw new Error('Invalid navigation slot');
  }
  if (text && (urlFields.has(field) || field === 'profile_url')) {
    const url = safeUrl(text, { relative: field !== 'profile_url', contact: field === 'url' });
    if (!url) throw new Error('Invalid ' + field);
    return url;
  }
  if (field.startsWith('highlights_json') && text) {
    const parsed: unknown = JSON.parse(text);
    if (!Array.isArray(parsed) || parsed.length > 20 || parsed.some(item =>
      typeof item === 'string' ? item.length > 200 : !item || typeof item.text !== 'string' ||
      item.text.length > 200 || (item.dotColor && !/^#[\da-f]{3,8}$/i.test(item.dotColor)))) {
      throw new Error('Invalid highlights');
    }
  }
  return text || (module.table === 'budget_ranges' && field === 'label' ? '' : null);
}


type Profile = Record<string, unknown>;
export function getProfile(data: unknown): Profile {
  if (typeof data === 'string') data = JSON.parse(data);
  return data && typeof data === 'object' && !Array.isArray(data) ? data as Profile : {};
}

export function presentationFields(module: Module) {
  return module.table === 'services'
    ? ['needs', 'benefits', 'capabilities', 'imageAlt']
    : ['tags', 'imageAlt'];
}

function editPresentation(module: Module, given: Record<string, unknown>, previous: Row | null) {
  if (!Object.keys(given).some(key => key.startsWith('presentation_'))) return;
  const profile = getProfile(previous?.presentation_json);
  for (const locale of ['en', 'ja']) {
    const copy = getProfile(profile[locale]);
    for (const key of presentationFields(module)) {
      const value = given['presentation_' + locale + '_' + key];
      if (value === undefined) continue;
      if (typeof value !== 'string' || value.length > 16000) throw new Error('Invalid presentation');
      if (key === 'imageAlt') {
        if (value.length > 300) throw new Error('Alt text is too long');
        copy[key] = value.trim();
      } else {
        const lines = value.split(/\r?\n/).map(item => item.trim()).filter(Boolean);
        if (lines.length > 30 || lines.some(item => item.length > 500)) throw new Error('Invalid presentation list');
        copy[key] = [...new Set(lines)];
      }
    }
    profile[locale] = copy;
  }
  if (module.table === 'projects' && given.presentation_preview !== undefined) {
    profile.isPreviewIllustration = given.presentation_preview === '1';
  }
  return JSON.stringify(profile);
}

export async function saveContent(db: D1Database, module: Module, given: Record<string, unknown>, id: number | null) {
  const columns = module.fields.split(' ');
  const previous = id ? await query(db, `SELECT * FROM ${module.table} WHERE id = ?`, [id]).first<Row>() : null;
  if (id && !previous) return { status: 404 as const, error: 'Record not found.' };
  let values: (string | number | null)[];
  let current = '';
  const mediaGuards: string[] = [];
  const mediaBindings: string[] = [];
  try {
    values = columns.map(field => {
      current = field;
      if (field.startsWith('highlights_json')) {
        const lines = given[field.replace('highlights_json', 'highlights_lines')];
        if (typeof lines === 'string') {
          const before = JSON.parse(String(previous?.[field] ?? '[]'));
          const items = lines.split(/\r?\n/).map(value => value.trim()).filter(Boolean);
          given[field] = JSON.stringify(items.map(text =>
            before.find((item: { text: string }) => item?.text === text) ?? text));
        }
      }
      return fieldValue(module, field, given[field], previous);
    });
    if (module.table === 'website_templates') {
      const slug = String(values[columns.indexOf('slug')]);
      if (slug.length > 80 || !templateSlugPattern.test(slug) || (previous && slug !== previous.slug)) {
        return { status: 400 as const, error: 'Use a unique lowercase slug. The slug is fixed after creation.' };
      }
      for (const field of ['description', 'description_ja']) {
        const index = columns.indexOf(field);
        values[index] ??= '';
      }
      const demo = values[columns.indexOf('demo_url')];
      if (demo && (!safeUrl(demo) || new URL(String(demo)).protocol !== 'https:')) {
        return { status: 400 as const, error: 'Enter an HTTPS demo URL.' };
      }
      for (const field of [...templateImages, ...templateVideos]) {
        const index = columns.indexOf(field);
        if (!values[index]) continue;
        const path = mediaPath(values[index]);
        const type = (templateVideos as readonly string[]).includes(field) ? 'video/%' : 'image/%';
        if (!path || !await query(db, `SELECT id FROM media_files
          WHERE file_path IN (?, ?) AND archived_at IS NULL AND mime_type LIKE ?`, [path, '/' + path, type]).first()) {
          return { status: 400 as const, error: 'Choose active Media Library files of the matching type.' };
        }
        values[index] = '/' + path;
        mediaGuards.push('EXISTS (SELECT 1 FROM media_files WHERE file_path IN (?, ?) AND archived_at IS NULL AND mime_type LIKE ?)');
        mediaBindings.push(path, '/' + path, type);
      }
      columns.push('updated_at');
      values.push(timestamp());
    }
    if (module.table === 'navbar_items') {
      const parent = values[columns.indexOf('parent_id')];
      if (parent && (parent === id || values[columns.indexOf('menu_slot')] ||
        !await query(db, 'SELECT id FROM navbar_items WHERE id = ? AND parent_id IS NULL', [parent]).first() ||
        (id && await query(db, 'SELECT id FROM navbar_items WHERE parent_id = ?', [id]).first()))) {
        return { status: 400 as const, error: 'Choose a top-level parent. Child links cannot have a slot or children.' };
      }
      if (!values[columns.indexOf('url')] && !values[columns.indexOf('menu_slot')]) {
        return { status: 400 as const, error: 'Provide a destination for this navigation link.' };
      }
    }
    if (module.table === 'services' || module.table === 'projects') {
      current = 'Solutions presentation';
      const presentation = editPresentation(module, given, previous);
      if (presentation !== undefined) {
        columns.push('presentation_json');
        values.push(presentation);
      }
    }

    if (module.table === 'budget_ranges') {
      const type = values[1];
      if (type !== 'STANDARD') {
        values[2] = null;
        values[3] = null;
        values[4] = 'JPY';
      } else if (values[2] !== null && values[3] !== null && Number(values[3]) < Number(values[2])) {
        return { status: 400 as const, error: 'Maximum budget must be at least the minimum.' };
      }
    }
  } catch {
    return { status: 400 as const, error: 'Check ' + current.replaceAll('_', ' ') + '. Enter a valid value and check its length.' };
  }
  if (module.table === 'home_success_stories') {
    columns.push('updated_at');
    values.push(timestamp());
    if (!id) { columns.push('created_at'); values.push(timestamp()); }
  }
  if (!id && module.table === 'clients') { columns.push('created_at'); values.push(timestamp()); }

  try {
    const guard = mediaGuards.join(' AND ');
    const placeholders = columns.map(() => '?').join(', ');
    const statement = id ?
      query(db, `UPDATE ${module.table} SET ${columns.map(column => column + ' = ?').join(', ')}
        WHERE id = ?${guard ? ' AND ' + guard : ''} RETURNING *`, [...values, id, ...mediaBindings]) :
      query(db, `INSERT INTO ${module.table} (${columns.join(', ')})
        SELECT ${placeholders}${guard ? ' WHERE ' + guard : ''} RETURNING *`, [...values, ...mediaBindings]);
    const record = await statement.first<Row>();
    if (record) return { status: 200 as const, record };
    if (guard) return { status: 409 as const, error: 'A selected media file is no longer available. Reload and choose an active file.' };
    return { status: 404 as const, error: 'Record not found.' };
  } catch (error) {
    if (String(error).includes('constraint failed')) return { status: 409 as const, error: 'Check duplicate values and record references.' };
    throw error;
  }
}

export async function moveContent(db: D1Database, module: Module, id: number, direction: 'up' | 'down') {
  // Renumber in one statement so adjacent rows also move when their old orders were tied.
  const offset = direction === 'up' ? -1 : 1;
  const result = await query(db, `WITH ordered AS MATERIALIZED (
    SELECT id, row_number() OVER (ORDER BY display_order, id) AS position FROM ${module.table}
  ), selected AS MATERIALIZED (SELECT position FROM ordered WHERE id = ?),
  neighbor AS MATERIALIZED (
    SELECT o.id, o.position FROM ordered o, selected s WHERE o.position = s.position + ?
  )
  UPDATE ${module.table} SET display_order = (SELECT CASE
    WHEN ordered.id = ? THEN (SELECT position FROM neighbor)
    WHEN ordered.id = (SELECT id FROM neighbor) THEN (SELECT position FROM selected)
    ELSE ordered.position END FROM ordered WHERE ordered.id = ${module.table}.id)
  WHERE EXISTS (SELECT 1 FROM neighbor)`, [id, offset, id]).run();
  return Boolean(result.meta.changes);
}
