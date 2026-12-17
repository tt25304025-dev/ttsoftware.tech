import { stat, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import vm from 'node:vm';

const [snapshot, database, evidence] = process.argv.slice(2);
if (!snapshot || !database || !evidence) {
  throw new Error('Usage: node scripts/reconcile-solutions.mjs <original project snapshot> <local CF-01 SQLite> <external evidence directory>');
}
const relative = path.relative(process.cwd(), path.resolve(evidence));
if (!relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)) throw new Error('Use external evidence storage.');

const assets = path.join(snapshot, 'src/main/resources/static');
const serviceCode = await readFile(path.join(assets, 'js/tt-service-catalogue.js'), 'utf8');
const solutionsCode = await readFile(path.join(assets, 'js/tt-solutions.js'), 'utf8');
const literal = (source, before, after) => {
  const start = source.indexOf(before);
  const end = source.indexOf(after, start + before.length);
  if (start < 0 || end < 0) throw new Error('Expected approved catalogue structure not found.');
  const value = vm.runInNewContext('(' + source.slice(start + before.length, end + 1).trim() + ')',
    Object.create(null), { timeout: 100, codeGeneration: { strings: false, wasm: false } });
  if (!Array.isArray(value)) throw new Error('Expected an approved content array.');
  return value;
};
const services = literal(serviceCode, 'window.ttServiceCatalogue = ', '];');
const projects = literal(solutionsCode, 'var PROJECTS = ', '];');
const faqs = literal(solutionsCode, 'var FAQS = ', '];');
if (services.length !== 7 || projects.length !== 5 || faqs.length !== 5) throw new Error('Approved catalogue count differs.');
for (const image of [...services, ...projects].map(row => row.image)) {
  if (typeof image !== 'string' || image.includes('..') || !/^[\w/.-]+$/.test(image) || !(await stat(path.join(assets, image))).isFile()) {
    throw new Error('Approved artwork is missing or has an unexpected path.');
  }
}

const serviceTargets = {
  'web-development': 'Web Application Development',
  'ecommerce-development': 'E-commerce Systems',
  'business-software-development': 'POS & Inventory Systems',
  'ai-automation': 'AI & Automation',
  'cloud-technical-support': 'Cloud Deployment & DevOps',
};
const projectTargets = {
  'nijo-tours': 'Nijo Tours Japan',
  'dragon-sha-pos': 'Dragon Sha POS',
  'tron-ai': 'TRON AI',
  'never-lost-japan': 'Never Lost Japan',
  'sakura-todo': 'Sakura Todo',
};
const nonCatalogue = { services: ['SaaS Dashboard Platforms'],
  projects: ['Smart School LMS', 'AutoHub POS', 'HealthCare Plus', 'AI Chat Assist', 'Nijo Tours'] };
const stage = new DatabaseSync(database, { readOnly: true });
function target(table, title) {
  const matches = stage.prepare('SELECT id, title, publication_status, active FROM ' + table + ' WHERE title = ?').all(title);
  if (matches.length !== 1 || matches[0].active !== 1) throw new Error('Resolve candidate before import: ' + title);
  return matches[0];
}
function sql(value) {
  return value === null ? 'NULL' : typeof value === 'number' ? String(value) : "'" + String(value).replaceAll("'", "''") + "'";
}
function set(table, fields, id) {
  const names = Object.keys(fields);
  const values = Object.values(fields).map(sql);
  if (id) return 'UPDATE ' + table + ' SET ' + names.map((name, index) => name + ' = ' + values[index]).join(', ') +
    ' WHERE id = ' + id + ' AND solution_key IS NULL;';
  return 'INSERT INTO ' + table + ' (' + names.join(', ') + ') VALUES (' + values.join(', ') + ') ON CONFLICT(solution_key) DO NOTHING;';
}
const statements = ['-- Approved public copy from the CF-01B snapshot. Existing publication states are preserved.'];
const report = { services: [], projects: [], faqs: faqs.length, excludedFromSolutions: nonCatalogue };
for (const [table, names] of Object.entries(nonCatalogue)) {
  for (const title of names) {
    const row = target(table, title);
    statements.push('UPDATE ' + table + ' SET solutions_visible = 0 WHERE id = ' + row.id + ' AND solution_key IS NULL;');
  }
}
for (const [index, row] of services.entries()) {
  const existing = serviceTargets[row.id] ? target('services', serviceTargets[row.id]) : null;
  if (existing?.publication_status && existing.publication_status !== 'PUBLISHED') throw new Error('Service is no longer approved: ' + existing.title);
  const fields = {
    solution_key: row.id, title: row.en.title, title_ja: row.ja.title,
    description: row.en.overview, description_ja: row.ja.overview,
    card_summary: row.en.shortDescription, card_summary_ja: row.ja.shortDescription,
    image_url: row.image, display_order: index + 1, icon_svg: row.icon, accent_color: row.accent,
    features: null, customer_problems: null, target_customers: null, business_benefits: null,
    presentation_json: JSON.stringify({ legacyCategories: row.legacyCategories, en: row.en, ja: row.ja }),
  };
  statements.push(set('services', existing ? fields : { ...fields, active: 1, publication_status: 'PUBLISHED' }, existing?.id));
  report.services.push({ key: row.id, source: existing, result: 'PUBLISHED' });
}
for (const [index, row] of projects.entries()) {
  const existing = target('projects', projectTargets[row.id]);
  const expected = row.classification === 'client' ? 'PUBLISHED' : 'DRAFT';
  if (existing.publication_status !== expected) throw new Error('Project status needs separate reconciliation: ' + existing.title);
  statements.push(set('projects', {
    solution_key: row.id, title: row.en.name, title_ja: row.ja.name,
    description: row.en.details, description_ja: row.ja.details,
    card_summary: row.en.shortDescription, card_summary_ja: row.ja.shortDescription,
    image_url: row.image, live_url: row.externalUrl || null, technologies: null, display_order: index + 1,
    presentation_json: JSON.stringify({ isPreviewIllustration: row.isPreviewIllustration, en: row.en, ja: row.ja }),
  }, existing.id));
  report.projects.push({ key: row.id, source: existing, result: expected });
}
for (const [index, row] of faqs.entries()) {
  statements.push(set('faq_items', { solution_key: row.id, page: 'solutions', question: row.en.question,
    question_ja: row.ja.question, answer: row.en.answer, answer_ja: row.ja.answer,
    active: 1, publication_status: 'PUBLISHED', display_order: index + 1 }));
}
for (const row of services) {
  for (const [index, project] of row.relatedProjects.entries()) {
    statements.push(`INSERT INTO service_project (service_id, project_id, display_order)
      SELECT s.id, p.id, ${index + 1} FROM services s JOIN projects p
      WHERE s.solution_key = ${sql(row.id)} AND p.solution_key = ${sql(project)}
      ON CONFLICT(service_id, project_id) DO NOTHING;`);
  }
}
stage.close();
await writeFile(path.join(evidence, 'approved-catalogue.json'), JSON.stringify({ services, projects, faqs }, null, 2) + '\n');
await writeFile(path.join(evidence, 'catalogue-reconciliation.json'), JSON.stringify(report, null, 2) + '\n');
await writeFile(path.join(evidence, 'approved-solutions-local.sql'), statements.join('\n') + '\n');
console.log('Reconciled 7 services, 5 projects and 5 Solutions FAQs. Existing drafts remain drafts.');
