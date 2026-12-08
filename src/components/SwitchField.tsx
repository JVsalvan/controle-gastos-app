import React from 'react';
import { View, Text, Switch, StyleSheet, SwitchProps } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface SwitchFieldProps extends SwitchProps {
  label: string;
  valueLabel: string;
}

export const SwitchField: React.FC<SwitchFieldProps> = ({ label, valueLabel, ...props }) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View style={styles.row}>
        <Switch 
          {...props} 
          trackColor={{ false: colors.border, true: colors.tint }}
          thumbColor={props.value ? '#FFF' : '#F4F3F4'}
        />
        <Text style={[styles.valueLabel, { color: colors.text }]}>{valueLabel}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  valueLabel: {
    fontSize: 16,
  },
});
