import { describe, expect, test } from 'vitest';
import app from '../src/index';
import type { Bindings } from '../src/types';

function makeFailingDb(): D1Database {
  return {
    prepare: () => ({
      bind: () => ({
        first: async () => { throw new Error('D1_ERROR: simulated outage'); },
        all: async () => { throw new Error('D1_ERROR: simulated outage'); },
        run: async () => { throw new Error('D1_ERROR: simulated outage'); },
      }),
      first: async () => { throw new Error('D1_ERROR: simulated outage'); },
      all: async () => { throw new Error('D1_ERROR: simulated outage'); },
      run: async () => { throw new Error('D1_ERROR: simulated outage'); },
    }),
    batch: async () => { throw new Error('D1_ERROR: simulated outage'); },
  } as unknown as D1Database;
}

const dummyAssets = {
  fetch: async () => new Response('asset-fallback', { status: 200 }),
} as unknown as Fetcher;

describe('Controlled fault injection: D1 outage, R2 outage & Production Access JWT gates', () => {
  test('D1 unavailable: /health returns 503 and API errors never leak stack traces', async () => {
    const env: Bindings = {
      APP_ENV: 'local',
      DB: makeFailingDb(),
      ASSETS: dummyAssets,
    };
    const health = await app.request('http://127.0.0.1/health', {}, env);
    expect(health.status).toBe(503);
    expect(await health.json()).toEqual({ status: 'unavailable' });

    const apiErr = await app.request('http://127.0.0.1/api/services', {}, env);
    expect(apiErr.status).toBe(500);
    const body = await apiErr.json() as { message: string; requestId: string };
    expect(body.message).toBe('Unexpected error.');
    expect(body.requestId).toMatch(/^[a-f0-9-]{36}$/);
    expect(JSON.stringify(body)).not.toContain('simulated outage');
  });

  test('R2 unavailable: /uploads/cms/* returns 404 and static videos fall back to ASSETS', async () => {
    const env: Bindings = {
      APP_ENV: 'local',
      DB: makeFailingDb(),
      MEDIA: undefined,
      ASSETS: dummyAssets,
    };
    const upload = await app.request('http://127.0.0.1/uploads/cms/missing.png', {}, env);
    expect(upload.status).toBe(404);

    const video = await app.request('http://127.0.0.1/new.mp4', {}, env);
    expect(video.status).toBe(200);
    expect(await video.text()).toBe('asset-fallback');
  });

  test('Production Access JWT gate blocks unauthenticated, forged JWT, and local login endpoints', async () => {
    const env: Bindings = {
      APP_ENV: 'production',
      APP_ORIGIN: 'https://ttsoftware-cf01-staging.rttthushan2.workers.dev',
      ACCESS_TEAM: 'royal-night-4983',
      ACCESS_AUDIENCE: 'test-audience',
      DB: makeFailingDb(),
      ASSETS: dummyAssets,
    };
    const apiRes = await app.request('https://ttsoftware-cf01-staging.rttthushan2.workers.dev/api/admin/budget-ranges', {}, env);
    expect(apiRes.status).toBe(401);

    const forgedRes = await app.request('https://ttsoftware-cf01-staging.rttthushan2.workers.dev/api/admin/budget-ranges', {
      headers: { 'Cf-Access-Jwt-Assertion': 'eyJhbGciOiJSUzI1NiJ9.eyJlbWFpbCI6ImV2aWxAZXhhbXBsZS5jb20ifQ.invalid' },
    }, env);
    expect(forgedRes.status).toBe(401);

    const pageRes = await app.request('https://ttsoftware-cf01-staging.rttthushan2.workers.dev/admin/dashboard', {}, env);
    expect(pageRes.status).toBe(302);
    expect(pageRes.headers.get('location')).toBe('/admin/login');

    const loginGet = await app.request('https://ttsoftware-cf01-staging.rttthushan2.workers.dev/admin/login', {}, env);
    expect(loginGet.status).toBe(401);

    const loginPost = await app.request('https://ttsoftware-cf01-staging.rttthushan2.workers.dev/admin/login', {
      method: 'POST',
      headers: { Origin: env.APP_ORIGIN! },
      body: new URLSearchParams({ token: 'anything' }),
    }, env);
    expect(loginPost.status).toBe(404);
  });
});
