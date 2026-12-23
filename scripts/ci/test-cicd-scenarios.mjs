import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRequire } from 'module';

var require = createRequire(import.meta.url);
var module = { exports: {} };

/**
 * Validates all 15 required CI/CD scenarios using isolated temporary fixtures
 * so the main application and repository files are never broken or dirtied.
 */

const results = [];

function runCmd(cmd, args, opts = {}) {
  return spawnSync(cmd, args, {
    encoding: 'utf8',
    shell: cmd !== process.execPath && process.platform === 'win32',
    ...opts,
  });
}

function record(id, name, passed, details) {
  results.push({ id, name, passed, details });
  console.log(`[${passed ? 'PASS' : 'FAIL'}] #${id} ${name}${details ? ` — ${details}` : ''}`);
}

// 1. Clean installation (verify frozen lockfile / store)
{
  const res = runCmd('pnpm', ['install', '--frozen-lockfile']);
  record(1, 'Successful clean installation', res.status === 0, `exit=${res.status}`);
}

// 2. TypeScript compilation
{
  const res = runCmd('pnpm', ['run', 'typecheck']);
  record(2, 'Successful TypeScript compilation', res.status === 0, `exit=${res.status}`);
}

// 3. Worker build & 4. Wrangler dry run
{
  const res = runCmd('pnpm', ['run', 'build']);
  record(3, 'Successful Worker build', res.status === 0, `exit=${res.status}`);
  record(4, 'Successful Wrangler dry run', res.status === 0 && (res.stdout + res.stderr).includes('--dry-run: exiting now.'), `exit=${res.status}`);
}

// 5. Existing automated tests (Vitest + Playwright)
{
  const vitestRes = runCmd('pnpm', ['test']);
  const pwRes = runCmd('pnpm', ['run', 'test:browser']);
  record(5, 'Successful existing automated tests (Vitest + Playwright)', vitestRes.status === 0 && pwRes.status === 0,
    `vitest=${vitestRes.status}, playwright=${pwRes.status}`);
}

// 6. D1 migration validation
{
  const res = runCmd(process.execPath, ['scripts/ci/validate-migrations.mjs']);
  record(6, 'Successful D1 migration validation', res.status === 0, `exit=${res.status}`);
}

// 7. Failed compilation correctly blocks release (isolated temp fixture)
{
  const dir = await mkdtemp(path.join(tmpdir(), 'cicd-fail-tsc-'));
  try {
    await writeFile(path.join(dir, 'broken.ts'), 'const x: number = "not-a-number";\n');
    await writeFile(path.join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, noEmit: true }, include: ['broken.ts'] }));
    const tscBin = path.resolve('node_modules/.bin/tsc');
    const res = runCmd(tscBin, ['-p', path.join(dir, 'tsconfig.json')]);
    record(7, 'Failed compilation blocks release', res.status !== 0, `blocked with exit=${res.status}`);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

