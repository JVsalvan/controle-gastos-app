import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Text,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { BalanceCard } from '../../components/BalanceCard';
import { TransactionItem } from '../../components/TransactionItem';
import { ErrorState } from '../../components/ErrorState';
import { EmptyState } from '../../components/EmptyState';
import { transactionsRepo } from '../../db/transactionsRepo';
import { prefsStorage } from '../../storage/prefs';
import { useTheme } from '../../hooks/useTheme';

type Transaction = {
  id: number;
  description: string;
  amount: number;
  categoryId: number;
  date: string;
  type: 'income' | 'expense';
  note?: string;
};

export default function IndexScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    prefsStorage.getPrefs().then((p) => setFilter(p.defaultFilter));
  }, []);

  const {
    data: transactions = [],
    isLoading,
    isRefetching,
    error,
    refetch
  } = useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      try {
        const response = await api.get<Transaction[]>('/transactions');
        const data = response.data;
        setIsOffline(false);

        // Atualizar cache local
        const repo = transactionsRepo(db);
        await repo.saveAll(
          data.map((t) => ({
            remote_id: t.id,
            description: t.description,
            amount_cents: Math.round(t.amount * 100),
            category_id: t.categoryId,
            date: t.date,
            type: t.type,
            note: t.note,
          }))
        );
        return data;
      } catch (err) {
        // Fallback offline
        const repo = transactionsRepo(db);
        const localData = await repo.getAll();
        if (localData.length > 0) {
          setIsOffline(true);
          return localData.map((t) => ({
            id: t.remote_id || 0,
            description: t.description,
            amount: t.amount_cents / 100,
            categoryId: t.category_id,
            date: t.date,
            type: t.type,
            note: t.note,
          })) as Transaction[];
        }
        throw err;
      }
    },
  });

  const filteredTransactions = useMemo(() => {
    if (filter === 'all') return transactions;
    return transactions.filter((t) => t.type === filter);
  }, [transactions, filter]);

  const totals = useMemo(() => {
    return transactions.reduce(
      (acc, curr) => {
        const amountCents = Math.round(curr.amount * 100);
        if (curr.type === 'income') acc.income += amountCents;
        else acc.expenses += amountCents;
        return acc;
      },
      { income: 0, expenses: 0 }
    );
  }, [transactions]);

  const handleTransactionPress = (id: number) => {
    router.push(`/transacao/${id}`);
  };

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  if (error) {
    return <ErrorState message="Erro ao carregar transações. Verifique sua conexão." onRetry={() => refetch()} />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filteredTransactions}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={
          <>
            {isOffline && (
              <View style={styles.offlineWarning}>
                <Text style={styles.offlineText}>Modo offline - Exibindo cache local</Text>
              </View>
            )}
            <BalanceCard income={totals.income} expenses={totals.expenses} />
            <View style={styles.filterContainer}>
              {(['all', 'income', 'expense'] as const).map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[
                    styles.filterButton, 
                    { backgroundColor: colors.card },
                    filter === f && { backgroundColor: colors.tint }
                  ]}
                  onPress={() => setFilter(f)}
                >
                  <Text style={[
                    styles.filterText, 
                    { color: colors.text },
                    filter === f && styles.filterTextActive
                  ]}>
                    {f === 'all' ? 'Todas' : f === 'income' ? 'Receitas' : 'Despesas'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        }
        renderItem={({ item }) => (
          <TransactionItem transaction={item} onPress={handleTransactionPress} />
        )}
        ListEmptyComponent={<EmptyState message="Nenhuma transação encontrada." />}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterText: {
    fontSize: 14,
  },
  filterTextActive: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  offlineWarning: {
    backgroundColor: '#FFCC00',
    padding: 8,
    borderRadius: 8,
    marginTop: 16,
    alignItems: 'center',
  },
  offlineText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
