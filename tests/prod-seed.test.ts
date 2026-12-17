import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, test } from 'vitest';

const origin = process.env.CF01_TEST_ORIGIN!;

describe('CF-14B production seed & favicon fallback', () => {
  test('favicon routes serve approved logo2-96.png with 200 OK', async () => {
    for (const route of ['/favicon.png', '/wp-content/uploads/2026/05/favicon.png']) {
      const res = await fetch(new URL(route, origin), { redirect: 'manual' });
      expect(res.status, route).toBe(200);
      expect(res.headers.get('Content-Type')).toContain('image/png');
      const bytes = await res.arrayBuffer();
      expect(bytes.byteLength).toBeGreaterThan(100);
    }
  });

  test('production seed is deterministic, idempotent, and excludes fake/legacy data', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'tt-prod-seed-test-'));
    const dbFile = path.join(dir, 'prod.sqlite');
    try {
      const res = spawnSync(process.execPath, ['scripts/seed-prod.mjs', '--sqlite', dbFile], {
        encoding: 'utf8',
      });
      expect(res.status, res.stderr).toBe(0);
      const report = JSON.parse(res.stdout);
      expect(report.integrityCheck).toBe('ok');
      expect(report.foreignKeyViolations).toBe(0);
      expect(report.idempotencyVerified).toBe(true);
      expect(report.counts.services).toBe(7);
      expect(report.counts.projects).toBe(5);
      expect(report.counts.testimonials).toBe(0);
      expect(report.counts.global_stats).toBe(0);
      expect(report.counts.contact_messages).toBe(0);
      expect(report.counts.admin_users).toBe(0);
      expect(report.counts.email_settings).toBe(0);
      expect(report.publishedProjects.map((p: { solution_key: string }) => p.solution_key)).toEqual([
        'nijo-tours',
        'dragon-sha-pos',
      ]);
      expect(report.draftProjects.map((p: { solution_key: string }) => p.solution_key)).toEqual([
        'tron-ai',
        'never-lost-japan',
        'sakura-todo',
      ]);
      expect(report.whatsappNumber).toBe('');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
