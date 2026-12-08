import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface CategoryBarProps {
  categoryName: string;
  currentCents: number;
  limitCents: number;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({ categoryName, currentCents, limitCents }) => {
  const { colors } = useTheme();
  const percentage = limitCents > 0 ? Math.min((currentCents / limitCents) * 100, 100) : 0;
  const isOverLimit = currentCents > limitCents && limitCents > 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.name, { color: colors.text }]}>{categoryName}</Text>
        <Text style={[styles.values, { color: colors.muted }]}>
          R$ {(currentCents / 100).toFixed(2)} / R$ {(limitCents / 100).toFixed(2)}
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.progress,
            { width: `${percentage}%` },
            { backgroundColor: isOverLimit ? colors.expense : colors.income },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
  },
  values: {
    fontSize: 12,
  },
  track: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
  },
});
