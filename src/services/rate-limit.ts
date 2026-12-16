import { query } from '../db/repository';
import { digest } from '../security';

export async function allowAttempt(db: D1Database, scope: string, identity: string, cap: number, seconds: number) {
  const now = Math.floor(Date.now() / 1000);
  const key = scope + ':' + await digest(identity);
  const [result] = await db.batch<{ attempts: number }>([
    query(db, `INSERT INTO worker_rate_limits (bucket, expires, attempts) VALUES (?, ?, 1)
      ON CONFLICT(bucket) DO UPDATE SET
        attempts = CASE WHEN expires <= ? THEN 1 ELSE MIN(attempts + 1, ?) END,
        expires = CASE WHEN expires <= ? THEN excluded.expires ELSE expires END
      RETURNING attempts`, [key, now + seconds, now, cap + 1, now]),
    query(db, `DELETE FROM worker_rate_limits WHERE bucket IN (
      SELECT bucket FROM worker_rate_limits WHERE expires <= ? ORDER BY expires LIMIT 10
    )`, [now]),
  ]);
  return (result?.results[0]?.attempts ?? cap + 1) <= cap;
}
