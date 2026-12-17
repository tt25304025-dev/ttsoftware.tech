import { spawnSync } from 'node:child_process';

/**
 * Production Cloudflare Provisioning Helper (CF-14).
 * Default mode is DRY-RUN (prints exact commands without modifying Cloudflare).
 * Pass --execute only after owner authorization.
 */

const execute = process.argv.includes('--execute');

const steps = [
  {
    title: '1. Create Production D1 Database',
    cmd: ['npx', 'wrangler', 'd1', 'create', 'ttsoftware-cf01-prod-db'],
    note: 'Copy the returned database_id into wrangler.cicd.jsonc -> env.production.d1_databases[0].database_id',
  },
  {
    title: '2. Create Production R2 Media Bucket',
    cmd: ['npx', 'wrangler', 'r2', 'bucket', 'create', 'ttsoftware-cf01-prod-media'],
    note: 'Isolated from ttsoftware-cf01-staging-media',
  },
  {
    title: '3. Apply D1 Schema Migrations to Production (after updating wrangler.cicd.jsonc)',
    cmd: ['npx', 'wrangler', 'd1', 'migrations', 'apply', 'DB', '--config', 'wrangler.cicd.jsonc', '--env', 'production', '--remote'],
    note: 'Applies 0001_business_schema.sql through 0004_performance_indexes.sql',
  },
  {
    title: '4. Set Production Resend API Key Secret (interactive prompt)',
    cmd: ['npx', 'wrangler', 'secret', 'put', 'EMAIL_API_KEY', '--config', 'wrangler.cicd.jsonc', '--env', 'production'],
    note: 'Use a dedicated production-only Resend sending key for ttsoftware.tech',
  },
];

console.log(`=== CF-14 Production Provisioning Plan (${execute ? 'EXECUTE' : 'DRY-RUN'}) ===\n`);
for (const step of steps) {
  console.log(`${step.title}`);
  console.log(`  Command: ${step.cmd.join(' ')}`);
  console.log(`  Note:    ${step.note}\n`);
}

if (!execute) {
  console.log('Dry-run complete. No Cloudflare resources were created or modified.');
  console.log('To execute interactively after updating wrangler.cicd.jsonc, run with --execute.');
  process.exit(0);
}

for (const step of steps.slice(0, 2)) {
  console.log(`Running: ${step.cmd.join(' ')}`);
  const res = spawnSync(step.cmd[0], step.cmd.slice(1), { stdio: 'inherit', shell: true });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}
console.log('\nUpdate wrangler.cicd.jsonc with the new database_id, ACCESS_TEAM, and ACCESS_AUDIENCE before running steps 3 and 4.');
