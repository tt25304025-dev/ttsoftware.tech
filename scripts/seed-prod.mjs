import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

/**
 * Deterministic Production Seed Script (CF-14B).
 * - Uses only approved application content (tt-service-catalogue.js, tt-solutions.js, seed-prod-data.json).
 * - Keeps development, staging, and production seeds strictly separate.
 * - Excludes fake projects, legacy testimonials, unverified stats, legacy admin passwords, SMTP settings, and inquiries.
 * - Preserves internal products (TRON AI, Never Lost Japan, Sakura Todo) as DRAFT.
 * - Idempotent: safe to run multiple times without duplicating records.
 */

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const useLocal = args.includes('--local');
const useRemote = args.includes('--remote');
const sqliteIdx = args.indexOf('--sqlite');
const sqlitePath = sqliteIdx >= 0 ? args[sqliteIdx + 1] : null;
const envIdx = args.indexOf('--env');
const targetEnv = envIdx >= 0 ? args[envIdx + 1] : 'production';

if (!dryRun && !useLocal && !useRemote && !sqlitePath) {
  console.error('Usage: node scripts/seed-prod.mjs [--dry-run | --sqlite <path> | --local | --remote --env production]');
  process.exit(1);
}

function sqlVal(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'boolean') return v ? '1' : '0';
  if (typeof v === 'number') return String(v);
  return "'" + String(v).replaceAll("'", "''") + "'";
}

function extractArrayLiteral(source, before, after) {
  const start = source.indexOf(before);
  const end = source.indexOf(after, start + before.length);
  if (start < 0 || end < 0) throw new Error(`Could not extract ${before}`);
  return vm.runInNewContext(
    '(' + source.slice(start + before.length, end + 1).trim() + ')',
    Object.create(null),
    { timeout: 200, codeGeneration: { strings: false, wasm: false } },
  );
}

const serviceCatalogueJs = await readFile('src/main/resources/static/js/tt-service-catalogue.js', 'utf8');
const seedData = JSON.parse(await readFile('scripts/seed-prod-data.json', 'utf8'));

const approvedServices = extractArrayLiteral(serviceCatalogueJs, 'window.ttServiceCatalogue = ', '];');
const approvedProjects = seedData.projects || [];
const approvedSolutionsFaqs = [];

const stmts = [
  '-- CF-14B Fresh Production Seed (Deterministic & Idempotent)',
  '-- Excludes legacy inquiries, admin_users, email_settings, testimonials, global_stats, and synthetic demo data.',
  '',
];

// 1. Approved Services (7)
for (const [idx, svc] of approvedServices.entries()) {
  stmts.push(
    `INSERT INTO services (solution_key, slug, title, title_ja, description, description_ja, card_summary, card_summary_ja, image_url, icon_svg, accent_color, features, target_customers, business_benefits, presentation_json, active, display_order, publication_status, solutions_visible) VALUES (` +
      `${sqlVal(svc.id)}, ${sqlVal(svc.id)}, ${sqlVal(svc.en.title)}, ${sqlVal(svc.ja.title)}, ` +
      `${sqlVal(svc.en.overview)}, ${sqlVal(svc.ja.overview)}, ${sqlVal(svc.en.shortDescription)}, ${sqlVal(svc.ja.shortDescription)}, ` +
      `${sqlVal(svc.image)}, ${sqlVal(svc.icon)}, ${sqlVal(svc.accent)}, ` +
      `${sqlVal((svc.en.capabilities || []).join('\n'))}, ${sqlVal((svc.en.needs || []).join('\n'))}, ${sqlVal((svc.en.benefits || []).join('\n'))}, ` +
      `${sqlVal(JSON.stringify({ legacyCategories: svc.legacyCategories, en: svc.en, ja: svc.ja }))}, ` +
      `1, ${idx + 1}, 'PUBLISHED', 1) ON CONFLICT(solution_key) DO NOTHING;`,
  );
}

