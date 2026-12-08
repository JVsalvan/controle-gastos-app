import { type SQLiteDatabase } from 'expo-sqlite';

export type TransactionLocal = {
  id?: number;
  remote_id?: number;
  description: string;
  amount_cents: number;
  category_id: number;
  date: string;
  type: 'income' | 'expense';
  note?: string;
  sync_status?: 'synced' | 'pending';
};

export const transactionsRepo = (db: SQLiteDatabase) => ({
  saveAll: async (transactions: TransactionLocal[]) => {
    await db.runAsync("DELETE FROM transactions_local WHERE sync_status = 'synced'");
    for (const t of transactions) {
      await db.runAsync(
        'INSERT INTO transactions_local (remote_id, description, amount_cents, category_id, date, type, note, sync_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [t.remote_id || null, t.description, t.amount_cents, t.category_id, t.date, t.type, t.note || null, 'synced']
      );
    }
  },

  getAll: async (): Promise<TransactionLocal[]> => {
    return await db.getAllAsync<TransactionLocal>('SELECT * FROM transactions_local ORDER BY date DESC');
  },

  getTotalsByMonth: async (month: string) => {
    return await db.getAllAsync<{ category_id: number; total: number; type: string }>(
      "SELECT category_id, SUM(amount_cents) as total, type FROM transactions_local WHERE strftime('%Y-%m', date) = ? GROUP BY category_id, type",
      [month]
    );
  }
});
