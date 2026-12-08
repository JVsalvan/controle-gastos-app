import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFS_KEY = '@gastos:prefs';

export type Prefs = {
  theme: 'light' | 'dark';
  currency: string;
  defaultFilter: 'all' | 'income' | 'expense';
};

const defaultPrefs: Prefs = {
  theme: 'light',
  currency: 'BRL',
  defaultFilter: 'all',
};

export const prefsStorage = {
  getPrefs: async (): Promise<Prefs> => {
    try {
      const jsonValue = await AsyncStorage.getItem(PREFS_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : defaultPrefs;
    } catch (e) {
      return defaultPrefs;
    }
  },
  savePrefs: async (prefs: Prefs) => {
    try {
      const jsonValue = JSON.stringify(prefs);
      await AsyncStorage.setItem(PREFS_KEY, jsonValue);
    } catch (e) {
      console.error('Erro ao salvar preferências', e);
    }
  },
};
