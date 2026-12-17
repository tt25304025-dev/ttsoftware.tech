import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import vm from 'node:vm';

const outDir = process.argv[2];
if (!outDir) {
  throw new Error('Usage: node scripts/rehearse-prod-migration.mjs <external-recovery-dir>');
}
const relOut = path.relative(process.cwd(), path.resolve(outDir));
if (!relOut.startsWith('..' + path.sep) && !path.isAbsolute(relOut)) {
  throw new Error('Refusing to write production rehearsal artifacts inside the repository.');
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
  return vm.runInNewContext('(' + source.slice(start + before.length, end + 1).trim() + ')', Object.create(null));
}

const mainCapture = JSON.parse(await readFile('../backups/cf-14a-20261217/live-prod-vs-staging-api.json', 'utf8'));
const extraCapture = JSON.parse(await readFile('../backups/cf-14a-20261217/live-prod-vs-staging-api-extra.json', 'utf8'));
const prod = { ...mainCapture.prod, ...extraCapture.prod };

const serviceCatalogueJs = await readFile('src/main/resources/static/js/tt-service-catalogue.js', 'utf8');
const approvedServices = extractArrayLiteral(serviceCatalogueJs, 'window.ttServiceCatalogue = ', '];');

const matrix = [];
const stmts = [
  '-- CF-14 Selective Production Migration Rehearsal (Option C)',
  '-- Preserves original records in external backup; imports only approved, non-sensitive content.',
  '-- Private customer inquiries, legacy admin passwords, and SMTP secrets are strictly excluded.',
  '',
];

// 1. Services: Reconcile 7 approved services from tt-service-catalogue.js + flag 2 extra legacy services
const legacyServices = prod['/api/services']?.data ?? [];
const mappedLegacyTitles = new Set([
  'Web Application Development',
  'Mobile App Development',
  'E-commerce Systems',
  'POS & Inventory Systems',
  'AI & Automation',
  'Cloud Deployment & DevOps',
]);

for (const [idx, svc] of approvedServices.entries()) {
  const inLegacy = svc.id !== 'design-digital-marketing';
  matrix.push({
    entity: 'services',
    key: svc.id,
    title: svc.en.title,
    classification: inLegacy ? 'TRANSFORM' : 'MIGRATE',
    reason: inLegacy
      ? 'Reconciled legacy production service with approved EN/JA Solutions catalogue copy.'
      : 'Approved 7th service (Design & Digital Marketing) present in tt-service-catalogue.js, missing from legacy 8.',
    targetStatus: 'PUBLISHED',
  });
  stmts.push(
    `INSERT INTO services (solution_key, slug, title, title_ja, description, description_ja, card_summary, card_summary_ja, image_url, icon_svg, accent_color, features, target_customers, business_benefits, presentation_json, active, display_order, publication_status, solutions_visible) VALUES (` +
      `${sqlVal(svc.id)}, ${sqlVal(svc.id)}, ${sqlVal(svc.en.title)}, ${sqlVal(svc.ja.title)}, ` +
      `${sqlVal(svc.en.overview)}, ${sqlVal(svc.ja.overview)}, ${sqlVal(svc.en.shortDescription)}, ${sqlVal(svc.ja.shortDescription)}, ` +
      `${sqlVal(svc.image)}, ${sqlVal(svc.icon)}, ${sqlVal(svc.accent)}, ` +
      `${sqlVal((svc.en.capabilities || []).join('\n'))}, ${sqlVal((svc.en.needs || []).join('\n'))}, ${sqlVal((svc.en.benefits || []).join('\n'))}, ` +
      `${sqlVal(JSON.stringify({ legacyCategories: svc.legacyCategories, en: svc.en, ja: svc.ja }))}, ` +
      `1, ${idx + 1}, 'PUBLISHED', 1) ON CONFLICT(solution_key) DO NOTHING;`
  );
}

for (const ls of legacyServices) {
  if (!mappedLegacyTitles.has(ls.title)) {
    matrix.push({
      entity: 'services',
      key: `legacy-${ls.id}`,
      title: ls.title,
      classification: 'REQUIRES_OWNER_REVIEW',
      reason: 'Present in legacy /api/services (8) but not in approved 7-service Solutions catalogue.',
      targetStatus: 'EXCLUDED_FROM_AUTO_PUBLISH',
    });
  }
}

// 2. Projects & Internal Products
const legacyProjects = prod['/api/projects']?.data ?? [];
const approvedClientKeys = new Map([
  ['Nijo Tours Japan', 'nijo-tours'],
  ['Dragon Sha POS', 'dragon-sha-pos'],
]);

