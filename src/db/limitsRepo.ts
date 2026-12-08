import { type SQLiteDatabase } from 'expo-sqlite';

export const limitsRepo = (db: SQLiteDatabase) => ({
  setLimit: async (categoryId: number, limitCents: number) => {
    await db.runAsync(
      'INSERT OR REPLACE INTO category_limits (category_id, limit_cents) VALUES (?, ?)',
      [categoryId, limitCents]
    );
  },
  getLimits: async () => {
    return await db.getAllAsync<{ category_id: number; limit_cents: number }>(
      'SELECT * FROM category_limits'
    );
  }
});
