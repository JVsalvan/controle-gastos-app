import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Picker, PickerProps } from '@react-native-picker/picker';
import { useTheme } from '../hooks/useTheme';

interface PickerFieldProps extends PickerProps {
  label: string;
  error?: string | null;
  options: { label: string; value: string | number }[];
}

export const PickerField: React.FC<PickerFieldProps> = ({ label, error, options, ...props }) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View style={[
        styles.pickerContainer, 
        { 
          backgroundColor: colors.card, 
          borderColor: error ? colors.danger : colors.border 
        }
      ]}>
        <Picker 
          {...props}
          dropdownIconColor={colors.text}
          style={{ color: colors.text }}
        >
          <Picker.Item label="Selecione..." value="" color={colors.muted} />
          {options.map((opt) => (
            <Picker.Item key={opt.value} label={opt.label} value={opt.value} color={colors.text} />
          ))}
        </Picker>
      </View>
      {error ? <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text> : null}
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
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
  },
});
