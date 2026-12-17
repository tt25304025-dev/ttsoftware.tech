/**
 * Post-deployment smoke test for Staging and Production Worker URLs.
 * Verifies health, public HTML, security headers, legacy redirects,
 * public API JSON, and admin authentication enforcement.
 */

const baseUrl = process.argv[2] || process.env.DEPLOY_TARGET_URL;
if (!baseUrl) {
  console.error('Usage: node scripts/ci/post-deploy-smoke.mjs <https://target-origin>');
  process.exit(1);
}

const origin = new URL(baseUrl).origin;
const cfAccessId = (process.env.CF_ACCESS_CLIENT_ID || '').trim();
const cfAccessSecret = (process.env.CF_ACCESS_CLIENT_SECRET || '').trim();
const accessHeaders = cfAccessId && cfAccessSecret
  ? { 'CF-Access-Client-Id': cfAccessId, 'CF-Access-Client-Secret': cfAccessSecret }
  : {};
const failures = [];

async function waitForReady() {
  const delays = [2000, 4000, 6000, 8000, 10000];
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const res = await fetch(origin + '/health', {
        redirect: 'manual',
        headers: accessHeaders,
        signal: AbortSignal.timeout(15_000),
      });
      const loc = res.headers.get('location') || '';
      if (res.status === 302 && loc.includes('cloudflareaccess.com')) {
        throw new Error(`Blocked by Cloudflare Access redirect (${loc}); configure CF_ACCESS_CLIENT_ID/CF_ACCESS_CLIENT_SECRET for protected candidates`);
      }
      if (res.status === 200) {
        if (attempt > 0) console.log(`Readiness confirmed after ${attempt} retry(ies).`);
        return;
      }
      if ((res.status === 404 || res.status === 502 || res.status === 503) && attempt < delays.length) {
        console.log(`Waiting for edge propagation (/health -> ${res.status}), retrying in ${delays[attempt]}ms...`);
        await new Promise(r => setTimeout(r, delays[attempt]));
        continue;
      }
      return;
    } catch (err) {
      if (err.message.includes('Cloudflare Access redirect')) throw err;
      if (attempt < delays.length) {
        console.log(`Transient readiness error (${err.message}), retrying in ${delays[attempt]}ms...`);
        await new Promise(r => setTimeout(r, delays[attempt]));
        continue;
      }
    }
  }
}

await waitForReady();

async function check(name, path, fn, { useAccess = true } = {}) {
  const retryDelays = [1500, 3000, 5000];
  for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
    try {
      const res = await fetch(origin + path, {
        redirect: 'manual',
        headers: useAccess ? accessHeaders : {},
        signal: AbortSignal.timeout(15_000),
      });
      const loc = res.headers.get('location') || '';
      if (res.status === 302 && loc.includes('cloudflareaccess.com') && path !== '/admin/dashboard') {
        throw new Error(`Blocked by Cloudflare Access redirect (${loc}); configure CF_ACCESS_CLIENT_ID/CF_ACCESS_CLIENT_SECRET for protected candidates`);
      }
      if ((res.status === 404 || res.status === 502 || res.status === 503) && attempt < retryDelays.length) {
        console.log(`Transient edge status on ${path} (${res.status}), retrying in ${retryDelays[attempt]}ms...`);
        await new Promise(r => setTimeout(r, retryDelays[attempt]));
        continue;
      }
      await fn(res);
      console.log(`PASS: ${name} (${path} -> ${res.status})`);
      return;
    } catch (err) {
      if (err.message.includes('Cloudflare Access redirect') || attempt >= retryDelays.length) {
        failures.push(`${name} (${path}): ${err.message}`);
        console.error(`FAIL: ${name} (${path}): ${err.message}`);
        return;
      }
      await new Promise(r => setTimeout(r, retryDelays[attempt]));
    }
  }
}

await check('Health endpoint', '/health', async res => {
  if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
  const body = await res.json();
  if (body.status !== 'ok') throw new Error(`Expected status=ok, got ${JSON.stringify(body)}`);
});

await check('Home page & security headers', '/', async res => {
  if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
  if (!res.headers.get('content-security-policy')) throw new Error('Missing Content-Security-Policy header');
  if (!res.headers.get('x-request-id')) throw new Error('Missing X-Request-Id header');
});

await check('Solutions page', '/solutions.html', async res => {
  if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
});

await check('Legacy /services redirect', '/services', async res => {
  if (res.status !== 301 || res.headers.get('location') !== '/solutions.html#services') {
    throw new Error(`Unexpected redirect: ${res.status} -> ${res.headers.get('location')}`);
  }
});

await check('Legacy /projects redirect', '/projects', async res => {
  if (res.status !== 301 || res.headers.get('location') !== '/solutions.html#work') {
    throw new Error(`Unexpected redirect: ${res.status} -> ${res.headers.get('location')}`);
  }
});

await check('Public API /api/services', '/api/services', async res => {
  if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error('Expected JSON array');
});

await check('Admin dashboard auth gate', '/admin/dashboard', async res => {
  if (res.status !== 302 && res.status !== 401) {
    throw new Error(`Admin dashboard must not be publicly accessible (got ${res.status})`);
  }
}, { useAccess: false });

if (failures.length > 0) {
  console.error(`\nPost-deploy smoke check FAILED (${failures.length} failures).`);
  process.exit(1);
}
console.log('\nAll post-deploy smoke checks PASSED.');
