import { imageSettings, imageSettingValue } from './image-settings';
import { editorialCopy, translated } from './editorial-copy';
import { query, rows, type Row } from '../db/repository';
import { safeUrl } from '../security';

const flags = new Set(['active', 'featured', 'is_live', 'public_visible']);
export const urlFields = new Set([
  'avatar_url', 'image_url', 'live_url', 'demo_url', 'linkedin_url', 'twitter_url', 'portfolio_url',
  'professional_url', 'website_url', 'logo_url', 'url', 'cta_primary_url', 'cta_secondary_url',
  'background_video', 'background_image', 'main_image_url', 'logo_image_url', 'button_link',
]);

function dto(row: Row, columns: string) {
  const mapped: Record<string, string | number | boolean | null> = {};
  for (const column of columns.split(' ')) {
    const name = column === 'stat_value' ? 'value' : column === 'is_live' ? 'live' :
      column.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());
    const value = row[column] ?? null;
    mapped[name] = flags.has(column) ? value === 1 :
      urlFields.has(column) ? value === '' ? '' : safeUrl(value, { relative: true, contact: column === 'url' }) :
      column === 'accent_color' && typeof value === 'string' && !/^(?:#[\da-f]{3,8}|[a-z]{1,20}|var\(--[\w-]+\))$/i.test(value)
        ? null : value;
  }
  return mapped;
}

const publicLists = {
  services: ['services', "publication_status = 'PUBLISHED'",
    'id solution_key title title_ja slug card_summary card_summary_ja description description_ja category_code category_label features customer_problems target_customers business_benefits typical_deliverables image_url icon_svg accent_color featured solutions_visible publication_status seo_title seo_description active display_order'],
  projects: ['projects', "publication_status = 'PUBLISHED'",
    'id solution_key title title_ja slug card_summary card_summary_ja description description_ja category project_type industry country development_status solutions_visible publication_status featured image_url live_url demo_url is_live technologies business_problem our_solution main_features verified_outcomes seo_title seo_description active display_order'],
  testimonials: ['testimonials', '1', 'id client_name client_title client_title_ja client_company content content_ja avatar_url rating active display_order'],
  technologies: ['technologies', '1', 'id name logo_url category active display_order'],
  stats: ['global_stats', '1', 'id stat_key stat_value suffix label label_ja description description_ja icon accent_color page_group active display_order'],
  faq: ['faq_items', "publication_status = 'PUBLISHED'", 'id question question_ja answer answer_ja category featured publication_status page active display_order'],
  team: ['team_members', 'public_visible = 1', 'id name name_ja role role_ja bio bio_ja expertise professional_url image_url linkedin_url twitter_url portfolio_url department active public_visible display_order'],
  'process-steps': ['process_steps', '1', 'id step_number image_url title title_ja description description_ja duration icon accent_color active display_order'],
  navbar: ['navbar_items', '1', 'id label label_ja menu_slot url parent_id active display_order'],
} as const;

export type PublicList = keyof typeof publicLists;
export const publicListNames = Object.keys(publicLists) as PublicList[];

export async function publicList(db: D1Database, name: PublicList, filter?: string | number): Promise<ReturnType<typeof dto>[]> {
  const [table, published, fields] = publicLists[name];
  const predicate = filter && (name === 'faq' || name === 'team') ?
    (name === 'faq' ? ' AND page = ?' : ' AND id = ?') : '';
  let found = await rows(db, `SELECT ${fields.replaceAll(' ', ', ')}${name === 'services' ? ', presentation_json' : ''} FROM ${table}
    WHERE active = 1 AND ${published}${predicate} ORDER BY display_order, id`, predicate ? [filter] : []);
  if (name === 'stats' && typeof filter === 'string' && filter) {
    const groups: Record<string, string> = { services: 'SERVICES_HERO', projects: 'PROJECTS_STATS', about: 'ABOUT_GLOBAL' };
    const canonical = groups[filter] || filter.replaceAll('-', '_').toUpperCase();
    found = found.filter(row => !String(row.page_group ?? '').trim() ||
      String(row.page_group).split(',').some(group => group.trim().toUpperCase() === canonical));
  }
  const records = found.map(row => {
    const item = dto(row,fields);
    if (name === 'services') {
      try {
        const ja = JSON.parse(String(row.presentation_json || '{}'))?.ja?.capabilities;
        if (Array.isArray(ja)) item.featuresJa = ja.filter(x => typeof x === 'string').join('\n');
      } catch { /* Keep the English list for older records. */ }
    }
    if (name === 'faq') return editorialCopy(item,['question','answer']);
    if (name === 'process-steps') return editorialCopy(item,['title','description','duration']);
    if (name === 'team') return editorialCopy(item,['role','bio','department']);
    return item;
  });
  if (name !== 'navbar') return records;
  return records.filter(row => row.parentId == null).map(row => Object.assign(row, {
    children: records.filter(child => child.parentId === row.id),
  }));
}

