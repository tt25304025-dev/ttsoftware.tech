import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import mysql from 'mysql2/promise';

const tables = [
  'admin_users', 'budget_ranges', 'clients', 'contact_messages', 'email_settings',
  'faq_items', 'global_stats', 'hero_sections', 'home_success_stories', 'media_files',
  'navbar_items', 'process_steps', 'projects', 'services', 'site_settings',
  'social_profiles', 'team_members', 'technologies', 'testimonials', 'faq_service', 'service_project',
];
const [command, ...args] = process.argv.slice(2);

function quote(name) {
  if (!/^[a-z_][a-z0-9_]*$/.test(name)) throw new Error('Unsupported identifier');
  return '"' + name + '"';
}

function comparable(value) {
  if (Buffer.isBuffer(value) && value.length === 1 && value[0] <= 1) return value[0];
  if (value === null || typeof value === 'string' || Number.isSafeInteger(value)) return value;
  throw new Error('Unsupported database value');
}

function sqlValue(value) {
  if (value === null) return 'NULL';
  if (typeof value === 'number') return String(value);
  if (value.includes('\0')) return "CAST(X'" + Buffer.from(value).toString('hex') + "' AS TEXT)";
  return "'" + value.replaceAll("'", "''") + "'";
}

function checksum(records) {
  const serialized = records.map(record => JSON.stringify(record)).sort();
  return createHash('sha256').update(JSON.stringify(serialized)).digest('hex');
}

async function exportRows(destination) {
  const port = Number(process.env.CF01_MYSQL_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535 || !process.env.CF01_MYSQL_PASSWORD) {
    throw new Error('Set CF01_MYSQL_PORT and CF01_MYSQL_PASSWORD for the loopback restore.');
  }
  const connection = await mysql.createConnection({
    host: '127.0.0.1', port, user: process.env.CF01_MYSQL_USER || 'root',
    password: process.env.CF01_MYSQL_PASSWORD, database: 'ttsoftware_tech_dev',
    dateStrings: true, supportBigNumbers: true, bigNumberStrings: true, charset: 'utf8mb4',
  });
  const ddl = new DatabaseSync(':memory:');
  ddl.exec(await readFile(new URL('../migrations/0001_business_schema.sql', import.meta.url), 'utf8'));
  try {
    await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
    await connection.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
    const [inventory] = await connection.execute(
      'SELECT TABLE_NAME AS name, AUTO_INCREMENT AS sequence FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()',
    );
    const unexpected = inventory.map(row => row.name).filter(name => !tables.includes(name) && name !== 'flyway_schema_history');
    if (unexpected.length) throw new Error('Unexpected source tables: ' + unexpected.join(', '));
    const report = {};
    const inserts = [];
    for (const table of tables) {
      const [records, fields] = await connection.query('SELECT * FROM `' + table + '`');
      const columns = fields.map(field => field.name);
      const targetColumns = ddl.prepare('PRAGMA table_info(' + quote(table) + ')').all().map(col => col.name);
      if (columns.length !== targetColumns.length || columns.some(column => !targetColumns.includes(column))) {
        throw new Error('Schema drift in ' + table);
      }
      const entries = records.map(row => fields.map(field => {
        const value = row[field.name];
        if (field.columnType === mysql.Types.LONGLONG && value !== null) {
          if (!/^-?\d+$/.test(String(value)) || !Number.isSafeInteger(Number(value))) {
            throw new Error('Integer exceeds Worker precision in ' + table + '.' + field.name);
          }
          return Number(value);
        }
        return comparable(value);
      }));
      const sequence = inventory.find(row => row.name === table)?.sequence;
      const nextId = sequence == null ? null : Number(sequence);
      if (nextId !== null && !Number.isSafeInteger(nextId)) throw new Error('Invalid source sequence');
      report[table] = { columns, rows: entries.length, sha256: checksum(entries), nextId };
      for (const row of entries) {
        const statement = 'INSERT INTO ' + quote(table) + ' (' + columns.map(quote).join(', ') +
          ') VALUES (' + row.map(sqlValue).join(', ') + ');';
        if (Buffer.byteLength(statement) > 100_000) throw new Error('D1 statement limit exceeded in ' + table);
        inserts.push(statement);
      }
      if (nextId !== null && nextId > 1) {
        inserts.push('DELETE FROM sqlite_sequence WHERE name = ' + sqlValue(table) + ';',
          'INSERT INTO sqlite_sequence (name, seq) VALUES (' + sqlValue(table) + ', ' + (nextId - 1) + ');');
      }
    }
    await connection.rollback();
    await mkdir(destination, { recursive: true, mode: 0o700 });
    await writeFile(path.join(destination, 'business-data.sql'), inserts.join('\n') + '\n', { flag: 'wx', mode: 0o600 });
    await writeFile(path.join(destination, 'business-reconciliation.json'), JSON.stringify(report, null, 2), { flag: 'wx', mode: 0o600 });
    console.log('Exported', Object.values(report).reduce((sum, table) => sum + table.rows, 0), 'rows in', tables.length, 'tables');
  } finally {
    ddl.close();
    await connection.end();
  }
}

async function verify(sqlitePath, reportPath) {
  const source = JSON.parse(await readFile(reportPath, 'utf8'));
  const db = new DatabaseSync(sqlitePath, { readOnly: true });
  try {
    if (db.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok') throw new Error('Integrity check failed');
    if (db.prepare('PRAGMA foreign_key_check').all().length) throw new Error('Foreign key violations');
    for (const table of tables) {
      const expected = source[table];
      const found = db.prepare('SELECT ' + expected.columns.map(quote).join(', ') + ' FROM ' + quote(table)).all()
        .map(row => expected.columns.map(column => row[column]));
      if (found.length !== expected.rows || checksum(found) !== expected.sha256) throw new Error('Data differs in ' + table);
      if (expected.nextId != null) {
        const sequence = db.prepare('SELECT seq FROM sqlite_sequence WHERE name = ?').get(table)?.seq ?? 0;
        if (sequence !== expected.nextId - 1) throw new Error('Sequence differs in ' + table);
      }
    }
    console.log('All', tables.length, 'business tables match counts, column values, record identities and sequences.');
  } finally {
    db.close();
  }
}

try {
  if (command === 'export' && args.length === 1) {
    const root = path.relative(process.cwd(), path.resolve(args[0]));
    if (!root.startsWith('..' + path.sep) && !path.isAbsolute(root)) throw new Error('Use a restricted destination outside the project.');
    await exportRows(args[0]);
  } else if (command === 'verify' && args.length === 2) {
    await verify(args[0], args[1]);
  } else {
    throw new Error('Usage: node scripts/migrate-mysql.mjs export <external-dir> | verify <sqlite-file> <reconciliation-json>');
  }
} catch (error) {
  // Driver errors may include SQL text or confidential field values.
  console.error(error.code || error.message);
  process.exitCode = 1;
}