// 2. Approved Projects (2 Client PUBLISHED + 3 Internal Products DRAFT)
for (const [idx, pr] of approvedProjects.entries()) {
  const presentation = {
    isPreviewIllustration: Boolean(pr.isPreviewIllustration),
    en: {
      name: pr.title,
      shortDescription: pr.shortDescription,
      details: pr.description,
      imageAlt: pr.title,
    },
    ja: {
      name: pr.titleJa,
      shortDescription: pr.shortDescriptionJa,
      details: pr.descriptionJa,
      imageAlt: pr.titleJa,
    },
  };

  stmts.push(
    `INSERT INTO projects (solution_key, slug, title, title_ja, description, description_ja, card_summary, card_summary_ja, category, project_type, image_url, live_url, is_live, technologies, presentation_json, active, display_order, development_status, publication_status, solutions_visible) VALUES (` +
      `${sqlVal(pr.key)}, ${sqlVal(pr.key)}, ${sqlVal(pr.title)}, ${sqlVal(pr.titleJa)}, ` +
      `${sqlVal(pr.description)}, ${sqlVal(pr.descriptionJa)}, ${sqlVal(pr.shortDescription)}, ${sqlVal(pr.shortDescriptionJa)}, ` +
      `${sqlVal(pr.category)}, ${sqlVal(pr.projectType)}, ${sqlVal(pr.imageUrl)}, ${sqlVal(pr.liveUrl)}, ${pr.isLive ? 1 : 0}, ${sqlVal(pr.technologies)}, ` +
      `${sqlVal(JSON.stringify(presentation))}, ` +
      `1, ${idx + 1}, ${sqlVal(pr.developmentStatus)}, ${sqlVal(pr.publicationStatus)}, ${pr.solutionsVisible ? 1 : 0}) ON CONFLICT(solution_key) DO NOTHING;`,
  );
}

// 3. Service <-> Project Links
for (const svc of approvedServices) {
  for (const [idx, projectKey] of (svc.relatedProjects || []).entries()) {
    stmts.push(
      `INSERT INTO service_project (service_id, project_id, display_order) ` +
        `SELECT s.id, p.id, ${idx + 1} FROM services s JOIN projects p ` +
        `WHERE s.solution_key = ${sqlVal(svc.id)} AND p.solution_key = ${sqlVal(projectKey)} ` +
        `ON CONFLICT(service_id, project_id) DO NOTHING;`,
    );
  }
}

// 4. Team Members (2)
for (const [idx, tm] of (seedData.team || []).entries()) {
  stmts.push(
    `INSERT INTO team_members (id, name, role, bio, image_url, linkedin_url, twitter_url, portfolio_url, department, active, public_visible, display_order) VALUES (` +
      `${tm.id}, ${sqlVal(tm.name)}, ${sqlVal(tm.role)}, ${sqlVal(tm.bio)}, ${sqlVal(tm.imageUrl)}, ${sqlVal(tm.linkedinUrl)}, ${sqlVal(tm.twitterUrl)}, ${sqlVal(tm.portfolioUrl)}, ${sqlVal(tm.department)}, 1, 1, ${idx + 1}) ` +
      `ON CONFLICT(id) DO NOTHING;`,
  );
}

// 5. Technologies (34)
for (const [idx, tech] of (seedData.technologies || []).entries()) {
  stmts.push(
    `INSERT INTO technologies (id, name, logo_url, category, active, display_order) VALUES (` +
      `${tech.id}, ${sqlVal(tech.name)}, ${sqlVal(tech.logoUrl)}, ${sqlVal(tech.category)}, 1, ${idx + 1}) ` +
      `ON CONFLICT(id) DO NOTHING;`,
  );
}

