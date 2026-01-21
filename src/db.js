const path = require("path");
const Database = require("better-sqlite3");

let sqlite;

function initDB() {
  const dbPath = path.join(__dirname, "..", "ledger.db"); // 루트에 생성
  sqlite = new Database(dbPath);

  sqlite.pragma("journal_mode = WAL"); // 안정성/성능 약간 개선

  sqlite.prepare(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      item TEXT NOT NULL,
      amount INTEGER NOT NULL CHECK(amount > 0),
      created_at TEXT DEFAULT (datetime('now'))
    )
  `).run();

  sqlite.prepare(`CREATE INDEX IF NOT EXISTS idx_tx_guild_user ON transactions(guild_id, user_id)`).run();
  sqlite.prepare(`CREATE INDEX IF NOT EXISTS idx_tx_guild_item ON transactions(guild_id, item)`).run();

  return sqlite;
}

function db() {
  if (!sqlite) throw new Error("DB not initialized");
  return sqlite;
}

module.exports = { initDB, db };
