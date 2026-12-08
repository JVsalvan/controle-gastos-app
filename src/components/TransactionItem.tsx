import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { formatCurrency } from '../utils/money';
import { formatDateToDisplay } from '../utils/dates';
import { useTheme } from '../hooks/useTheme';

interface TransactionItemProps {
  transaction: {
    id: number;
    description: string;
    amount: number; // API amount (reais)
    date: string; // YYYY-MM-DD
    type: 'income' | 'expense';
  };
  onPress: (id: number) => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({ transaction, onPress }) => {
  const { colors } = useTheme();
  const amountCents = Math.round(transaction.amount * 100);

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: colors.card, borderBottomColor: colors.border }]} 
      onPress={() => onPress(transaction.id)}
    >
      <View style={styles.info}>
        <Text style={[styles.description, { color: colors.text }]}>{transaction.description}</Text>
        <Text style={[styles.date, { color: colors.muted }]}>{formatDateToDisplay(transaction.date)}</Text>
      </View>
      <Text style={[
        styles.amount, 
        { color: transaction.type === 'income' ? colors.income : colors.expense }
      ]}>
        {transaction.type === 'income' ? '+' : '-'} {formatCurrency(amountCents)}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  info: {
    flex: 1,
  },
  description: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