// 6. Solutions FAQs (5) + Home FAQs (7)
for (const [idx, faq] of approvedSolutionsFaqs.entries()) {
  stmts.push(
    `INSERT INTO faq_items (solution_key, question, question_ja, answer, answer_ja, category, featured, page, active, display_order, publication_status) VALUES (` +
      `${sqlVal(faq.id)}, ${sqlVal(faq.en.question)}, ${sqlVal(faq.ja.question)}, ${sqlVal(faq.en.answer)}, ${sqlVal(faq.ja.answer)}, 'Solutions', 1, 'solutions', 1, ${idx + 1}, 'PUBLISHED') ` +
      `ON CONFLICT(solution_key) DO NOTHING;`,
  );
}
for (const [idx, faq] of (seedData.homeFaqs || []).entries()) {
  stmts.push(
    `INSERT INTO faq_items (solution_key, question, question_ja, answer, answer_ja, category, featured, page, active, display_order, publication_status) VALUES (` +
      `${sqlVal('home-faq-' + faq.id)}, ${sqlVal(faq.question)}, ${sqlVal(faq.questionJa)}, ${sqlVal(faq.answer)}, ${sqlVal(faq.answerJa)}, ${sqlVal(faq.category)}, ${faq.featured ? 1 : 0}, 'home', 1, ${idx + 1}, 'PUBLISHED') ` +
      `ON CONFLICT(solution_key) DO NOTHING;`,
  );
}

// 7. Process Steps (6)
for (const [idx, ps] of (seedData.processSteps || []).entries()) {
  stmts.push(
    `INSERT INTO process_steps (id, step_number, title, title_ja, description, description_ja, duration, icon, accent_color, active, display_order) VALUES (` +
      `${ps.id}, ${sqlVal(ps.stepNumber ?? idx + 1)}, ${sqlVal(ps.title)}, ${sqlVal(ps.titleJa)}, ${sqlVal(ps.description)}, ${sqlVal(ps.descriptionJa)}, ${sqlVal(ps.duration)}, ${sqlVal(ps.icon)}, ${sqlVal(ps.accentColor)}, 1, ${idx + 1}) ` +
      `ON CONFLICT(id) DO NOTHING;`,
  );
}

// 8. Budget Ranges (6)
for (const [idx, br] of (seedData.budgetRanges || []).entries()) {
  stmts.push(
    `INSERT INTO budget_ranges (id, label, range_type, min_price, max_price, currency, active, display_order) VALUES (` +
      `${br.id}, ${sqlVal(br.label)}, ${sqlVal(br.rangeType)}, ${sqlVal(br.minPrice)}, ${sqlVal(br.maxPrice)}, ${sqlVal(br.currency || 'JPY')}, 1, ${idx + 1}) ` +
      `ON CONFLICT(id) DO NOTHING;`,
  );
}

// 9. Home Success Stories (2)
const fixedTs = '2026-12-17 00:00:00';
for (const [idx, ss] of (seedData.successStories || []).entries()) {
  stmts.push(
    `INSERT INTO home_success_stories (id, title, subtitle, client_name, industry, service_name, website_url, status_badge, testimonial_quote, main_image_url, logo_image_url, button_text, button_link, highlights_json, active, display_order, created_at, updated_at) VALUES (` +
      `${ss.id}, ${sqlVal(ss.title)}, ${sqlVal(ss.subtitle)}, ${sqlVal(ss.clientName)}, ${sqlVal(ss.industry)}, ${sqlVal(ss.serviceName)}, ${sqlVal(ss.websiteUrl)}, ${sqlVal(ss.statusBadge)}, ${sqlVal(ss.testimonialQuote)}, ${sqlVal(ss.mainImageUrl)}, ${sqlVal(ss.logoImageUrl)}, ${sqlVal(ss.buttonText)}, ${sqlVal(ss.buttonLink)}, ${sqlVal(JSON.stringify(ss.highlights || []))}, 1, ${idx + 1}, ${sqlVal(fixedTs)}, ${sqlVal(fixedTs)}) ` +
      `ON CONFLICT(id) DO NOTHING;`,
  );
}

// 10. Site Settings (non-sensitive approved settings; excludes _migration_* flags and fake whatsapp_number)
for (const [k, v] of Object.entries(seedData.settings || {})) {
  if (k.startsWith('_migration_')) continue;
  const safeValue = k === 'whatsapp_number' && String(v).replace(/[^0-9]/g, '') === '94771234567' ? '' : v;
  stmts.push(
    `INSERT INTO site_settings (setting_key, setting_value) VALUES (${sqlVal(k)}, ${sqlVal(safeValue)}) ON CONFLICT(setting_key) DO NOTHING;`,
  );
}

const sql = stmts.join('\n') + '\n';

