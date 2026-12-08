import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { prefsStorage, Prefs } from '../../storage/prefs';
import { PickerField } from '../../components/PickerField';
import { SwitchField } from '../../components/SwitchField';
import { Button } from '../../components/Button';
import { useTheme } from '../../hooks/useTheme';

export default function ConfigScreen() {
  const db = useSQLiteContext();
  const { colors, theme, setTheme } = useTheme();
  const [prefs, setPrefs] = useState<Prefs | null>(null);

  useEffect(() => {
    prefsStorage.getPrefs().then(setPrefs);
  }, []);

  const updatePref = async (key: keyof Prefs, value: any) => {
    if (!prefs) return;
    const newPrefs = { ...prefs, [key]: value };
    setPrefs(newPrefs);
    await prefsStorage.savePrefs(newPrefs);
    
    if (key === 'theme') {
      setTheme(value);
    }
  };

  const handleClearCache = () => {
    Alert.alert('Limpar Cache', 'Deseja excluir todas as transações salvas localmente?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Limpar',
        style: 'destructive',
        onPress: async () => {
          await db.runAsync('DELETE FROM transactions_local');
          Alert.alert('Sucesso', 'Cache local limpo!');
        },
      },
    ]);
  };

  if (!prefs) return null;

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Preferências</Text>
      
      <SwitchField
        label="Tema Escuro"
        value={prefs.theme === 'dark'}
        onValueChange={(v) => updatePref('theme', v ? 'dark' : 'light')}
        valueLabel={prefs.theme === 'dark' ? 'Ativado' : 'Desativado'}
      />

      <PickerField
        label="Moeda"
        selectedValue={prefs.currency}
        onValueChange={(v) => updatePref('currency', v)}
        options={[
          { label: 'Real (R$)', value: 'BRL' },
          { label: 'Dólar ($)', value: 'USD' },
          { label: 'Euro (€)', value: 'EUR' },
        ]}
      />

      <PickerField
        label="Filtro padrão"
        selectedValue={prefs.defaultFilter}
        onValueChange={(v) => updatePref('defaultFilter', v)}
        options={[
          { label: 'Todas', value: 'all' },
          { label: 'Receitas', value: 'income' },
          { label: 'Despesas', value: 'expense' },
        ]}
      />

      <View style={[styles.dangerZone, { borderTopColor: colors.danger, backgroundColor: colors.background }]}>
        <Text style={styles.dangerTitle}>Zona de Perigo</Text>
        <Button title="Limpar Cache Local" type="danger" onPress={handleClearCache} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#F2F2F7',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#333',
  },
  dangerZone: {
    marginTop: 40,
    borderTopWidth: 1,
    borderTopColor: '#DDD',
    paddingTop: 24,
  },
  dangerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF3B30',
    marginBottom: 16,
  },
});
