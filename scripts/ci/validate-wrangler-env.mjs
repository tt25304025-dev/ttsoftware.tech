import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Validates Wrangler environment separation, required bindings, branch authorization,
 * and deployment credentials without ever printing secret values.
 */

const args = new Map();
for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (arg.startsWith('--')) {
    const [key, val] = arg.slice(2).split('=');
    args.set(key, val ?? (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[++i] : 'true'));
  }
}

const configPath = path.resolve(args.get('config') || 'wrangler.cicd.jsonc');
const targetEnv = args.get('env'); // 'staging' | 'production'
const strictIds = args.get('strict-ids') === 'true';
const requireCredentials = args.get('require-credentials') === 'true';
const branch = args.get('branch');

function stripJsonComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

const config = JSON.parse(stripJsonComments(await readFile(configPath, 'utf8')));
const errors = [];

const staging = config.env?.staging;
const production = config.env?.production;

if (!staging || !production) {
  errors.push('Both "env.staging" and "env.production" must be defined.');
} else {
  if (staging.vars?.APP_ENV !== 'staging' || staging.vars.EMAIL_MODE !== 'disabled' || staging.vars.EMAIL_NOTIFY_TO) {
    errors.push('Staging must explicitly disable outgoing mail and use APP_ENV staging.');
  }
  if (production.vars?.APP_ENV !== 'production') errors.push('Production requires APP_ENV production.');
  // Verify isolation between staging and production
  if (staging.name === production.name) {
    errors.push(`Staging and production Worker names must be distinct (found "${staging.name}").`);
  }
  const stgDb = staging.d1_databases?.[0];
  const prdDb = production.d1_databases?.[0];
  if (!stgDb || !prdDb) {
    errors.push('Both staging and production must define a D1 database binding.');
  } else {
    if (stgDb.database_name === prdDb.database_name) {
      errors.push(`Staging and production D1 database_name must differ ("${stgDb.database_name}").`);
    }
    if (stgDb.database_id === prdDb.database_id) {
      errors.push('Staging and production D1 database_id must not be identical.');
    }
  }

  const stgR2 = staging.r2_buckets?.[0];
  const prdR2 = production.r2_buckets?.[0];
  if (stgR2 && prdR2 && stgR2.bucket_name === prdR2.bucket_name) {
    errors.push(`Staging and production R2 bucket_name must differ ("${stgR2.bucket_name}").`);
  }

  if (staging.vars?.APP_ORIGIN === production.vars?.APP_ORIGIN) {
    errors.push('Staging and production APP_ORIGIN must be distinct.');
  }
}

if (targetEnv) {
  const envCfg = config.env?.[targetEnv];
  if (!envCfg) {
    errors.push(`Target environment "${targetEnv}" not found in ${configPath}.`);
  } else {
    const dbId = envCfg.d1_databases?.[0]?.database_id ?? '';
    const isPlaceholder = !dbId || dbId.startsWith('00000000') || dbId.startsWith('REPLACE_WITH_');
    if (strictIds && isPlaceholder) {
      errors.push(`Environment "${targetEnv}" still has a placeholder D1 database_id. Provision D1 and update config before deploying.`);
    }
    if (strictIds && String(envCfg.vars?.ACCESS_AUDIENCE || '').startsWith('REPLACE_WITH_')) {
      errors.push(`Environment "${targetEnv}" still has a placeholder ACCESS_AUDIENCE.`);
    }
  }
}

if (branch) {
  const allowedBranches = targetEnv === 'production' ? ['main', 'master'] : ['main', 'master'];
  const isTag = branch.startsWith('refs/tags/v') || /^v\d+\.\d+\.\d+/.test(branch);
  const cleanBranch = branch.replace(/^refs\/heads\//, '');
  if (!allowedBranches.includes(cleanBranch) && !(targetEnv === 'production' && isTag)) {
    errors.push(`Branch/ref "${branch}" is not authorized to deploy to "${targetEnv || 'any'}".`);
  }
}

if (requireCredentials) {
  const credChecks = [
    ['CLOUDFLARE_API_TOKEN', process.env.CLOUDFLARE_API_TOKEN],
    ['CLOUDFLARE_ACCOUNT_ID', process.env.CLOUDFLARE_ACCOUNT_ID],
  ];
  for (const [name, raw] of credChecks) {
    if (!raw || raw.trim().length < 16) {
      errors.push(`Missing or invalid ${name} environment variable.`);
      continue;
    }
    if (raw.includes('\uFEFF')) {
      errors.push(`${name} contains a UTF-8 BOM (U+FEFF) character. Recreate or re-save the secret as plain UTF-8 without BOM.`);
    }
    if (raw !== raw.trim()) {
      errors.push(`${name} contains leading or trailing whitespace/newlines.`);
    }
    if (!/^[\x21-\x7E]+$/.test(raw.trim())) {
      errors.push(`${name} contains invalid HTTP header or non-ASCII characters.`);
    }
  }
}

if (errors.length > 0) {
  console.error('Environment validation FAILED:\n' + errors.map(e => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`Wrangler environment validation PASS${targetEnv ? ` (env=${targetEnv})` : ''}.`);
