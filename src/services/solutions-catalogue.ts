import { query, type Row } from '../db/repository';
import { safeUrl } from '../security';

const list = (value: unknown) => Array.isArray(value) ?
  value.filter((item): item is string => typeof item === 'string').slice(0, 30) : [];
const text = (value: unknown) => typeof value === 'string' ? value : '';
const lines = (value: unknown) => text(value).split(/\r?\n/).map(line => line.trim()).filter(Boolean).slice(0, 30);
// Prefer one language-specific source over merging imported and live fields.
function preferred(...sources: string[][]) {
  const seen = new Set<string>();
  return (sources.find(values => values.some(v => v.trim())) ?? [])
    .map(v => v.trim().replace(/^[-*•]\s*/, '')).filter(value => {
      const key = value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ');
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

const keyPattern = /^[a-z0-9][a-z0-9-]{0,79}$/;
const iconPattern = /^[a-z\d-]{1,35}$/;
const accents = ['cyan', 'blue', 'teal', 'purple', 'orange', 'emerald', 'amber', 'pink', 'violet', 'green', 'rose', 'red'];

function stableKey(row: Row, prefix: string) {
  const candidate = text(row.solution_key);
  // Prefix numeric database IDs for newly created records. Use imported keys for approved deep links.
  return keyPattern.test(candidate) ? candidate : prefix + row.id;
}

function presentation(row: Row): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(text(row.presentation_json) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {};
  } catch { return {}; }
}

function language(source: unknown) {
  return source && typeof source === 'object' && !Array.isArray(source) ? source as Record<string, unknown> : {};
}

export async function solutionsCatalogue(db: D1Database) {
  const predicate = "active = 1 AND publication_status = 'PUBLISHED'";
  const [serviceResult, projectResult, faqResult, relationResult] = await db.batch<Row>([
    query(db, `SELECT id, solution_key, title, title_ja, description, description_ja, card_summary, card_summary_ja,
      image_url, icon_svg, accent_color, category_code, customer_problems, target_customers, business_benefits, features, presentation_json
      FROM services WHERE ${predicate} AND solutions_visible = 1 ORDER BY display_order, id`),
    query(db, `SELECT id, solution_key, title, title_ja, description, description_ja, card_summary, card_summary_ja,
      image_url, project_type, live_url, demo_url, technologies, category, presentation_json
      FROM projects WHERE ${predicate} AND solutions_visible = 1 ORDER BY display_order, id`),
    query(db, `SELECT id, solution_key, question, answer, question_ja, answer_ja FROM faq_items
      WHERE ${predicate} AND page = 'solutions' ORDER BY display_order, id`),
    query(db, `SELECT sp.service_id, sp.project_id FROM service_project sp
      JOIN services s ON s.id = sp.service_id JOIN projects p ON p.id = sp.project_id
      WHERE s.solutions_visible = 1 AND p.solutions_visible = 1 AND s.active = 1 AND p.active = 1
        AND s.publication_status = 'PUBLISHED' AND p.publication_status = 'PUBLISHED'
      ORDER BY sp.display_order, p.display_order, p.id`),
  ]);
  const projectKeys = new Map<number, string>();
  const projects = (projectResult?.results ?? []).map(row => {
    const id = stableKey(row, 'project-');
    projectKeys.set(Number(row.id), id);
    const profile = presentation(row);
    const internal = row.project_type === 'INTERNAL_PRODUCT';
    const english = language(profile.en);
    const japanese = language(profile.ja);
    const englishCopy = {
      name: text(row.title),
      badge: internal ? 'Internal Product' : 'Client Project',
      shortDescription: text(row.card_summary) || text(row.description),
      details: text(row.description),
      tags: text(row.technologies) ? text(row.technologies).split(/[,\n]/).map(value => value.trim()).filter(Boolean).slice(0, 30) : list(english.tags),
      imageAlt: text(english.imageAlt) || text(row.title),
    };
    return {
      id, classification: internal ? 'internal' : 'client',
      image: safeUrl(row.image_url, { relative: true }),
      isPreviewIllustration: profile.isPreviewIllustration === true && internal,
      externalUrl: safeUrl(row.live_url) ?? safeUrl(row.demo_url),
      category: text(row.category),
      en: englishCopy,
      ja: {
        name: text(row.title_ja) || englishCopy.name,
        badge: internal ? '自社開発プロダクト' : 'クライアント案件',
        shortDescription: text(row.card_summary_ja) || text(row.description_ja) || englishCopy.shortDescription,
        details: text(row.description_ja) || englishCopy.details,
        tags: preferred(list(japanese.tags), englishCopy.tags),
        imageAlt: text(japanese.imageAlt) || text(row.title_ja) || englishCopy.imageAlt,
      },
    };
  });
  const related = new Map<number, string[]>();
  for (const row of relationResult?.results ?? []) {
    const project = projectKeys.get(Number(row.project_id));
    if (!project) continue;
    const service = Number(row.service_id);
    const keys = related.get(service) ?? [];
    keys.push(project);
    related.set(service, keys);
  }
  const services = (serviceResult?.results ?? []).map(row => {
    const profile = presentation(row);
    const english = language(profile.en);
    const japanese = language(profile.ja);
    const category = text(row.category_code);
    const chosenIcon = text(row.icon_svg) || text(profile.icon);
    const chosenAccent = text(row.accent_color) || text(profile.accent);
    const englishCopy = {
      title: text(row.title),
      shortDescription: text(row.card_summary) || text(row.description),
      overview: text(row.description),
      needs: preferred(lines(row.target_customers || row.customer_problems), list(english.needs)),
      benefits: preferred(lines(row.business_benefits), list(english.benefits)),
      capabilities: preferred(lines(row.features), list(english.capabilities)),
      imageAlt: text(english.imageAlt) || text(row.title),
    };
    return {
      id: stableKey(row, 'service-'),
      legacyCategories: category ? [category] : list(profile.legacyCategories),
      icon: iconPattern.test(chosenIcon) ? chosenIcon : 'code',
      accent: accents.includes(chosenAccent) ? chosenAccent : 'cyan',
      image: safeUrl(row.image_url, { relative: true }),
      relatedProjects: related.get(Number(row.id)) ?? [],
      en: englishCopy,
      ja: {
        title: text(row.title_ja) || englishCopy.title,
        shortDescription: text(row.card_summary_ja) || text(row.description_ja) || englishCopy.shortDescription,
        overview: text(row.description_ja) || englishCopy.overview,
        needs: preferred(list(japanese.needs), englishCopy.needs),
        benefits: preferred(list(japanese.benefits), englishCopy.benefits),
        capabilities: preferred(list(japanese.capabilities), englishCopy.capabilities),
        imageAlt: text(japanese.imageAlt) || text(row.title_ja) || englishCopy.imageAlt,
      },
    };
  });
  const faqs = (faqResult?.results ?? []).map(row => ({
    id: stableKey(row, 'faq-'),
    en: { question: text(row.question), answer: text(row.answer) },
    ja: { question: text(row.question_ja) || text(row.question), answer: text(row.answer_ja) || text(row.answer) },
  }));
  return { services, projects, faqs };
}
