import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Modal, TextInput, Alert } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { transactionsRepo } from '../../db/transactionsRepo';
import { limitsRepo } from '../../db/limitsRepo';
import { CategoryBar } from '../../components/CategoryBar';
import { Button } from '../../components/Button';
import { getCurrentMonth } from '../../utils/dates';
import { useTheme } from '../../hooks/useTheme';

type Category = { id: number; name: string };
type SummaryItem = {
  category_id: number;
  categoryName: string;
  total: number;
  limit: number;
};

export default function ResumoScreen() {
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [newLimit, setNewLimit] = useState('');

  const { data: summary = [], refetch } = useQuery({
    queryKey: ['summary', getCurrentMonth()],
    queryFn: async () => {
      const catRes = await api.get('/categories');
      const cats: Category[] = catRes.data;

      const repo = transactionsRepo(db);
      const limitR = limitsRepo(db);

      const month = getCurrentMonth();
      const totals = await repo.getTotalsByMonth(month);
      const limits = await limitR.getLimits();

      return cats
        .map((cat) => {
          const total = totals.find((t) => t.category_id === cat.id && t.type === 'expense')?.total || 0;
          const limit = limits.find((l) => l.category_id === cat.id)?.limit_cents || 0;
          return {
            category_id: cat.id,
            categoryName: cat.name,
            total,
            limit,
          };
        })
        .filter((item) => item.total > 0 || item.limit > 0);
    },
  });

  useFocusEffect(
    React.useCallback(() => {
      refetch();
    }, [refetch])
  );

  const handleOpenLimitModal = (item: SummaryItem) => {
    setSelectedCategory({ id: item.category_id, name: item.categoryName });
    setNewLimit((item.limit / 100).toFixed(2).replace('.', ','));
    setModalVisible(true);
  };

  const handleSaveLimit = async () => {
    if (!selectedCategory) return;
    const value = parseFloat(newLimit.replace(',', '.'));
    if (isNaN(value)) return Alert.alert('Erro', 'Valor inválido');

    const limitR = limitsRepo(db);
    await limitR.setLimit(selectedCategory.id, Math.round(value * 100));
    setModalVisible(false);
    refetch();
  };

  return (
    <ScrollView 
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
    >
      <Text style={[styles.title, { color: colors.text }]}>Gastos por Categoria ({getCurrentMonth()})</Text>
      {summary.length === 0 ? (
        <Text style={[styles.empty, { color: colors.muted }]}>Nenhum gasto ou limite definido para este mês.</Text>
      ) : (
        summary.map((item) => (
          <View key={item.category_id}>
            <CategoryBar
              categoryName={item.categoryName}
              currentCents={item.total}
              limitCents={item.limit}
            />
            <Button
              title="Definir Limite"
              type="secondary"
              onPress={() => handleOpenLimitModal(item)}
              style={styles.limitButton}
            />
          </View>
        ))
      )}

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Definir Limite: {selectedCategory?.name}</Text>
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              value={newLimit}
              onChangeText={setNewLimit}
              keyboardType="numeric"
              placeholder="0,00"
              placeholderTextColor={colors.muted}
            />
            <Button title="Salvar" onPress={handleSaveLimit} />
            <Button title="Cancelar" type="secondary" onPress={() => setModalVisible(false)} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  empty: {
    textAlign: 'center',
    marginTop: 40,
  },
  limitButton: {
    height: 32,
    marginTop: -12,
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    padding: 20,
    borderRadius: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    fontSize: 18,
  },
});
