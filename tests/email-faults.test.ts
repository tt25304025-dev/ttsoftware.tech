import { afterEach, describe, expect, test, vi } from 'vitest';
import { emailMode, sendEmail, reply } from '../src/services/email';
import type { Bindings } from '../src/types';

function makeEnv(overrides: Partial<Bindings> = {}): Bindings {
  return {
    APP_ENV: 'production',
    EMAIL_MODE: 'resend',
    EMAIL_FROM: 'noreply@ttsoftware.tech',
    EMAIL_API_KEY: 're_test_key',
    DB: {} as D1Database,
    ASSETS: {} as Fetcher,
    ...overrides,
  };
}

describe('Email delivery modes, Resend fault injection & idempotency', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('emailMode resolves local mock, resend, and disabled accurately', () => {
    expect(emailMode(makeEnv({ APP_ENV: 'staging', EMAIL_MODE: 'resend' }))).toBe('disabled');
    expect(emailMode(makeEnv({ APP_ENV: 'local' }))).toBe('mock');
    expect(emailMode(makeEnv({ APP_ENV: 'production', EMAIL_MODE: 'resend' }))).toBe('resend');
    expect(emailMode(makeEnv({ APP_ENV: 'production', EMAIL_API_KEY: '' }))).toBe('disabled');
    expect(emailMode(makeEnv({ APP_ENV: 'production', EMAIL_MODE: undefined }))).toBe('disabled');
  });

  test('sendEmail handles 200 accepted, 422 rejection, 500 transient, and network timeout', async () => {
    const env = makeEnv();

    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ id: 're_msg_1' }), { status: 200 })));
    expect(await sendEmail(env, { to: 'rttthushan2@gmail.com', subject: 'Hi', text: 'Body', key: 'k1' }))
      .toEqual({ state: 'accepted', providerId: 're_msg_1' });

    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ message: 'Invalid' }), { status: 422 })));
    expect(await sendEmail(env, { to: 'rttthushan2@gmail.com', subject: 'Hi', text: 'Body', key: 'k2' }))
      .toEqual({ state: 'failed' });

    vi.stubGlobal('fetch', vi.fn(async () => new Response('Server Error', { status: 500 })));
    expect(await sendEmail(env, { to: 'rttthushan2@gmail.com', subject: 'Hi', text: 'Body', key: 'k3' }))
      .toEqual({ state: 'uncertain' });

    vi.stubGlobal('fetch', vi.fn(async () => { throw new DOMException('Timed out', 'TimeoutError'); }));
    expect(await sendEmail(env, { to: 'rttthushan2@gmail.com', subject: 'Hi', text: 'Body', key: 'k4' }))
      .toEqual({ state: 'uncertain' });

    // Invalid recipient rejected before calling Resend
    const spy = vi.fn();
    vi.stubGlobal('fetch', spy);
    expect(await sendEmail(env, { to: 'bad\r\nheader@example.com', subject: 'Hi', text: 'Body', key: 'k5' }))
      .toEqual({ state: 'failed' });
    expect(spy).not.toHaveBeenCalled();
  });

  test('reply prevents duplicate send on same idempotency key and does not mark REPLIED on rejection', async () => {
    const batchCalls: unknown[] = [];
    const mockStmt = (firstVal: unknown) => ({
      bind: () => ({
        first: async () => firstVal,
        run: async () => ({ meta: { changes: 1 } }),
        all: async () => ({ results: [] }),
      }),
    });
    let inserted = true;
    const db = {
      prepare: (sql: string) => {
        if (sql.includes('INSERT INTO inquiry_replies')) {
          return mockStmt(inserted ? { id: 'key-1' } : null);
        }
        if (sql.includes('SELECT delivery_state')) {
          return mockStmt('failed');
        }
        return mockStmt(null);
      },
      batch: async (stmts: unknown[]) => {
        batchCalls.push(stmts);
        return [];
      },
    } as unknown as D1Database;

    vi.stubGlobal('fetch', vi.fn(async () => new Response('Rejected', { status: 400 })));
    const env = makeEnv({ DB: db });
    expect(await reply(env, 1, 'rttthushan2@gmail.com', 'Reply body', 'key-1')).toBe('failed');
    expect(batchCalls).toHaveLength(1);

    // Second call with same key returns existing delivery_state without calling fetch
    inserted = false;
    const spy = vi.fn();
    vi.stubGlobal('fetch', spy);
    expect(await reply(env, 1, 'rttthushan2@gmail.com', 'Reply body', 'key-1')).toBe('failed');
    expect(spy).not.toHaveBeenCalled();
  });
});