// 8. Failed automated tests correctly block release (isolated temp fixture)
{
  const dir = await mkdtemp(path.join(tmpdir(), 'cicd-fail-test-'));
  try {
    await writeFile(path.join(dir, 'fail.test.mjs'), 'import { test, expect } from "vitest"; test("intentional failure", () => { expect(1).toBe(2); });\n');
    const vitest = fileURLToPath(new URL('vitest.mjs', import.meta.resolve('vitest/package.json')));
    const res = runCmd(process.execPath, [vitest, 'run', '--root', dir, 'fail.test.mjs']);
    record(8, 'Failed automated tests block release', res.status !== 0, `blocked with exit=${res.status}`);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

// 9. Missing required configuration correctly blocks deployment (isolated fixture)
{
  const dir = await mkdtemp(path.join(tmpdir(), 'cicd-missing-cfg-'));
  try {
    const cfg = JSON.parse((await readFile('wrangler.cicd.jsonc', 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, ''));
    cfg.env.production.d1_databases[0].database_id = 'REPLACE_WITH_PROD_D1_ID';
    const tmpCfg = path.join(dir, 'wrangler.missing.jsonc');
    await writeFile(tmpCfg, JSON.stringify(cfg, null, 2));
    const res = runCmd(process.execPath, ['scripts/ci/validate-wrangler-env.mjs', '--config', tmpCfg, '--env', 'production', '--strict-ids']);
    record(9, 'Missing required config blocks deployment', res.status !== 0, `blocked with exit=${res.status}`);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

// 10. Missing deployment credentials fail safely (without leaking secrets)
{
  const env = { ...process.env, CLOUDFLARE_API_TOKEN: '', CLOUDFLARE_ACCOUNT_ID: '' };
  const res = runCmd(process.execPath, ['scripts/ci/validate-wrangler-env.mjs', '--config', 'wrangler.cicd.jsonc', '--env', 'staging', '--require-credentials'], { env });
  record(10, 'Missing deployment credentials fail safely', res.status !== 0 && !res.stderr.includes('undefined'), `blocked with exit=${res.status}`);
}

// 11. Production approval cannot be bypassed (verify workflow definition)
{
  const yml = await readFile('.github/workflows/deploy-production.yml', 'utf8');
  const hasManualOnly = yml.includes('workflow_dispatch:') && !/\bon:\s*[\r\n]+\s*push:/m.test(yml);
  const hasProdEnv = /environment:\s*\n?\s*name:\s*production/.test(yml) || /environment:\s*production/.test(yml);
  record(11, 'Production approval cannot be bypassed', hasManualOnly && hasProdEnv,
    `manualOnly=${hasManualOnly}, prodEnv=${hasProdEnv}`);
}

// 12. Secrets do not appear in logs or artifacts
{
  const limitsRes = runCmd(process.execPath, ['scripts/ci/check-cloudflare-limits.mjs']);
  const artifact = await readFile('.ci-artifacts/cloudflare-limits-report.json', 'utf8').catch(() => '');
  const hasSecretLeak = /(AKIA|github_pat_|ghp_|PRIVATE KEY|LOCAL_ADMIN_TOKEN=.)/.test(artifact);
  record(12, 'Secrets do not appear in logs or artifacts', limitsRes.status === 0 && !hasSecretLeak, `limitsExit=${limitsRes.status}, leak=${hasSecretLeak}`);
}

// 13. Staging and production bindings remain isolated
{
  const res = runCmd(process.execPath, ['scripts/ci/validate-wrangler-env.mjs', '--config', 'wrangler.cicd.jsonc']);
  record(13, 'Staging and production bindings isolated', res.status === 0, `exit=${res.status}`);
}

// 14. Oversized static assets are detected (isolated >25 MiB fixture)
{
  const dir = await mkdtemp(path.join(tmpdir(), 'cicd-oversized-asset-'));
  try {
    const buildDir = path.join(dir, 'build');
    const staticDir = path.join(dir, 'static');
    await mkdir(buildDir, { recursive: true });
    await mkdir(staticDir, { recursive: true });
    await writeFile(path.join(buildDir, 'index.js'), 'export default { fetch() { return new Response("ok"); } };\n');
    // Sparse 26 MiB file
    await writeFile(path.join(staticDir, 'oversized.bin'), Buffer.alloc(26 * 1024 * 1024, 0));
    const res = runCmd(process.execPath, [
      'scripts/ci/check-cloudflare-limits.mjs',
      '--root', dir, '--build-dir', buildDir, '--static-dir', staticDir, '--report', path.join(dir, 'report.json'),
    ]);
    record(14, 'Oversized static assets detected', res.status !== 0 && (res.stderr + res.stdout).includes('25 MiB'), `blocked with exit=${res.status}`);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

// 15. Deployment workflows do not run on unauthorized branches
{
  const res = runCmd(process.execPath, [
    'scripts/ci/validate-wrangler-env.mjs', '--config', 'wrangler.cicd.jsonc', '--env', 'staging', '--branch', 'feature/unauthorized',
  ]);
  const stgYml = await readFile('.github/workflows/deploy-staging.yml', 'utf8');
  const branchRestricted = stgYml.includes('branches: [main]') || stgYml.includes('- main');
  record(15, 'Deployment workflows blocked on unauthorized branches', res.status !== 0 && branchRestricted,
    `scriptExit=${res.status}, workflowRestricted=${branchRestricted}`);
}

const failed = results.filter(r => !r.passed);
await mkdir('.ci-artifacts', { recursive: true });
await writeFile('.ci-artifacts/cicd-scenario-results.json', JSON.stringify({ generatedAt: new Date().toISOString(), total: results.length, failed: failed.length, results }, null, 2) + '\n');

console.log(`\nSummary: ${results.length - failed.length}/${results.length} scenarios passed.`);
if (failed.length > 0) process.exit(1);
