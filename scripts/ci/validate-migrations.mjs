import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

/**
 * D1 Migration Safety & Idempotency Validator.
 * 1. Verifies sequential numeric prefixes (0001_, 0002_, ...).
 * 2. Scans for destructive SQL statements unless explicitly annotated.
 * 3. Applies migrations to a clean isolated local D1 state and verifies idempotency.
 */

const migrationsDir = path.resolve(process.argv[2] || 'migrations');
const wrangler = fileURLToPath(import.meta.resolve('wrangler/package.json')).replace(/package\.json$/, 'bin/wrangler.js');

const files = (await readdir(migrationsDir))
  .filter(f => f.endsWith('.sql'))
  .sort();

if (files.length === 0) {
  console.error(`No .sql migration files found in ${migrationsDir}`);
  process.exit(1);
}

const errors = [];
let expectedIndex = 1;
const destructivePatterns = [
  { name: 'DROP TABLE', regex: /\bDROP\s+TABLE\b/i },
  { name: 'DROP DATABASE', regex: /\bDROP\s+DATABASE\b/i },
  { name: 'TRUNCATE', regex: /\bTRUNCATE\b/i },
  { name: 'ALTER TABLE ... DROP COLUMN', regex: /\bALTER\s+TABLE\b[\s\S]*?\bDROP\s+COLUMN\b/i },
];

for (const file of files) {
  const match = /^(\d{4})_[a-z0-9_]+\.sql$/.exec(file);
  if (!match) {
    errors.push(`Invalid migration filename format "${file}". Expected NNNN_snake_case.sql`);
    continue;
  }
  const num = Number(match[1]);
  if (num !== expectedIndex) {
    errors.push(`Migration ordering gap/duplicate at "${file}". Expected prefix ${String(expectedIndex).padStart(4, '0')}`);
  }
  expectedIndex = num + 1;

  const sql = await readFile(path.join(migrationsDir, file), 'utf8');
  const allowDestructive = /--\s*@allow-destructive:\s*\S+/i.test(sql);
  if (!allowDestructive) {
    for (const { name, regex } of destructivePatterns) {
      if (regex.test(sql)) {
        errors.push(`Destructive SQL (${name}) found in "${file}" without "-- @allow-destructive: <reason>" annotation.`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error('Migration static validation failed:\n' + errors.map(e => `  - ${e}`).join('\n'));
  process.exit(1);
}

const stateDir = await mkdtemp(path.join(tmpdir(), 'ttsoftware-d1-validate-'));
const env = { ...process.env, CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false', WRANGLER_SEND_METRICS: 'false', CI: 'true' };

function runWrangler(args) {
  const res = spawnSync(process.execPath, [wrangler, ...args], { env, encoding: 'utf8' });
  if (res.status !== 0) {
    throw new Error(`Wrangler failed (${args.join(' ')}):\n${res.stderr || res.stdout}`);
  }
  return res.stdout;
}

try {
  console.log(`Applying ${files.length} migrations to isolated local D1 state...`);
  runWrangler(['d1', 'migrations', 'apply', 'DB', '--local', '--persist-to', stateDir]);

  console.log('Re-running migrations apply to verify idempotency...');
  runWrangler(['d1', 'migrations', 'apply', 'DB', '--local', '--persist-to', stateDir]);

  console.log('Verifying applied migrations and core tables...');
  const check = runWrangler([
    'd1', 'execute', 'DB', '--local', '--persist-to', stateDir, '--json',
    '--command', "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
  ]);
  const parsed = JSON.parse(check);
  const tables = (parsed[0]?.results ?? []).map(r => r.name);
  for (const required of ['services', 'projects', 'contact_messages', 'admin_users', 'd1_migrations']) {
    if (!tables.includes(required)) {
      throw new Error(`Required table "${required}" missing after migrations.`);
    }
  }
  console.log(`D1 migration validation PASS (${files.length} migrations, ${tables.length} tables verified).`);
} finally {
  await rm(stateDir, { recursive: true, force: true, maxRetries: 6, retryDelay: 200 });
}
