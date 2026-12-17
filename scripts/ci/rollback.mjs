import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/**
 * Cloudflare Worker Rollback Helper.
 * Supports --dry-run for local verification without touching live Cloudflare resources.
 */

const args = new Map();
for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (arg.startsWith('--')) {
    const [key, val] = arg.slice(2).split('=');
    args.set(key, val ?? (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[++i] : 'true'));
  }
}

const envName = args.get('env');
const versionId = args.get('version-id');
const reason = args.get('reason') || 'Emergency rollback';
const dryRun = args.get('dry-run') === 'true';
const configPath = args.get('config') || 'wrangler.cicd.jsonc';

if (!['staging', 'production'].includes(envName)) {
  console.error('Error: --env must be "staging" or "production".');
  process.exit(1);
}

if (!versionId || !/^[a-f0-9-]{8,}$/i.test(versionId)) {
  console.error('Error: --version-id must be a valid Cloudflare Worker version UUID.');
  process.exit(1);
}

const envCheck = spawnSync(
  process.execPath,
  ['scripts/ci/validate-wrangler-env.mjs', '--config', configPath, '--env', envName,
    ...(dryRun ? [] : ['--strict-ids', '--require-credentials'])],
  { stdio: 'inherit', encoding: 'utf8' }
);

if (envCheck.status !== 0) {
  console.error('Rollback aborted: environment validation failed.');
  process.exit(1);
}

const wrangler = fileURLToPath(import.meta.resolve('wrangler/package.json')).replace(/package\.json$/, 'bin/wrangler.js');
const cmdArgs = ['rollback', versionId, '--config', configPath, '--env', envName, '--message', reason, '--yes'];

if (dryRun) {
  console.log('[DRY-RUN] Rollback command validated (not executed):');
  console.log(`  node ${wrangler} ${cmdArgs.join(' ')}`);
  console.log('[DRY-RUN] Note: Worker code rollback does NOT revert D1 schema/data. Use `wrangler d1 time-travel` if DB recovery is required.');
  process.exit(0);
}

const res = spawnSync(process.execPath, [wrangler, ...cmdArgs], {
  stdio: 'inherit',
  env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: 'true' },
});
process.exit(res.status ?? 1);