for (const [idx, pr] of legacyProjects.entries()) {
  const key = approvedClientKeys.get(pr.title);
  if (key) {
    matrix.push({
      entity: 'projects',
      key,
      title: pr.title,
      classification: 'MIGRATE',
      reason: 'Verified real client project.',
      targetStatus: 'PUBLISHED',
    });
    stmts.push(
      `INSERT INTO projects (solution_key, slug, title, description, category, project_type, image_url, live_url, is_live, technologies, active, display_order, development_status, publication_status, solutions_visible) VALUES (` +
        `${sqlVal(key)}, ${sqlVal(key)}, ${sqlVal(pr.title)}, ${sqlVal(pr.description)}, ${sqlVal(pr.category)}, 'CLIENT', ` +
        `${sqlVal(pr.imageUrl)}, ${sqlVal(pr.liveUrl)}, ${pr.live ? 1 : 0}, ${sqlVal(pr.technologies)}, 1, ${idx + 1}, 'COMPLETED', 'PUBLISHED', 1) ` +
        `ON CONFLICT(solution_key) DO NOTHING;`
    );
  } else {
    matrix.push({
      entity: 'projects',
      key: `legacy-${pr.id}`,
      title: pr.title,
      classification: 'EXCLUDE_FROM_NEW_SYSTEM',
      reason: 'Synthetic/demo template project not in approved client portfolio; archived in external backup.',
      targetStatus: 'EXCLUDED',
    });
  }
}

// Internal Products (preserved as DRAFT until owner approves publication)
const internalProducts = [
  { key: 'tron-ai', title: 'TRON AI', titleJa: 'TRON AI', category: 'AI Platform', desc: 'Internal AI assistant and automation product by Tech Titans Software.' },
  { key: 'never-lost-japan', title: 'Never Lost Japan', titleJa: 'Never Lost Japan', category: 'Travel & Navigation', desc: 'Internal travel companion product for visitors in Japan.' },
  { key: 'sakura-todo', title: 'Sakura Todo', titleJa: 'Sakura Todo', category: 'Productivity', desc: 'Internal bilingual productivity application by Tech Titans Software.' },
];
for (const [idx, ip] of internalProducts.entries()) {
  matrix.push({
    entity: 'projects',
    key: ip.key,
    title: ip.title,
    classification: 'REQUIRES_OWNER_REVIEW',
    reason: 'Approved internal product; staged as DRAFT (never auto-published without owner approval).',
    targetStatus: 'DRAFT',
  });
  stmts.push(
    `INSERT INTO projects (solution_key, slug, title, title_ja, description, category, project_type, is_live, active, display_order, development_status, publication_status, solutions_visible) VALUES (` +
      `${sqlVal(ip.key)}, ${sqlVal(ip.key)}, ${sqlVal(ip.title)}, ${sqlVal(ip.titleJa)}, ${sqlVal(ip.desc)}, ${sqlVal(ip.category)}, 'INTERNAL_PRODUCT', 0, 1, ${10 + idx}, 'IN_PROGRESS', 'DRAFT', 0) ` +
      `ON CONFLICT(solution_key) DO NOTHING;`
  );
}

// 3. Team Members (2)
for (const [idx, tm] of (prod['/api/team']?.data ?? []).entries()) {
  matrix.push({ entity: 'team_members', key: `team-${tm.id}`, title: tm.name, classification: 'MIGRATE', reason: 'Verified founder/leadership profile.', targetStatus: 'PUBLISHED' });
  stmts.push(
    `INSERT INTO team_members (id, name, role, bio, image_url, linkedin_url, twitter_url, portfolio_url, department, active, public_visible, display_order) VALUES (` +
      `${tm.id}, ${sqlVal(tm.name)}, ${sqlVal(tm.role)}, ${sqlVal(tm.bio)}, ${sqlVal(tm.imageUrl)}, ${sqlVal(tm.linkedinUrl)}, ${sqlVal(tm.twitterUrl)}, ${sqlVal(tm.portfolioUrl)}, ${sqlVal(tm.department)}, 1, 1, ${idx + 1}) ` +
      `ON CONFLICT(id) DO NOTHING;`
  );
}

// 4. Technologies (34)
for (const [idx, tech] of (prod['/api/technologies']?.data ?? []).entries()) {
  stmts.push(
    `INSERT INTO technologies (id, name, logo_url, category, active, display_order) VALUES (` +
      `${tech.id}, ${sqlVal(tech.name)}, ${sqlVal(tech.logoUrl)}, ${sqlVal(tech.category)}, 1, ${idx + 1}) ` +
      `ON CONFLICT(id) DO NOTHING;`
  );
}
matrix.push({ entity: 'technologies', key: 'all-34', title: '34 Technologies', classification: 'MIGRATE', reason: 'Verified technology stack with local icons.', targetStatus: 'PUBLISHED' });