export const publicSettings = [
  ...imageSettings,
  'site_name', 'site_tagline', 'contact_email', 'contact_phone', 'contact_whatsapp', 'contact_address',
  'contact_project_types', 'footer_about_text', 'footer_about_text_ja', 'footer_copyright', 'footer_copyright_ja', 'social_tiktok_enabled',
  'whatsapp_number', 'whatsapp_message', 'social_facebook', 'social_github', 'social_instagram',
  'social_linkedin', 'social_tiktok', 'social_twitter', 'social_youtube',
  'seo_title', 'seo_description', 'seo_keywords', 'seo_og_image', 'seo_title_ja', 'seo_description_ja',
  'ga4_measurement_id',
  ...['home', 'about', 'contact', 'services', 'projects', 'solutions', 'process', 'privacy-policy', 'cookie-policy', 'terms-and-conditions']
    .flatMap(page => ['title', 'description', 'keywords', 'og_image', 'title_ja', 'description_ja'].map(field => `seo_${page}_${field}`)),
];

export function normalizeWhatsAppNumber(raw: unknown): string | null {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const compact = trimmed.replace(/[\s\-().]/g, '');
  const digits = compact.startsWith('+') ? compact.slice(1) : compact.startsWith('00') ? compact.slice(2) : compact;
  if (!/^[1-9][0-9]{7,14}$/.test(digits)) return null;
  if (digits === '94771234567') return null;
  return '+' + digits;
}

export function settingValue(key: string, value: unknown): string {
  const text = typeof value === 'string' ? value : '';
  if (imageSettings.some(name => name === key)) return imageSettingValue(key, text);
  if (key === 'whatsapp_number') {
    return normalizeWhatsAppNumber(text) ?? '';
  }
  if ((key.startsWith('social_') && key !== 'social_tiktok_enabled') || key.endsWith('og_image')) {
    return safeUrl(text, { relative: key.endsWith('og_image') }) ?? '';
  }
  if (key === 'footer_copyright') {
    // This protected consumer uses innerHTML. Preserve entities such as &copy; and escape literal tags.
    return text.replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  }
  return text;
}

