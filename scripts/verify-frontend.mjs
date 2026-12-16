import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const [manifestPath, origin, evidencePath] = process.argv.slice(2);
if (!manifestPath || !origin || !evidencePath || !['127.0.0.1', 'localhost'].includes(new URL(origin).hostname)) {
  throw new Error('Usage: node scripts/verify-frontend.mjs <original-manifest> <loopback-origin> <after-manifest>');
}
const root = 'src/main/resources/static';
const expected = JSON.parse(await readFile(manifestPath, 'utf8'));
const current = await readdir(root, { recursive: true, withFileTypes: true });
const paths = current.filter(entry => entry.isFile()).map(entry => path.join(entry.parentPath, entry.name).split(path.sep).join('/')).sort();
const original = Object.keys(expected).sort();
if (JSON.stringify(paths) !== JSON.stringify(original)) throw new Error('Protected file set differs');
const redirect = {
  '/services.html': '/solutions.html#services',
  '/projects.html': '/solutions.html#work',
};
const evidence = {};
let index = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (index < paths.length) {
    const file = paths[index++];
    const body = await readFile(file);
    const sha256 = createHash('sha256').update(body).digest('hex');
    if (sha256 !== expected[file].sha256 || body.length !== expected[file].bytes) throw new Error('Protected bytes changed: ' + file);
    const route = file.substring(root.length).split('/').map(encodeURIComponent).join('/');
    const response = await fetch(new URL(route, origin), { redirect: 'manual', signal: AbortSignal.timeout(15_000) });
    if (Object.hasOwn(redirect, route)) {
      if (response.status !== 301 || response.headers.get('location') !== redirect[route]) throw new Error('Legacy redirect differs: ' + route);
    } else {
      const returned = createHash('sha256');
      if (!response.body || response.status !== 200) throw new Error('Asset not served: ' + route + ' (' + response.status + ')');
      for await (const chunk of response.body) returned.update(chunk);
      if (returned.digest('hex') !== sha256) throw new Error('Asset response bytes differ: ' + route);
    }
    evidence[file] = { bytes: body.length, sha256, modifiedUtc: (await stat(file)).mtime.toISOString(), httpStatus: response.status };
  }
}));
await writeFile(evidencePath, JSON.stringify(evidence, null, 2) + '\n');
console.log(paths.length + ' protected files match SHA-256. ' + (paths.length - 2) + ' byte-identical HTTP responses and two legacy redirects.');