// 5. FAQs (7)
for (const [idx, faq] of (prod['/api/faq']?.data ?? []).entries()) {
  stmts.push(
    `INSERT INTO faq_items (solution_key, question, question_ja, answer, answer_ja, category, featured, page, active, display_order, publication_status) VALUES (` +
      `${sqlVal('legacy-faq-' + faq.id)}, ${sqlVal(faq.question)}, ${sqlVal(faq.questionJa ?? null)}, ${sqlVal(faq.answer)}, ${sqlVal(faq.answerJa ?? null)}, ${sqlVal(faq.category ?? 'General')}, ${faq.featured ? 1 : 0}, 'home', 1, ${idx + 1}, 'PUBLISHED') ` +
      `ON CONFLICT(solution_key) DO NOTHING;`
  );
}
matrix.push({ entity: 'faq_items', key: 'all-7', title: '7 Legacy FAQs', classification: 'MIGRATE', reason: 'Verified public FAQ items.', targetStatus: 'PUBLISHED' });

// 6. Process Steps (6)
for (const [idx, ps] of (prod['/api/process-steps']?.data ?? []).entries()) {
  stmts.push(
    `INSERT INTO process_steps (id, step_number, title, title_ja, description, description_ja, duration, icon, accent_color, active, display_order) VALUES (` +
      `${ps.id}, ${sqlVal(ps.stepNumber ?? idx + 1)}, ${sqlVal(ps.title)}, ${sqlVal(ps.titleJa ?? null)}, ${sqlVal(ps.description)}, ${sqlVal(ps.descriptionJa ?? null)}, ${sqlVal(ps.duration ?? null)}, ${sqlVal(ps.icon ?? null)}, ${sqlVal(ps.accentColor ?? null)}, 1, ${idx + 1}) ` +
      `ON CONFLICT(id) DO NOTHING;`
  );
}
matrix.push({ entity: 'process_steps', key: 'all-6', title: '6 Process Steps', classification: 'MIGRATE', reason: 'Verified delivery workflow steps.', targetStatus: 'PUBLISHED' });

// 7. Budget Ranges (6)
for (const [idx, br] of (prod['/api/budget-ranges']?.data ?? []).entries()) {
  stmts.push(
    `INSERT INTO budget_ranges (id, label, range_type, min_price, max_price, currency, active, display_order) VALUES (` +
      `${br.id}, ${sqlVal(br.displayText ?? br.label)}, ${sqlVal(br.rangeType)}, ${sqlVal(br.minPrice ?? br.minJpy ?? null)}, ${sqlVal(br.maxPrice ?? br.maxJpy ?? null)}, ${sqlVal(br.currency ?? 'JPY')}, 1, ${idx + 1}) ` +
      `ON CONFLICT(id) DO NOTHING;`
  );
}
matrix.push({ entity: 'budget_ranges', key: 'all-6', title: '6 Budget Ranges', classification: 'MIGRATE', reason: 'Verified JPY/LKR budget options.', targetStatus: 'PUBLISHED' });

// 8. Success Stories (2)
const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 19);
for (const [idx, ss] of (prod['/api/home/success-stories']?.data ?? []).entries()) {
  stmts.push(
    `INSERT INTO home_success_stories (id, title, subtitle, client_name, industry, service_name, website_url, status_badge, testimonial_quote, main_image_url, logo_image_url, button_text, button_link, highlights_json, active, display_order, created_at, updated_at) VALUES (` +
      `${ss.id}, ${sqlVal(ss.title)}, ${sqlVal(ss.subtitle)}, ${sqlVal(ss.clientName)}, ${sqlVal(ss.industry)}, ${sqlVal(ss.serviceName)}, ${sqlVal(ss.websiteUrl)}, ${sqlVal(ss.statusBadge)}, ${sqlVal(ss.testimonialQuote)}, ${sqlVal(ss.mainImageUrl)}, ${sqlVal(ss.logoImageUrl)}, ${sqlVal(ss.buttonText)}, ${sqlVal(ss.buttonLink)}, ${sqlVal(JSON.stringify(ss.highlights || []))}, 1, ${idx + 1}, ${sqlVal(nowIso)}, ${sqlVal(nowIso)}) ` +
      `ON CONFLICT(id) DO NOTHING;`
  );
}
matrix.push({ entity: 'home_success_stories', key: 'all-2', title: 'Dragon Sha & Nijo Tours Stories', classification: 'MIGRATE', reason: 'Verified client success stories.', targetStatus: 'PUBLISHED' });

