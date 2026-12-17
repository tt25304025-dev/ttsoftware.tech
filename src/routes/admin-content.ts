import { query, timestamp, type Row } from '../db/repository';
import { safeUrl } from '../security';
import { urlFields } from '../services/public-content';

type Module = { table: string; title: string; fields: string; order?: string };
const visibility = 'display_order active';
const publishing = 'seo_title seo_description publication_status featured ' + visibility;

export const modules: Record<string, Module> = {
  services: { table: 'services', title: 'Services', fields:
    'title title_ja slug card_summary card_summary_ja description description_ja category_code category_label features customer_problems target_customers business_benefits typical_deliverables image_url icon_svg accent_color solutions_visible ' + publishing },
  projects: { table: 'projects', title: 'Projects', fields:
    'title title_ja slug card_summary card_summary_ja description description_ja category project_type industry client_id country development_status image_url live_url demo_url is_live technologies business_problem our_solution main_features verified_outcomes solutions_visible ' + publishing },
  team: { table: 'team_members', title: 'Team', fields:
    'name role role_ja bio bio_ja expertise image_url linkedin_url twitter_url portfolio_url professional_url department public_visible ' + visibility },
  testimonials: { table: 'testimonials', title: 'Testimonials', fields:
    'client_name client_title client_company content avatar_url rating ' + visibility },
  technologies: { table: 'technologies', title: 'Technologies', fields: 'name logo_url category ' + visibility },
  stats: { table: 'global_stats', title: 'Statistics', fields:
    'label stat_key stat_value suffix description icon accent_color page_group ' + visibility },
  hero: { table: 'hero_sections', title: 'Hero', fields:
    'page eyebrow eyebrow_ja title title_ja title_highlight title_highlight_ja subtitle subtitle_ja cta_primary_text cta_primary_url cta_secondary_text cta_secondary_url background_video background_image ' + visibility },
  faq: { table: 'faq_items', title: 'FAQ', fields:
    'question question_ja answer answer_ja category page publication_status featured ' + visibility },
  process: { table: 'process_steps', title: 'Process', fields:
    'title title_ja step_number description description_ja duration icon accent_color ' + visibility },
  navbar: { table: 'navbar_items', title: 'Navigation', fields: 'label label_ja menu_slot url parent_id ' + visibility },
  'budget-ranges': { table: 'budget_ranges', title: 'Budget ranges', fields:
    'label range_type min_price max_price currency ' + visibility },
  'home-success-stories': { table: 'home_success_stories', title: 'Homepage stories', fields:
    'title subtitle client_name industry service_name website_url status_badge testimonial_quote main_image_url logo_image_url button_text button_link highlights_json ' + visibility },
  clients: { table: 'clients', title: 'Clients', fields: 'name country industry website_url notes verified active', order: 'id' },
  'social-profiles': { table: 'social_profiles', title: 'Social profiles', fields: 'platform profile_url enabled display_order' },
};

export const booleans = new Set(['is_live', 'featured', 'active', 'public_visible', 'verified', 'enabled', 'solutions_visible']);
export const numbers = new Set(['parent_id', 'client_id', 'step_number', 'rating', 'display_order', 'min_price', 'max_price']);
export const multiline = new Set('card_summary card_summary_ja description description_ja seo_description features customer_problems target_customers business_benefits typical_deliverables technologies business_problem our_solution main_features verified_outcomes bio bio_ja content subtitle subtitle_ja question question_ja answer answer_ja testimonial_quote highlights_json notes'.split(' '));
export const required = new Set('name title client_name content label question answer stat_value page step_number platform'.split(' '));
export const options: Record<string, readonly string[]> = {
  publication_status: ['DRAFT', 'PUBLISHED', 'ARCHIVED'], project_type: ['CLIENT', 'INTERNAL_PRODUCT', 'DEMO'],
  development_status: ['COMPLETED', 'LIVE', 'IN_DEVELOPMENT', 'ARCHIVED'],
  range_type: ['STANDARD', 'NOT_SURE', 'CUSTOM_REQUEST'], currency: ['JPY', 'LKR'],
};
const defaults: Record<string, string | number> = {
  publication_status: 'DRAFT', project_type: 'CLIENT', development_status: 'COMPLETED',
  range_type: 'STANDARD', currency: 'JPY', active: 1, public_visible: 1, solutions_visible: 1, verified: 1, rating: 5, display_order: 0,
};

export function fieldDefault(field: string) {
  return defaults[field] ?? '';
}

export const adminModule = (key: string) => Object.hasOwn(modules, key) ? modules[key] : undefined;

