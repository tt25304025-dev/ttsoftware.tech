import { readdir, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [snapshot = process.cwd(), persistTo] = process.argv.slice(2);
const bucket = 'ttsoftware-cf01-local';
const staticRoot = path.join(snapshot, 'src/main/resources/static');
const uploadRoot = path.join(snapshot, 'data/uploads/cms');
const mimeTypes = {
  '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
};
const files = ['new.mp4', 'new.mov', 'last-samu-alpha.webm', 'sl-last.webm']
  .map(file => ({ from: path.join(staticRoot, file), key: 'static/' + file }));
const filenames = await readdir(uploadRoot).catch(error => {
  if (error.code === 'ENOENT') return [];
  throw error;
});
for (const file of filenames) {
  const from = path.join(uploadRoot, file);
  if (!(await stat(from)).isFile()) continue;
  if (!/^[a-zA-Z\d_-]{1,100}\.[a-z]+$/i.test(file) || !mimeTypes[path.extname(file).toLowerCase()]) {
    throw new Error('Unsupported upload path or type: ' + file);
  }
  files.push({ from, key: 'uploads/cms/' + file });
}
const wrangler = fileURLToPath(import.meta.resolve('wrangler/package.json')).replace(/package\.json$/, 'bin/wrangler.js');
for (const file of files) {
  const args = [wrangler, 'r2', 'object', 'put', bucket + '/' + file.key,
    '--file', file.from, '--content-type', mimeTypes[path.extname(file.from).toLowerCase()], '--local'];
  if (persistTo) args.push('--persist-to', persistTo);
  const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