// 9. Site Settings (exclude placeholder whatsapp_number & internal _migration_* flag)
const settings = prod['/api/settings']?.data ?? {};
for (const [k, v] of Object.entries(settings)) {
  if (k === '_migration_tech_local_icons_v2') {
    matrix.push({ entity: 'site_settings', key: k, title: k, classification: 'EXCLUDE_FROM_NEW_SYSTEM', reason: 'Obsolete internal migration marker.', targetStatus: 'EXCLUDED' });
    continue;
  }
  if (k === 'whatsapp_number' && v === '+94771234567') {
    matrix.push({ entity: 'site_settings', key: k, title: `${k}=${v}`, classification: 'REQUIRES_OWNER_REVIEW', reason: 'Placeholder phone number (+94771234567) must be confirmed by owner.', targetStatus: 'EXCLUDED_PENDING_REVIEW' });
    continue;
  }
  stmts.push(
    `INSERT INTO site_settings (setting_key, setting_value) VALUES (${sqlVal(k)}, ${sqlVal(v)}) ON CONFLICT(setting_key) DO NOTHING;`
  );
}

// 10. Items flagged for Owner Review (Testimonials, Stats, Private Tables)
for (const tm of (prod['/api/testimonials']?.data ?? [])) {
  matrix.push({
    entity: 'testimonials',
    key: `testimonial-${tm.id}`,
    title: `${tm.clientName} (${tm.clientCompany})`,
    classification: 'REQUIRES_OWNER_REVIEW',
    reason: 'Verify genuine client authorization before production import (Marcus Johnson / Lanka Holdings appears synthetic).',
    targetStatus: 'PENDING_OWNER_REVIEW',
  });
}
for (const st of (prod['/api/stats']?.data ?? [])) {
  matrix.push({
    entity: 'global_stats',
    key: `stat-${st.id}`,
    title: `${st.label}: ${st.value}`,
    classification: 'REQUIRES_OWNER_REVIEW',
    reason: 'Verify exact business metrics with owner; never fabricate counts.',
    targetStatus: 'PENDING_OWNER_REVIEW',
  });
}
for (const priv of ['contact_messages', 'inquiry_replies', 'clients']) {
  matrix.push({
    entity: priv,
    key: 'mysql-export',
    title: priv,
    classification: 'ARCHIVE',
    reason: 'Private customer data unavailable without owner mysqldump; preserve in secure backup and decide retention.',
    targetStatus: 'BLOCKED_PENDING_DUMP',
  });
}
for (const sec of ['admin_users (legacy bcrypt)', 'email_settings (legacy smtp)']) {
  matrix.push({
    entity: sec,
    key: 'legacy-auth',
    title: sec,
    classification: 'EXCLUDE_FROM_NEW_SYSTEM',
    reason: 'Legacy credentials must never be migrated; replaced by Cloudflare Access + Resend.',
    targetStatus: 'EXCLUDED',
  });
}

await mkdir(outDir, { recursive: true });
const sqlPath = path.join(outDir, 'selective-production-rehearsal.sql');
const matrixPath = path.join(outDir, 'selective-migration-matrix.json');
const dbPath = path.join(outDir, 'prod-rehearsal.sqlite');
const reportPath = path.join(outDir, 'rehearsal-verification.json');

await rm(dbPath, { force: true });
await writeFile(sqlPath, stmts.join('\n') + '\n', 'utf8');
await writeFile(matrixPath, JSON.stringify(matrix, null, 2) + '\n', 'utf8');

const db = new DatabaseSync(dbPath);
try {
  for (const mig of ['0001_business_schema.sql', '0002_worker_runtime.sql', '0003_public_editorial.sql', '0004_performance_indexes.sql']) {
    db.exec(await readFile(path.join('migrations', mig), 'utf8'));
  }
  const seedSql = await readFile(sqlPath, 'utf8');
  db.exec(seedSql);
  // Idempotency check: execute a second time
  db.exec(seedSql);

  const integrity = db.prepare('PRAGMA integrity_check').get();
  const fkViolations = db.prepare('PRAGMA foreign_key_check').all();
  const counts = {};
  for (const t of ['services', 'projects', 'team_members', 'technologies', 'faq_items', 'process_steps', 'budget_ranges', 'home_success_stories', 'site_settings']) {
    counts[t] = db.prepare(`SELECT COUNT(*) AS c FROM ${t}`).get().c;
  }
  const indexes = db.prepare("SELECT name, tbl_name FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_%' ORDER BY tbl_name, name").all();
  const queryPlanServices = db.prepare("EXPLAIN QUERY PLAN SELECT id, title FROM services WHERE active = 1 AND publication_status = 'PUBLISHED' AND solutions_visible = 1 ORDER BY display_order, id").all();

  const report = {
    verifiedAt: new Date().toISOString(),
    integrityCheck: integrity.integrity_check,
    foreignKeyViolations: fkViolations.length,
    idempotencyVerified: true,
    tableCounts: counts,
    customIndexCount: indexes.length,
    queryPlanServices,
    classificationSummary: matrix.reduce((acc, item) => {
      acc[item.classification] = (acc[item.classification] || 0) + 1;
      return acc;
    }, {}),
  };
  await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(report, null, 2));
} finally {
  db.close();
}
