// Local file-based SQLite database. No external database server is needed.
// The file is created automatically on first start.
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite'); // built into Node 22.13+, nothing to compile
require('dotenv').config();

const dbPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, '..', 'data', 'taskflow.db');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const sqlite = new DatabaseSync(dbPath);
sqlite.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

// Tables are created automatically if they do not exist yet.
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low','Medium','High')),
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Completed')),
    due_date TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_tasks_user ON tasks(user_id);
  CREATE INDEX IF NOT EXISTS idx_tasks_user_status ON tasks(user_id, status);
  CREATE INDEX IF NOT EXISTS idx_tasks_due ON tasks(due_date);
`);

// Small async wrapper so controllers can use: const [rows] = await db.execute(sql, params)
// SELECT -> [rows]; INSERT/UPDATE/DELETE -> [{ insertId, affectedRows }]
const IS_READ = /^\s*(select|with|pragma)\b/i;

module.exports = {
  async execute(sql, params = []) {
    const stmt = sqlite.prepare(sql);
    if (IS_READ.test(sql)) return [stmt.all(...params).map((r) => ({ ...r }))];
    const info = stmt.run(...params);
    return [{ insertId: Number(info.lastInsertRowid), affectedRows: Number(info.changes) }];
  },
  path: dbPath,
};
