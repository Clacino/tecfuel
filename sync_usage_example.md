# Exemplo de Uso do Hook de Sincronização

Este documento mostra como usar o hook `useSync` e o componente `SyncIndicator` para adicionar sincronização automática em qualquer tela do aplicativo.

## Exemplo Básico

```tsx
import { useSync } from "@/hooks/use-sync";
import { SyncIndicator } from "@/components/sync-indicator";
import { trpc } from "@/lib/trpc";

export default function MyScreen() {
  // Hook de sincronização
  const { status, lastSyncTime, sync } = useSync({
    interval: 30000, // 30 segundos
    onSync: async () => {
      // Buscar dados do servidor
      const assets = await trpc.assets.list.query();
      const measurements = await trpc.measurements.list.query();
      
      // Atualizar estado local
      // ... código para atualizar AsyncStorage ou contexto
    },
    autoStart: true, // Inicia automaticamente
    pauseOnBackground: true, // Pausa quando app está em background
  });

  return (
    <View>
      {/* Indicador de sincronização no header */}
      <View className="flex-row items-center justify-between p-4">
        <Text className="text-xl font-bold">Meus Ativos</Text>
        <SyncIndicator 
          status={status}
          lastSyncTime={lastSyncTime}
          onSync={sync}
        />
      </View>

      {/* Conteúdo da tela */}
      <FlatList
        data={assets}
        renderItem={renderAsset}
        // Pull-to-refresh
        refreshing={status === "syncing"}
        onRefresh={sync}
      />
    </View>
  );
}
```

## Exemplo com Contexto Global

Para sincronizar dados globalmente, você pode adicionar o hook no contexto principal:

```tsx
// lib/fuel-context-multi.tsx

import { useSync } from "@/hooks/use-sync";

export function FuelProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuthBackend();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);

  // Sincronização automática
  const { status, lastSyncTime, sync } = useSync({
    interval: 30000,
    onSync: async () => {
      if (!user?.companyId) return;

      // Buscar dados do servidor
      const serverAssets = await trpc.assets.list.query({ 
        companyId: user.companyId 
      });
      const serverMeasurements = await trpc.measurements.list.query({ 
        companyId: user.companyId 
      });

      // Atualizar estado local
      setAssets(serverAssets);
      setMeasurements(serverMeasurements);

      // Salvar no AsyncStorage como cache
      await AsyncStorage.setItem("assets", JSON.stringify(serverAssets));
      await AsyncStorage.setItem("measurements", JSON.stringify(serverMeasurements));
    },
    autoStart: !!user, // Só inicia se usuário estiver logado
  });

  return (
    <FuelContext.Provider value={{
      assets,
      measurements,
      syncStatus: status,
      lastSyncTime,
      manualSync: sync,
      // ... outros valores
    }}>
      {children}
    </FuelContext.Provider>
  );
}
```

## Indicador Compacto

Para usar o indicador em espaços menores:

```tsx
<SyncIndicator 
  status={status}
  lastSyncTime={lastSyncTime}
  onSync={sync}
  compact // Mostra apenas o ícone
/>
```

## Sincronização Manual

Para sincronizar apenas quando o usuário solicitar:

```tsx
const { status, sync } = useSync({
  onSync: async () => {
    // Lógica de sincronização
  },
  autoStart: false, // Não inicia automaticamente
});

// Botão para sincronizar
<Pressable onPress={sync}>
  <Text>Atualizar Dados</Text>
</Pressable>
```

## Tratamento de Erros

O hook já trata erros automaticamente, mas você pode acessar o erro:

```tsx
const { status, error } = useSync({
  onSync: async () => {
    // Pode lançar erro
    throw new Error("Falha na sincronização");
  },
});

// Mostrar erro na UI
{status === "error" && error && (
  <Text className="text-error">{error.message}</Text>
)}
```

## Boas Práticas

1. **Intervalo de Polling**: Use 30 segundos (30000ms) como padrão. Intervalos menores podem consumir muita bateria.

2. **Pause on Background**: Sempre use `pauseOnBackground: true` para economizar bateria.

3. **Sincronização Condicional**: Só inicie a sincronização se o usuário estiver autenticado.

4. **Cache Local**: Sempre mantenha uma cópia dos dados no AsyncStorage para modo offline.

5. **Pull-to-Refresh**: Integre com `FlatList` para permitir sincronização manual.

6. **Feedback Visual**: Use o `SyncIndicator` para mostrar o status ao usuário.

## Integração com APIs tRPC

Exemplo completo de sincronização com as APIs do backend:

```tsx
const { status, lastSyncTime, sync } = useSync({
  interval: 30000,
  onSync: async () => {
    const { user } = useAuthBackend();
    if (!user?.companyId) return;

    // Buscar ativos
    const assets = await trpc.assets.list.query({
      companyId: user.companyId,
    });

    // Buscar medições
    const measurements = await trpc.measurements.list.query({
      companyId: user.companyId,
    });

    // Buscar usuários (se for admin)
    if (user.role === "admin") {
      const users = await trpc.users.listCompanyUsers.query({
        companyId: user.companyId,
      });
      // Atualizar estado
    }

    // Atualizar AsyncStorage
    await AsyncStorage.multiSet([
      ["assets", JSON.stringify(assets)],
      ["measurements", JSON.stringify(measurements)],
    ]);
  },
  autoStart: true,
});
```
