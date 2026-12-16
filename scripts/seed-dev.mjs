import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Deterministic synthetic seed script for local development ONLY.
 * Never run against staging or production databases.
 */

const wrangler = fileURLToPath(import.meta.resolve('wrangler/package.json')).replace(/package\.json$/, 'bin/wrangler.js');
const env = {
  ...process.env,
  CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false',
  WRANGLER_SEND_METRICS: 'false',
};

const force = process.argv.includes('--force');

const countCheck = spawnSync(
  process.execPath,
  [wrangler, 'd1', 'execute', 'DB', '--local', '--json', '--command', 'SELECT COUNT(*) AS count FROM services;'],
  { env, encoding: 'utf8' },
);
if (countCheck.status !== 0) {
  throw new Error(countCheck.stderr || countCheck.stdout || 'Failed to query local D1 services table.');
}
const existingCount = Number(JSON.parse(countCheck.stdout)[0]?.results?.[0]?.count ?? 0);

if (existingCount > 0 && !force) {
  console.log(`[seed:dev] Local D1 already has ${existingCount} service(s); skipping synthetic seed (pass --force to re-seed).`);
  process.exit(0);
}

const sql = `
INSERT OR IGNORE INTO services (
  solution_key, slug, title, title_ja, description, description_ja,
  card_summary, card_summary_ja, accent_color, active, display_order,
  publication_status, solutions_visible
) VALUES
  (
    'dev-custom-platforms',
    'dev-custom-platforms',
    'Custom Web Platforms (Dev Seed)',
    'カスタムWebプラットフォーム（開発シード）',
    'Synthetic local development fixture for full-stack web platform engineering.',
    'ローカル開発用の合成サービスデータです。',
    'Edge-ready web applications and APIs.',
    'エッジ対応WebアプリとAPI。',
    'cyan', 1, 1, 'PUBLISHED', 1
  ),
  (
    'dev-ai-automation',
    'dev-ai-automation',
    'AI Workflow Automation (Dev Seed)',
    'AIワークフロー自動化（開発シード）',
    'Synthetic local development fixture for intelligent workflow automation.',
    'ローカル開発用のAI自動化サービスデータです。',
    'Reliable automation pipelines.',
    '信頼性の高い自動化パイプライン。',
    'purple', 1, 2, 'PUBLISHED', 1
  );

INSERT OR IGNORE INTO projects (
  solution_key, slug, title, title_ja, description, description_ja,
  card_summary, card_summary_ja, project_type, is_live, active, display_order,
  development_status, publication_status, solutions_visible
) VALUES
  (
    'dev-portal-case',
    'dev-portal-case',
    'Synthetic Client Portal (Dev Seed)',
    '合成クライアントポータル（開発シード）',
    'Synthetic local development project fixture for Solutions and Admin testing.',
    'ローカル開発用の合成プロジェクトデータです。',
    'Synthetic case study fixture.',
    '合成ケーススタディ。',
    'CLIENT', 1, 1, 1, 'COMPLETED', 'PUBLISHED', 1
  );
`;

const dir = await mkdtemp(path.join(tmpdir(), 'ttsoftware-seed-'));
try {
  const sqlFile = path.join(dir, 'seed-dev.sql');
  await writeFile(sqlFile, sql, 'utf8');
  const res = spawnSync(
    process.execPath,
    [wrangler, 'd1', 'execute', 'DB', '--local', '--file', sqlFile],
    { env, encoding: 'utf8', stdio: 'inherit' },
  );
  if (res.status !== 0) {
    throw new Error(`Synthetic seed failed with exit code ${res.status ?? 1}`);
  }
  console.log('[seed:dev] Synthetic local development data seeded.');
} finally {
  await rm(dir, { recursive: true, force: true });
}
