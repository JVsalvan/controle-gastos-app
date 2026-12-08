import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatCurrency } from '../utils/money';
import { useTheme } from '../hooks/useTheme';

interface BalanceCardProps {
  income: number;
  expenses: number;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({ income, expenses }) => {
  const { colors } = useTheme();
  const balance = income - expenses;

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <View style={styles.row}>
        <View style={styles.item}>
          <Text style={[styles.label, { color: colors.muted }]}>Receitas</Text>
          <Text style={[styles.value, { color: colors.income }]}>{formatCurrency(income)}</Text>
        </View>
        <View style={styles.item}>
          <Text style={[styles.label, { color: colors.muted }]}>Despesas</Text>
          <Text style={[styles.value, { color: colors.expense }]}>{formatCurrency(expenses)}</Text>
        </View>
      </View>
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <Text style={[styles.footerLabel, { color: colors.text }]}>Saldo do mês</Text>
        <Text style={[styles.footerValue, { color: balance < 0 ? colors.expense : colors.income }]}>
          {formatCurrency(balance)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  item: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    marginBottom: 4,
  },
  value: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  footer: {
    borderTopWidth: 1,
    paddingTop: 12,
    alignItems: 'center',
  },
  footerLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  footerValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});