export function parseId(raw?: string) {
  const id = Number(raw);
  return raw && /^\d+$/.test(raw) && Number.isSafeInteger(id) && id > 0 ? id : null;
}

function fieldValue(module: Module, field: string, given: unknown, previous: Row | null) {
  const value = given === undefined ? previous?.[field] ?? fieldDefault(field) : given;
  const mandatory = required.has(field) &&
    !(field === 'page' && module.table === 'faq_items') &&
    !(field === 'client_name' && module.table === 'home_success_stories') &&
    !(field === 'label' && module.table === 'budget_ranges');
  if (booleans.has(field)) {
    if ([true, 1, '1', 'true', 'on'].includes(value as string)) return 1;
    if ([false, 0, '0', 'false', '', null].includes(value as string)) return 0;
    throw new Error('Invalid ' + field);
  }
  if (numbers.has(field)) {
    if (value === '' || value === null) {
      if (mandatory) throw new Error('Required ' + field);
      return field === 'display_order' ? 0 : null;
    }
    const numeric = Number(value);
    if ((typeof value !== 'number' && (typeof value !== 'string' || !/^\d+$/.test(value))) ||
      !Number.isSafeInteger(numeric) || numeric < 0 || (field === 'rating' && (numeric < 1 || numeric > 5))) {
      throw new Error('Invalid ' + field);
    }
    return numeric;
  }
  if (value === null && !mandatory) return null;
  if (typeof value !== 'string') throw new Error('Invalid ' + field);
  const text = value.trim();
  const limit = multiline.has(field) ? 16000 : urlFields.has(field) ? 500 : 300;
  if (text.length > limit || (mandatory && !text)) throw new Error('Invalid ' + field);
  if (options[field] && !options[field].includes(text) && text !== previous?.[field]) throw new Error('Invalid ' + field);
  if (field === 'menu_slot' && text && !/^(home|solutions|process|about|contact)$/.test(text)) {
    throw new Error('Invalid navigation slot');
  }
  if (text && (urlFields.has(field) || field === 'profile_url')) {
    const url = safeUrl(text, { relative: field !== 'profile_url', contact: field === 'url' });
    if (!url) throw new Error('Invalid ' + field);
    return url;
  }
  if (field === 'highlights_json' && text) {
    const parsed: unknown = JSON.parse(text);
    if (!Array.isArray(parsed) || parsed.length > 20 || parsed.some(item =>
      typeof item === 'string' ? item.length > 200 : !item || typeof item.text !== 'string' ||
      item.text.length > 200 || (item.dotColor && !/^#[\da-f]{3,8}$/i.test(item.dotColor)))) {
      throw new Error('Invalid highlights');
    }
  }
  return text || (module.table === 'budget_ranges' && field === 'label' ? '' : null);
}

export async function saveContent(db: D1Database, module: Module, given: Record<string, unknown>, id: number | null) {
  const columns = module.fields.split(' ');
  const previous = id ? await query(db, `SELECT * FROM ${module.table} WHERE id = ?`, [id]).first<Row>() : null;
  if (id && !previous) return { status: 404 as const, error: 'Record not found.' };
  let values: (string | number | null)[];
  try {
    values = columns.map(field => fieldValue(module, field, given[field], previous));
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
    return { status: 400 as const, error: 'Check the required fields, links, and field lengths.' };
  }
  if (module.table === 'home_success_stories') {
    columns.push('updated_at');
    values.push(timestamp());
    if (!id) { columns.push('created_at'); values.push(timestamp()); }
  }
  if (!id && module.table === 'clients') { columns.push('created_at'); values.push(timestamp()); }

  try {
    const statement = id ?
      query(db, `UPDATE ${module.table} SET ${columns.map(column => column + ' = ?').join(', ')} WHERE id = ? RETURNING *`, [...values, id]) :
      query(db, `INSERT INTO ${module.table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')}) RETURNING *`, values);
    const record = await statement.first<Row>();
    return record ? { status: 200 as const, record } : { status: 404 as const, error: 'Record not found.' };
  } catch (error) {
    if (String(error).includes('constraint failed')) return { status: 409 as const, error: 'Check duplicate values and record references.' };
    throw error;
  }
}

export async function moveContent(db: D1Database, module: Module, id: number, direction: 'up' | 'down') {
  // Renumber in one statement so adjacent rows also move when their old orders were tied.
  const offset = direction === 'up' ? -1 : 1;
  await query(db, `WITH ordered AS MATERIALIZED (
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
}
