import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';

/**
 * Cloudflare Free-Tier & Workers Platform Compatibility Checker.
 * Validates locally measurable limits (bundle size, static asset count & size,
 * Node-only dependency leaks, and accidental secret inclusion).
 */

const MB = 1024 * 1024;
const WORKER_UNCOMPRESSED_LIMIT = 64 * MB; // Cloudflare Workers current limit (Free & Paid)
const WORKER_ADVISORY_GZIP_LIMIT = 3 * MB; // Advisory threshold for fast cold starts
const STATIC_ASSET_MAX_FILE_BYTES = 25 * MB; // Cloudflare Workers Static Assets limit
const STATIC_ASSET_MAX_COUNT_FREE = 20_000; // Cloudflare Workers Free plan limit
const LARGE_MEDIA_WARNING_BYTES = 5 * MB;

const args = new Map();
for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (arg.startsWith('--')) {
    const [key, val] = arg.slice(2).split('=');
    args.set(key, val ?? process.argv[i + 1] ?? 'true');
  }
}

const rootDir = path.resolve(args.get('root') || process.cwd());
const buildDir = path.resolve(rootDir, args.get('build-dir') || '.wrangler/build');
const staticDir = path.resolve(rootDir, args.get('static-dir') || 'src/main/resources/static');
const reportPath = path.resolve(rootDir, args.get('report') || '.ci-artifacts/cloudflare-limits-report.json');

const errors = [];
const warnings = [];

// 1. Check Worker bundle
const bundlePath = path.join(buildDir, 'index.js');
let bundleBytes = 0;
let bundleGzipBytes = 0;
try {
  const bundleBuf = await readFile(bundlePath);
  bundleBytes = bundleBuf.length;
  bundleGzipBytes = gzipSync(bundleBuf).length;

  if (bundleBytes > WORKER_UNCOMPRESSED_LIMIT) {
    errors.push(`Worker bundle (${(bundleBytes / MB).toFixed(2)} MiB) exceeds Cloudflare 64 MiB uncompressed limit.`);
  }
  if (bundleGzipBytes > WORKER_ADVISORY_GZIP_LIMIT) {
    warnings.push(`Worker gzipped bundle (${(bundleGzipBytes / MB).toFixed(2)} MiB) exceeds 3 MiB advisory cold-start threshold.`);
  }

  // Check for Node.js-only modules or accidental secrets in bundle
  const bundleText = bundleBuf.toString('utf8');
  const forbiddenBuiltins = [
    'node:child_process', 'node:fs', 'node:net', 'node:tls', 'node:dns',
    'mysql2', 'child_process',
  ];
  for (const mod of forbiddenBuiltins) {
    if (bundleText.includes(`"${mod}"`) || bundleText.includes(`'${mod}'`)) {
      errors.push(`Forbidden Node.js-only module reference found in Worker bundle: ${mod}`);
    }
  }

  const secretPatterns = [
    /AKIA[0-9A-Z]{16}/,
    /github_pat_[A-Za-z0-9_]{20,}/,
    /ghp_[A-Za-z0-9]{20,}/,
    /re_[A-Za-z0-9_]{20,}/,
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  ];
  for (const pattern of secretPatterns) {
    if (pattern.test(bundleText)) {
      errors.push(`Potential secret pattern (${pattern}) detected in built Worker bundle.`);
    }
  }
} catch (err) {
  errors.push(`Worker build artifact missing or unreadable at ${bundlePath}: ${err.message}`);
}

// 2. Check Static Assets
let staticCount = 0;
let staticTotalBytes = 0;
const oversizedAssets = [];
const largeMediaWarnings = [];
const forbiddenStaticFiles = [];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(full);
    } else if (entry.isFile()) {
      staticCount++;
      const info = await stat(full);
      staticTotalBytes += info.size;
      const rel = path.relative(staticDir, full).split(path.sep).join('/');

      if (info.size > STATIC_ASSET_MAX_FILE_BYTES) {
        oversizedAssets.push({ path: rel, bytes: info.size });
        errors.push(`Static asset "${rel}" (${(info.size / MB).toFixed(2)} MiB) exceeds Cloudflare 25 MiB limit.`);
      } else if (info.size > LARGE_MEDIA_WARNING_BYTES) {
        largeMediaWarnings.push({ path: rel, bytes: info.size });
        warnings.push(`Large static asset "${rel}" (${(info.size / MB).toFixed(2)} MiB) should be served via R2 rather than Workers Static Assets.`);
      }

      if (/^\.(env|dev\.vars)/i.test(entry.name) || /\.(pem|key|p12|pfx|sql|bak|zip|tar|gz)$/i.test(entry.name)) {
        forbiddenStaticFiles.push(rel);
        errors.push(`Forbidden non-web or sensitive file in static assets directory: ${rel}`);
      }
    }
  }
}

try {
  await walk(staticDir);
  if (staticCount > STATIC_ASSET_MAX_COUNT_FREE) {
    errors.push(`Static asset count (${staticCount}) exceeds Cloudflare Workers Free limit (${STATIC_ASSET_MAX_COUNT_FREE}).`);
  }
} catch (err) {
  errors.push(`Static assets directory missing or unreadable at ${staticDir}: ${err.message}`);
}

const report = {
  generatedAt: new Date().toISOString(),
  status: errors.length === 0 ? 'PASS' : 'FAIL',
  workerBundle: {
    uncompressedBytes: bundleBytes,
    gzipBytes: bundleGzipBytes,
    limitUncompressedBytes: WORKER_UNCOMPRESSED_LIMIT,
  },
  staticAssets: {
    count: staticCount,
    limitCountFree: STATIC_ASSET_MAX_COUNT_FREE,
    totalBytes: staticTotalBytes,
    maxSingleFileLimitBytes: STATIC_ASSET_MAX_FILE_BYTES,
    oversizedAssets,
    largeMediaCandidatesForR2: largeMediaWarnings,
    forbiddenStaticFiles,
  },
  runtimeLimitsRequiringLiveMeasurement: [
    'Worker CPU time per invocation (Free: 10 ms CPU)',
    'D1 rows read/written per day (Free: 5M reads / 100k writes)',
    'Workers daily requests (Free: 100k / day)',
  ],
  errors,
  warnings,
};

await mkdir(path.dirname(reportPath), { recursive: true });
await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');

console.log(`Worker bundle: ${(bundleBytes / 1024).toFixed(2)} KiB uncompressed / ${(bundleGzipBytes / 1024).toFixed(2)} KiB gzip`);
console.log(`Static assets: ${staticCount} files, ${(staticTotalBytes / MB).toFixed(2)} MiB total`);
if (warnings.length) {
  console.warn('Warnings:\n' + warnings.map(w => `  - ${w}`).join('\n'));
}
if (errors.length) {
  console.error('Errors:\n' + errors.map(e => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log('Cloudflare limits compatibility check: PASS');
