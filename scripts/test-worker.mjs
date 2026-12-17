import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:net';

const wrangler = fileURLToPath(import.meta.resolve('wrangler/package.json')).replace(/package\.json$/, 'bin/wrangler.js');
const state = await mkdtemp(path.join(tmpdir(), 'ttsoftware-cf01-test-'));
const env = { ...process.env, CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false', WRANGLER_SEND_METRICS: 'false', CI: 'true' };
const host = '127.0.0.1';
const token = randomBytes(32).toString('hex');
const socket = createServer().listen(0, host);
await once(socket, 'listening');
const { port } = socket.address();
await new Promise(resolve => socket.close(resolve));
const origin = 'http://' + host + ':' + port;
let worker;
let logs = '';

function run(args) {
  const result = spawnSync(process.execPath, args, { env, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stderr || result.stdout || 'Local command failed');
}

try {
  run([wrangler, 'd1', 'migrations', 'apply', 'DB', '--local', '--persist-to', state]);
  run([wrangler, 'r2', 'object', 'put', 'ttsoftware-cf01-local/static/new.mp4', '--local',
    '--persist-to', state, '--file', 'src/main/resources/static/new.mp4', '--content-type', 'video/mp4']);
  worker = spawn(process.execPath, [wrangler, 'dev', '--local', '--ip', host, '--port', String(port),
    '--persist-to', state, '--var', 'APP_ENV:local', '--var', 'LOCAL_ADMIN_TOKEN:' + token], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  for (const stream of [worker.stdout, worker.stderr]) {
    stream.on('data', chunk => { logs = (logs + chunk.toString()).slice(-16_000); });
  }
  const deadline = Date.now() + 45_000;
  while (true) {
    const health = await fetch(origin + '/health').catch(() => null);
    if (health?.ok) break;
    if (worker.exitCode !== null || Date.now() > deadline) throw new Error('Local Worker did not start.');
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  const browser = process.argv[2] === 'browser';
  const executable = browser ? fileURLToPath(import.meta.resolve('@playwright/test/cli')) :
    fileURLToPath(new URL('vitest.mjs', import.meta.resolve('vitest/package.json')));
  const suite = spawn(process.execPath, [executable, browser ? 'test' : 'run', ...process.argv.slice(3)], {
    env: { ...env, CF01_TEST_ORIGIN: origin, CF01_TEST_TOKEN: token }, stdio: 'inherit',
  });
  const [code] = await once(suite, 'exit');
  process.exitCode = code ?? 1;
} catch (error) {
  console.error(error.message);
  console.error(logs.replaceAll(token, '[test token]'));
  process.exitCode = 1;
} finally {
  if (worker?.pid && worker.exitCode === null) {
    if (process.platform === 'win32') spawnSync('taskkill.exe', ['/PID', String(worker.pid), '/T', '/F']);
    else {
      worker.kill('SIGTERM');
      await once(worker, 'exit');
    }
  }
  await rm(state, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }).catch(() => {});
}
