import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = new Set(process.argv.slice(2));
const resetDb = args.has('--reset-db');
const withBrowsers = args.has('--with-browsers');

const root = process.cwd();
const wrangler = fileURLToPath(import.meta.resolve('wrangler/package.json')).replace(/package\.json$/, 'bin/wrangler.js');
const env = {
  ...process.env,
  CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false',
  WRANGLER_SEND_METRICS: 'false',
};

function runNode(scriptArgs, label) {
  const res = spawnSync(process.execPath, scriptArgs, { cwd: root, env, stdio: 'inherit' });
  if (res.status !== 0) {
    throw new Error(`${label} failed with exit code ${res.status ?? 1}`);
  }
}

function checkPrerequisites() {
  const majorNode = Number(process.versions.node.split('.')[0]);
  if (Number.isNaN(majorNode) || majorNode < 24) {
    throw new Error(`Node.js >= 24 is required (detected ${process.versions.node}).`);
  }
  const gitCheck = process.platform === 'win32'
    ? spawnSync('git --version', { stdio: 'pipe', shell: true })
    : spawnSync('git', ['--version'], { stdio: 'pipe' });
  if (gitCheck.status !== 0) {
    throw new Error('Git is required on PATH.');
  }
  if (!existsSync(wrangler)) {
    throw new Error('Project-local Wrangler binary not found. Run "pnpm install --frozen-lockfile" first.');
  }
  console.log(`[setup:dev] Prerequisites OK (Node ${process.versions.node})`);
}

async function ensureDevVars() {
  const devVarsPath = path.join(root, '.dev.vars');
  if (existsSync(devVarsPath)) {
    console.log('[setup:dev] Keeping existing .dev.vars (never overwritten automatically).');
    return;
  }
  const examplePath = path.join(root, '.dev.vars.example');
  const template = existsSync(examplePath)
    ? await readFile(examplePath, 'utf8')
    : 'APP_ENV=local\nLOCAL_ADMIN_TOKEN=\n';
  const token = randomBytes(32).toString('hex');
  const content = template.replace(
    /^LOCAL_ADMIN_TOKEN=.*$/m,
    `LOCAL_ADMIN_TOKEN=${token}`,
  );
  await writeFile(devVarsPath, content, { encoding: 'utf8', mode: 0o600 });
  console.log('[setup:dev] Created .dev.vars with a fresh local-only ADMIN token.');
}

async function setupLocalDatabase() {
  const localD1State = path.join(root, '.wrangler', 'state', 'v3', 'd1');
  if (resetDb && existsSync(localD1State)) {
    await rm(localD1State, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    console.log('[setup:dev] Cleared disposable local D1 state (.wrangler/state/v3/d1).');
  }

  console.log('[setup:dev] Applying D1 migrations to local database...');
  runNode([wrangler, 'd1', 'migrations', 'apply', 'DB', '--local'], 'Local D1 migrations');

  console.log('[setup:dev] Ensuring synthetic local development seed data...');
  runNode([path.join(root, 'scripts', 'seed-dev.mjs')], 'Synthetic local seed');

  // Verify synthetic seed data is present.
  const check = spawnSync(
    process.execPath,
    [
      wrangler, 'd1', 'execute', 'DB', '--local', '--json',
      '--command', 'SELECT (SELECT COUNT(*) FROM services) AS services, (SELECT COUNT(*) FROM projects) AS projects;',
    ],
    { cwd: root, env, encoding: 'utf8' },
  );
  if (check.status !== 0) {
    throw new Error(check.stderr || check.stdout || 'Failed to verify local D1 seed counts.');
  }
  const parsed = JSON.parse(check.stdout);
  const counts = parsed[0]?.results?.[0] ?? { services: 0, projects: 0 };
  console.log(`[setup:dev] Local D1 ready (services=${counts.services}, projects=${counts.projects}).`);
}

function setupLocalMedia() {
  console.log('[setup:dev] Seeding local R2 media objects...');
  runNode([path.join(root, 'scripts', 'seed-media.mjs'), root], 'Local media seed');
}

function setupPlaywrightIfRequested() {
  if (!withBrowsers) {
    console.log('[setup:dev] Skipping Playwright browser install (pass --with-browsers if needed).');
    return;
  }
  console.log('[setup:dev] Installing Playwright Chromium...');
  const pwCli = fileURLToPath(import.meta.resolve('@playwright/test/cli'));
  runNode([pwCli, 'install', 'chromium'], 'Playwright Chromium install');
}

async function main() {
  checkPrerequisites();
  await ensureDevVars();
  await setupLocalDatabase();
  setupLocalMedia();
  setupPlaywrightIfRequested();
  console.log('\n[setup:dev] Local development environment is ready!');
  console.log('Next steps:');
  console.log('  pnpm run dev          # Start local Worker at http://127.0.0.1:8787');
  console.log('  pnpm test             # Run Vitest Worker runtime tests');
  console.log('  pnpm run check        # Run all local quality gates');
}

main().catch((err) => {
  console.error(`\n[setup:dev] ERROR: ${err.message}`);
  process.exit(1);
});
