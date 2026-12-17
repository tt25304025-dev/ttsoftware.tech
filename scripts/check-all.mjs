import { spawnSync } from 'node:child_process';

const steps = [
  { name: 'TypeScript typecheck', cmd: 'pnpm', args: ['run', 'typecheck'] },
  { name: 'Wrangler dry-run build', cmd: 'pnpm', args: ['run', 'build'] },
  { name: 'Cloudflare limits check', cmd: process.execPath, args: ['scripts/ci/check-cloudflare-limits.mjs'] },
  { name: 'Media & routing validation', cmd: process.execPath, args: ['scripts/ci/validate-media.mjs'] },
  { name: 'Wrangler env isolation', cmd: process.execPath, args: ['scripts/ci/validate-wrangler-env.mjs', '--config', 'wrangler.cicd.jsonc'] },
  { name: 'Secret pattern scan', cmd: process.execPath, args: ['scripts/ci/check-secrets.mjs'] },
  { name: 'D1 migration validation', cmd: process.execPath, args: ['scripts/ci/validate-migrations.mjs'] },
  { name: 'Worker unit & integration tests', cmd: 'pnpm', args: ['test'] },
];

for (const step of steps) {
  console.log(`\n=== [check] ${step.name} ===`);
  const useShell = step.cmd !== process.execPath && process.platform === 'win32';
  const res = useShell
    ? spawnSync([step.cmd, ...step.args].join(' '), { stdio: 'inherit', shell: true })
    : spawnSync(step.cmd, step.args, { stdio: 'inherit' });
  if (res.status !== 0) {
    console.error(`\n[check] FAILED at: ${step.name}`);
    process.exit(res.status ?? 1);
  }
}

console.log('\n[check] ALL LOCAL QUALITY GATES PASSED.');
