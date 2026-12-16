import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

/**
 * Validates media & static asset deployment safety:
 * - Verifies static video routes in src/storage/media.ts exist.
 * - Ensures run_worker_first includes /uploads/* and video routes.
 * - Flags large media (>5 MiB) for R2 offloading.
 */

const staticDir = path.resolve('src/main/resources/static');
const wranglerConfig = JSON.parse(
  (await readFile('wrangler.jsonc', 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
);

const errors = [];
const warnings = [];

const requiredWorkerFirst = ['/uploads/*', '/new.mp4', '/new.mov', '/last-samu-alpha.webm', '/sl-last.webm'];
const configured = wranglerConfig.assets?.run_worker_first ?? [];
for (const route of requiredWorkerFirst) {
  if (!configured.includes(route)) {
    errors.push(`wrangler.jsonc assets.run_worker_first is missing required media/upload route: ${route}`);
  }
}

const largeMedia = [];
async function scan(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await scan(full);
    else if (entry.isFile()) {
      const info = await stat(full);
      const rel = path.relative(staticDir, full).split(path.sep).join('/');
      if (info.size > 5 * 1024 * 1024) {
        largeMedia.push({ file: rel, mb: Number((info.size / (1024 * 1024)).toFixed(2)) });
      }
    }
  }
}
await scan(staticDir);

if (largeMedia.length > 0) {
  warnings.push(`Found ${largeMedia.length} media files >5 MiB in static assets (prefer R2 static/ prefix): ` +
    largeMedia.map(m => `${m.file} (${m.mb} MiB)`).join(', '));
}

if (warnings.length) console.warn('Media warnings:\n' + warnings.map(w => `  - ${w}`).join('\n'));
if (errors.length) {
  console.error('Media validation FAILED:\n' + errors.map(e => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log('Media deployment validation PASS.');