export async function resolvedSettings(db: D1Database) {
  const [settings, profiles] = await Promise.all([
    rows(db, 'SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN (' +
      publicSettings.map(() => '?').join(', ') + ')', publicSettings),
    rows(db, 'SELECT platform, profile_url, enabled FROM social_profiles ORDER BY display_order, id').catch(() => []),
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
  data.footer_about_text_ja ||= translated(data.footer_about_text) || '';
  return data;
}

const heroFields = 'page eyebrow eyebrow_ja title title_ja title_highlight title_highlight_ja subtitle subtitle_ja cta_primary_text cta_primary_text_ja cta_primary_url cta_secondary_text cta_secondary_text_ja cta_secondary_url background_video background_image';
export function pageKey(raw: string) {
  const page = raw.trim().toLowerCase();
  return /^[a-z0-9_-]{1,40}$/.test(page) ? page : 'home';
}

export async function hero(db: D1Database, page: string) {
  const data = await query(db, `SELECT ${heroFields.replaceAll(' ', ', ')} FROM hero_sections
    WHERE page = ? AND active = 1 ORDER BY display_order, id LIMIT 1`, [page]).first<Row>();
  if (!data) return null;
  const content = Object.fromEntries(Object.entries(dto(data, heroFields)).map(([key, value]) => [key, value ?? '']));
  return { ...content, page, backgroundVideo: content.backgroundVideo || (page === 'home' ? 'new.mp4' : ''), defaulted: false };
}

export function defaultHero(page: string) {
  const fallback: Record<string, string[]> = {
    home: ['Your Trusted Software Solutions Partner', 'We Solve\nBusiness Problems', 'Through\nDigital Solutions', '',
      'Start Your Project', 'contact.html', 'View Our Work', 'solutions.html#work', 'new.mp4', ''],
    services: ['Software Services', 'Software Services\nBuilt for ', 'Real\nBusiness Growth',
      'From idea to launch, we design and build scalable digital systems for modern businesses.',
      'Start Your Project', 'contact.html', 'Book a Consultation', 'contact.html', '',
      'wp-content/uploads/2026/05/services/dev-workspace-hero.png'],
    about: ['About Us', 'Japanese Precision.', 'Sri Lankan Creativity.',
      'Tech Titans is a modern software solutions company connecting innovation between Japan and Sri Lanka. We build powerful digital systems that help businesses scale worldwide.',
      "Let's Build Together", 'contact.html', 'Our Journey', '#ab-who', '', ''],
    contact: ['Contact Us', "Let's Build Your ", 'Digital Solution',
      "Tell us about your project and we'll get back to you with a powerful plan.", '', '', '', '', '', ''],
  };
  const [eyebrow, title, titleHighlight, subtitle, ctaPrimaryText, ctaPrimaryUrl, ctaSecondaryText,
    ctaSecondaryUrl, backgroundVideo, backgroundImage] = fallback[page] ?? [
    'Tech Titans', 'Engineering\nExcellence', 'Worldwide', '', 'Get in Touch', 'contact.html',
    'Our Services', 'services.html', '', '',
  ];
  return { page, eyebrow, title, titleHighlight, subtitle, ctaPrimaryText, ctaPrimaryUrl,
    ctaSecondaryText, ctaSecondaryUrl, backgroundVideo, backgroundImage, defaulted: true };
}

export async function stories(db: D1Database) {
  const fields = 'id title title_ja subtitle subtitle_ja client_name industry industry_ja service_name service_name_ja website_url status_badge status_badge_ja testimonial_quote main_image_url logo_image_url button_text button_text_ja button_link display_order';
  return (await rows(db, `SELECT ${fields.replaceAll(' ', ', ')}, highlights_json, highlights_json_ja FROM home_success_stories
    WHERE active = 1 ORDER BY display_order, id`)).map(row => {
    const content = Object.fromEntries(Object.entries(dto(row, fields)).map(([key, value]) => [key, value ?? '']));
    function parseHighlights(value: unknown) {
      let highlights: { text: string; dotColor: string | null }[] = [];
      try {
        const parsed: unknown = JSON.parse(String(value ?? '[]'));
        if (Array.isArray(parsed)) {
          highlights = parsed.flatMap(item => {
            if (typeof item === 'string') return [{ text: item, dotColor: null }];
            if (!item || typeof item.text !== 'string') return [];
            return [{ text: item.text,
              dotColor: typeof item.dotColor === 'string' && /^#[\da-f]{3,8}$/i.test(item.dotColor) ? item.dotColor : null }];
          });
        }
      } catch { /* Historical malformed JSON falls back to an empty list. */ }
      return highlights;
    }
    const highlights = parseHighlights(row.highlights_json);
    const highlightsJa = parseHighlights(row.highlights_json_ja);
    return { ...editorialCopy(content,['subtitle','industry','serviceName','statusBadge','buttonText']), highlights,
      highlightsJa: highlightsJa.length ? highlightsJa : highlights.map(v => ({ ...v, text: translated(v.text) || v.text })) };
  });
}

export async function budgets(db: D1Database) {
  const [found, configured] = await Promise.all([
    rows(db, 'SELECT * FROM budget_ranges WHERE active = 1 ORDER BY display_order, id'),
    query(db, "SELECT setting_value FROM site_settings WHERE setting_key = 'jpy_lkr_rate'").first<string>('setting_value'),
  ]);
  const n = Number(configured);
  const rate = Number.isFinite(n) && n > 0 ? n : 2.1;
  const formatted = new Intl.NumberFormat('en-US');
  return found.map(row => {
    const min = Number(row.min_price ?? 0);
    const max = row.max_price == null ? null : Number(row.max_price);
    const yen = (v: number) => row.currency === 'LKR' ? Math.round(v / rate) : v;
    const jpy = (v: number) => '¥' + formatted.format(Math.max(0, yen(v)));
    const lkr = (v: number) => 'LKR ' + formatted.format(Math.max(0, Math.round(yen(v) * rate)));
    let displayText = String(row.label ?? '').trim();
    if (row.range_type !== 'NOT_SURE' && row.range_type !== 'CUSTOM_REQUEST') {
      if (!min && max !== null) displayText = `Under ${jpy(max)} (${lkr(max)})`;
      else if (min && max !== null) displayText = `${jpy(min)} – ${jpy(max)} (${lkr(min)} – ${lkr(max)})`;
      else if (min) displayText = `${jpy(min)}+ (${lkr(min)}+)`;
    }
    return { id: row.id, rangeType: row.range_type, displayText,
      displayTextJa: String(row.label_ja || displayText.replace(/^Under (¥[\d,]+)/, '$1未満')
        .replace(/^Not sure yet$/i, '未定').replace(/^Request custom price$/i, '個別見積もりを希望')) };
  });
}

export async function companyStatistics(db: D1Database) {
  const data = await query(db, `SELECT
    (SELECT COUNT(*) FROM projects WHERE active = 1 AND publication_status = 'PUBLISHED'
      AND project_type = 'CLIENT' AND development_status IN ('COMPLETED', 'LIVE')) AS completed_projects,
    (SELECT COUNT(*) FROM clients WHERE verified = 1 AND active = 1) AS total_clients,
    (SELECT COUNT(*) FROM projects WHERE active = 1 AND publication_status = 'PUBLISHED' AND project_type = 'INTERNAL_PRODUCT') AS internal_products,
    (SELECT COUNT(*) FROM team_members WHERE active = 1 AND public_visible = 1) AS team_members,
    (SELECT COUNT(DISTINCT TRIM(country) COLLATE NOCASE) FROM clients WHERE verified = 1 AND active = 1 AND LENGTH(TRIM(country)) > 0) AS countries_served,
    (SELECT setting_value FROM site_settings WHERE setting_key = 'business_start_date') AS start_date`).first<Row>();
  const definitions = {
    completed_projects: 'Completed client projects (published, development status Completed or Live)',
    total_clients: 'Distinct verified active clients',
    internal_products: 'Published internal products',
    team_members: 'Active publicly visible team members',
    countries_served: 'Distinct verified client countries (not planned markets)',
  };
  const metrics = Object.fromEntries(Object.entries(definitions).map(([key, definition]) => {
    const value = Number(data?.[key] ?? 0);
    return [key, { value, visible: value > 0, definition }];
  }));
  const start = String(data?.start_date ?? '').trim();
  const today = new Date().toISOString().slice(0, 10);
  const parsed = new Date(start + 'T00:00:00Z');
  const years = /^\d{4}-\d{2}-\d{2}$/.test(start) && Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().startsWith(start) ?
    Number(today.slice(0, 4)) - Number(start.slice(0, 4)) - Number(today.slice(5) < start.slice(5)) : 0;
  return { ...metrics, years_of_service: years > 0 ?
    { value: years, visible: true, definition: 'Whole years since configured business_start_date' } :
    { value: null, visible: false,
      definition: 'Hidden until business_start_date is configured in site settings' } };
}
