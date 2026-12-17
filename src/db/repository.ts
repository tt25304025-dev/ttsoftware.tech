export type Row = Record<string, string | number | null>;

export function query(db: D1Database, sql: string, values: unknown[] = []) {
  return db.prepare(sql).bind(...values);
}

export async function rows(db: D1Database, sql: string, values: unknown[] = []) {
  return (await query(db, sql, values).all<Row>()).results;
}

export function timestamp(date = new Date()) {
  return date.toISOString().slice(0, -1).replace('T', ' ');
}
