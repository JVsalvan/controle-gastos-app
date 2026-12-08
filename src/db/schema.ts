import { type SQLiteDatabase } from 'expo-sqlite';

export async function initializeDatabase(db: SQLiteDatabase) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS transactions_local (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      remote_id INTEGER,
      description TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      note TEXT,
      sync_status TEXT DEFAULT 'synced'
    );

    CREATE TABLE IF NOT EXISTS category_limits (
      category_id INTEGER PRIMARY KEY,
      limit_cents INTEGER NOT NULL
    );
  `);
}
