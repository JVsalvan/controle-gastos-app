import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme as useDeviceColorScheme } from 'react-native';
import { prefsStorage } from '../storage/prefs';
import { Colors } from '../theme/colors';

type ThemeContextType = {
  theme: 'light' | 'dark';
  colors: typeof Colors.light;
  isDark: boolean;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const deviceColorScheme = useDeviceColorScheme();
  const [theme, setThemeState] = useState<'light' | 'dark'>(deviceColorScheme === 'dark' ? 'dark' : 'light');

  useEffect(() => {
    prefsStorage.getPrefs().then((prefs) => {
      if (prefs && prefs.theme) {
        setThemeState(prefs.theme);
      }
    });
  }, []);

  const setTheme = async (newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
    const currentPrefs = await prefsStorage.getPrefs();
    await prefsStorage.savePrefs({ ...currentPrefs, theme: newTheme });
  };

  const toggleTheme = async () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    await setTheme(newTheme);
  };

  const colors = theme === 'dark' ? Colors.dark : Colors.light;
  const isDark = theme === 'dark';

  return React.createElement(
    ThemeContext.Provider,
    { value: { theme, colors, isDark, setTheme, toggleTheme } },
    children
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