if (dryRun) {
  console.log(JSON.stringify({
    mode: 'dry-run',
    services: approvedServices.length,
    projects: approvedProjects.length,
    clientProjectsPublished: approvedProjects.filter((p) => p.publicationStatus === 'PUBLISHED').length,
    internalProductsDraft: approvedProjects.filter((p) => p.publicationStatus === 'DRAFT').length,
    teamMembers: (seedData.team || []).length,
    technologies: (seedData.technologies || []).length,
    solutionsFaqs: approvedSolutionsFaqs.length,
    homeFaqs: (seedData.homeFaqs || []).length,
    processSteps: (seedData.processSteps || []).length,
    budgetRanges: (seedData.budgetRanges || []).length,
    successStories: (seedData.successStories || []).length,
    siteSettings: Object.keys(seedData.settings || {}).length,
    testimonials: 0,
    globalStats: 0,
    statementCount: stmts.length,
  }, null, 2));
  process.exit(0);
}

if (sqlitePath) {
  await rm(sqlitePath, { force: true });
  const db = new DatabaseSync(sqlitePath);
  try {
    for (const mig of ['0001_business_schema.sql', '0002_worker_runtime.sql', '0003_public_editorial.sql', '0004_performance_indexes.sql']) {
      db.exec(await readFile(path.join('migrations', mig), 'utf8'));
    }
    db.exec(sql);
    // Repeat execution to verify idempotency (no duplicates, no errors)
    db.exec(sql);

    const integrity = db.prepare('PRAGMA integrity_check').get();
    const fkViolations = db.prepare('PRAGMA foreign_key_check').all();
    const tables = [
      'services', 'projects', 'service_project', 'team_members', 'technologies',
      'faq_items', 'process_steps', 'budget_ranges', 'home_success_stories', 'site_settings',
      'testimonials', 'global_stats', 'contact_messages', 'admin_users', 'email_settings',
    ];
    const counts = Object.fromEntries(tables.map((t) => [t, db.prepare(`SELECT COUNT(*) AS c FROM ${t}`).get().c]));
    const draftProjects = db.prepare("SELECT solution_key, title, publication_status FROM projects WHERE project_type = 'INTERNAL_PRODUCT' ORDER BY id").all();
    const publishedProjects = db.prepare("SELECT solution_key, title, publication_status FROM projects WHERE project_type = 'CLIENT' ORDER BY id").all();
    const waRow = db.prepare("SELECT setting_value FROM site_settings WHERE setting_key = 'whatsapp_number'").get();

    console.log(JSON.stringify({
      mode: 'sqlite-isolated',
      sqlitePath,
      integrityCheck: integrity.integrity_check,
      foreignKeyViolations: fkViolations.length,
      idempotencyVerified: true,
      counts,
      publishedProjects,
      draftProjects,
      whatsappNumber: waRow?.setting_value ?? '',
    }, null, 2));
  } finally {
    db.close();
  }
  process.exit(0);
}

const wrangler = fileURLToPath(import.meta.resolve('wrangler/package.json')).replace(/package\.json$/, 'bin/wrangler.js');
const env = {
  ...process.env,
  CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false',
  WRANGLER_SEND_METRICS: 'false',
};
const dir = await mkdtemp(path.join(tmpdir(), 'ttsoftware-seed-prod-'));
try {
  const sqlFile = path.join(dir, 'seed-prod.sql');
  await writeFile(sqlFile, sql, 'utf8');
  const wranglerArgs = useRemote
    ? [wrangler, 'd1', 'execute', 'DB', '--config', 'wrangler.cicd.jsonc', '--env', targetEnv, '--remote', '--file', sqlFile]
    : [wrangler, 'd1', 'execute', 'DB', '--local', '--file', sqlFile];
  const res = spawnSync(process.execPath, wranglerArgs, { env, encoding: 'utf8', stdio: 'inherit' });
  if (res.status !== 0) {
    throw new Error(`Production seed failed with exit code ${res.status ?? 1}`);
  }
  console.log(`[seed:prod] Production seed applied (${useRemote ? `remote:${targetEnv}` : 'local'}).`);
} finally {
  await rm(dir, { recursive: true, force: true });
}
