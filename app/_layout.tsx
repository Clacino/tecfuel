import '@/global.css';
import { useState, useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, Text } from 'react-native';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { ThemeProvider } from '@/lib/theme-provider';
import { FuelProvider } from '@/lib/fuel-context-multi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { trpc, createTRPCClient } from '@/lib/trpc';
import { useCustomAuth } from '@/hooks/use-custom-auth';
import { ErrorBoundary } from '@/components/error-boundary';

function AppContent() {
  const { loading } = useCustomAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={{ color: '#fff', marginTop: 16 }}>Carregando...</Text>
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}

export default function RootLayout() {
  useFrameworkReady();

  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        staleTime: 5 * 60 * 1000, // 5 minutos
      },
    },
  }));
  const [trpcClient] = useState(() => createTRPCClient());

  // Carregar sessão do Supabase na inicialização - apenas uma vez
  useEffect(() => {
    let mounted = true;
    const loadSessionAsync = async () => {
      try {
        if (mounted) {
          await useCustomAuth.getState().loadSession();
        }
      } catch (error) {
        console.error('Failed to load session:', error);
      }
    };
    loadSessionAsync();
    return () => { mounted = false; };
  }, []);

  return (
    <ErrorBoundary>
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <FuelProvider>
              <AppContent />
            </FuelProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </trpc.Provider>
    </ErrorBoundary>
  );
}
