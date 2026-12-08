import { Stack } from "expo-router";
import { SQLiteProvider } from 'expo-sqlite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initializeDatabase } from '../db/schema';
import { ThemeProvider } from '../hooks/useTheme';

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SQLiteProvider databaseName="gastos.db" onInit={initializeDatabase}>
        <ThemeProvider>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="transacao/[id]" options={{ title: 'Detalhes' }} />
          </Stack>
        </ThemeProvider>
      </SQLiteProvider>
    </QueryClientProvider>
  );
}
