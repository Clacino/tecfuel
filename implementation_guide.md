# Guia de Implementação - Sistema Multi-Usuário FuelTracker

## Status Atual

✅ **Backend 100% Implementado**
- Schema do banco de dados
- APIs tRPC completas
- Segurança e validação
- Multi-tenancy funcional

⏳ **Frontend Pendente**
- Integração com APIs
- Telas de autenticação
- Sincronização de dados
- Gestão de usuários

---

## Arquitetura Implementada

### Banco de Dados

```
companies (empresas)
├── id (UUID)
├── name
└── timestamps

users (usuários)
├── id (UUID)
├── email (unique)
├── passwordHash (bcrypt)
├── name
└── timestamps

company_members (vínculo usuário-empresa)
├── id (UUID)
├── companyId → companies.id
├── userId → users.id
├── role (admin|member|viewer)
└── joinedAt

assets (ativos/veículos)
├── id (UUID)
├── companyId → companies.id
├── name, code, type, brand, model, year, plate, serialNumber, notes
├── createdBy → users.id
└── timestamps

measurements (medições)
├── id (UUID)
├── assetId → assets.id
├── kilometers, liters, consumption, usedTecfuel, notes
├── createdBy → users.id
└── timestamp

settings (configurações por empresa)
├── id (UUID)
├── companyId → companies.id (unique)
├── historicalAverage, useHistoricalComparison, unit
└── updatedAt

invites (convites pendentes)
├── id (UUID)
├── companyId → companies.id
├── email, role, token (unique)
├── invitedBy → users.id
├── expiresAt, acceptedAt
└── createdAt
```

### APIs tRPC Disponíveis

#### Autenticação (`customAuth.*`)

```typescript
// Cadastro
trpc.customAuth.signup.mutate({
  name: "João Silva",
  email: "joao@empresa.com",
  password: "senha123",
  companyName: "Transportadora ABC"
})
// Retorna: { user: { id, name, email }, company: { id, name } }

// Login
trpc.customAuth.login.mutate({
  email: "joao@empresa.com",
  password: "senha123"
})
// Retorna: { user: { id, name, email }, company: { id, name, role } }
```

#### Ativos (`assets.*`)

```typescript
// Listar ativos da empresa
trpc.assets.list.query({ companyId: "..." })

// Criar ativo
trpc.assets.create.mutate({
  companyId: "...",
  name: "Caminhão 01",
  code: "CAM001",
  type: "vehicle",
  brand: "Mercedes",
  model: "Actros",
  year: 2022,
  plate: "ABC-1234",
  createdBy: userId
})

// Atualizar ativo
trpc.assets.update.mutate({
  id: "...",
  name: "Caminhão 01 - Atualizado"
})

// Deletar ativo
trpc.assets.delete.mutate({ id: "..." })
```

#### Medições (`measurements.*`)

```typescript
// Listar todas as medições da empresa
trpc.measurements.list.query({ companyId: "..." })

// Listar medições de um ativo específico
trpc.measurements.list.query({ companyId: "...", assetId: "..." })

// Criar medição
trpc.measurements.create.mutate({
  assetId: "...",
  kilometers: 150.5,
  liters: 12.3,
  consumption: 12.24,
  usedTecfuel: true,
  notes: "Abastecimento completo",
  createdBy: userId
})

// Deletar medição
trpc.measurements.delete.mutate({ id: "..." })
```

#### Configurações (`settings.*`)

```typescript
// Obter configurações da empresa
trpc.settings.get.query({ companyId: "..." })

// Atualizar configurações
trpc.settings.update.mutate({
  companyId: "...",
  historicalAverage: 10.5,
  useHistoricalComparison: true,
  unit: "km/l"
})
```

#### Usuários (`users.*`)

```typescript
// Listar usuários da empresa
trpc.users.list.query({ companyId: "..." })
// Retorna: [{ id, userId, role, joinedAt, userName, userEmail }, ...]

// Convidar usuário
trpc.users.invite.mutate({
  companyId: "...",
  email: "novo@usuario.com",
  role: "member",
  invitedBy: userId
})
// Retorna: { success: true, inviteId, token }

// Remover usuário
trpc.users.remove.mutate({
  companyId: "...",
  userId: "..."
})
```

---

## Passo a Passo para Implementação Frontend

### 1. Criar Hook de Autenticação Customizado

Criar `hooks/use-custom-auth.ts`:

```typescript
import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { trpc } from '@/lib/trpc';

interface AuthState {
  user: { id: string; name: string; email: string } | null;
  company: { id: string; name: string; role: string } | null;
  isAuthenticated: boolean;
  loading: boolean;
  
  signup: (data: { name: string; email: string; password: string; companyName: string }) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loadSession: () => Promise<void>;
}

export const useCustomAuth = create<AuthState>((set) => ({
  user: null,
  company: null,
  isAuthenticated: false,
  loading: true,

  signup: async (data) => {
    const result = await trpc.customAuth.signup.mutate(data);
    await SecureStore.setItemAsync('userId', result.user.id);
    await SecureStore.setItemAsync('companyId', result.company.id);
    set({
      user: result.user,
      company: { ...result.company, role: 'admin' },
      isAuthenticated: true,
    });
  },

  login: async (email, password) => {
    const result = await trpc.customAuth.login.mutate({ email, password });
    await SecureStore.setItemAsync('userId', result.user.id);
    await SecureStore.setItemAsync('companyId', result.company.id);
    set({
      user: result.user,
      company: result.company,
      isAuthenticated: true,
    });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('userId');
    await SecureStore.deleteItemAsync('companyId');
    set({ user: null, company: null, isAuthenticated: false });
  },

  loadSession: async () => {
    try {
      const userId = await SecureStore.getItemAsync('userId');
      const companyId = await SecureStore.getItemAsync('companyId');
      
      if (userId && companyId) {
        // Buscar dados atualizados do servidor
        // Por enquanto, apenas marcar como autenticado
        set({ isAuthenticated: true, loading: false });
      } else {
        set({ loading: false });
      }
    } catch {
      set({ loading: false });
    }
  },
}));
```

### 2. Atualizar Tela de Cadastro

Criar `app/signup.tsx`:

```typescript
import { useState } from 'react';
import { View, Text, TextInput, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useCustomAuth } from '@/hooks/use-custom-auth';

export default function SignupScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signup } = useCustomAuth();

  const handleSignup = async () => {
    if (!name || !email || !password || !companyName) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    setLoading(true);
    try {
      await signup({ name, email, password, companyName });
      router.replace('/assets');
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao cadastrar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-6">
      <View className="flex-1 justify-center gap-4">
        <Text className="text-3xl font-bold text-foreground text-center mb-8">
          Criar Conta
        </Text>

        <TextInput
          className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
          placeholder="Nome completo"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        <TextInput
          className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
          placeholder="E-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
          placeholder="Senha (mínimo 6 caracteres)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TextInput
          className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
          placeholder="Nome da empresa"
          value={companyName}
          onChangeText={setCompanyName}
        />

        <Pressable
          className="bg-primary rounded-lg py-4 mt-4"
          onPress={handleSignup}
          disabled={loading}
          style={({ pressed }) => [pressed && { opacity: 0.8 }]}
        >
          <Text className="text-background font-semibold text-center text-lg">
            {loading ? 'Cadastrando...' : 'Cadastrar'}
          </Text>
        </Pressable>

        <Pressable onPress={() => router.back()}>
          <Text className="text-primary text-center mt-4">
            Já tem conta? Fazer login
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
```

### 3. Atualizar Tela de Login

Modificar `app/login.tsx`:

```typescript
import { useState } from 'react';
import { View, Text, TextInput, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useCustomAuth } from '@/hooks/use-custom-auth';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useCustomAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erro', 'Preencha e-mail e senha');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      router.replace('/assets');
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'E-mail ou senha incorretos');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-6">
      <View className="flex-1 justify-center gap-4">
        <Text className="text-3xl font-bold text-foreground text-center mb-8">
          FuelTracker
        </Text>

        <TextInput
          className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
          placeholder="E-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
          placeholder="Senha"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Pressable
          className="bg-primary rounded-lg py-4 mt-4"
          onPress={handleLogin}
          disabled={loading}
          style={({ pressed }) => [pressed && { opacity: 0.8 }]}
        >
          <Text className="text-background font-semibold text-center text-lg">
            {loading ? 'Entrando...' : 'Entrar'}
          </Text>
        </Pressable>

        <Pressable onPress={() => router.push('/signup')}>
          <Text className="text-primary text-center mt-4">
            Não tem conta? Cadastre-se
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
```

### 4. Atualizar Contexto para Sincronização

Modificar `lib/fuel-context-multi.tsx` para usar APIs:

```typescript
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { trpc } from '@/lib/trpc';
import { useCustomAuth } from '@/hooks/use-custom-auth';
import type { Asset, Measurement, Settings } from '@/lib/types';

interface FuelContextType {
  // ... tipos existentes ...
  syncStatus: 'idle' | 'syncing' | 'error';
  lastSync: Date | null;
  sync: () => Promise<void>;
}

export const FuelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { company, isAuthenticated } = useCustomAuth();
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'error'>('idle');
  const [lastSync, setLastSync] = useState<Date | null>(null);

  // Sincronizar dados do servidor
  const sync = async () => {
    if (!company?.id || !isAuthenticated) return;

    setSyncStatus('syncing');
    try {
      // Buscar dados do servidor
      const [serverAssets, serverMeasurements, serverSettings] = await Promise.all([
        trpc.assets.list.query({ companyId: company.id }),
        trpc.measurements.list.query({ companyId: company.id }),
        trpc.settings.get.query({ companyId: company.id }),
      ]);

      // Atualizar estado local
      setAssets(serverAssets);
      setMeasurements(serverMeasurements);
      if (serverSettings) setSettings(serverSettings);

      // Salvar no AsyncStorage como cache
      await AsyncStorage.setItem('assets', JSON.stringify(serverAssets));
      await AsyncStorage.setItem('measurements', JSON.stringify(serverMeasurements));

      setLastSync(new Date());
      setSyncStatus('idle');
    } catch (error) {
      console.error('Sync error:', error);
      setSyncStatus('error');
    }
  };

  // Sincronizar automaticamente a cada 30 segundos
  useEffect(() => {
    if (!isAuthenticated) return;

    sync(); // Sincronização inicial
    const interval = setInterval(sync, 30000); // 30s

    return () => clearInterval(interval);
  }, [isAuthenticated, company?.id]);

  // Ao criar ativo, enviar para servidor
  const addAsset = async (asset: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newAsset = await trpc.assets.create.mutate({
        ...asset,
        companyId: company!.id,
        createdBy: user!.id,
      });
      setAssets(prev => [newAsset, ...prev]);
      await sync(); // Resincronizar
    } catch (error) {
      console.error('Error adding asset:', error);
      throw error;
    }
  };

  // ... implementar outras funções similares ...

  return (
    <FuelContext.Provider value={{ ..., syncStatus, lastSync, sync }}>
      {children}
    </FuelContext.Provider>
  );
};
```

### 5. Adicionar Indicador de Sincronização

Criar `components/sync-indicator.tsx`:

```typescript
import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { IconSymbol } from './ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useFuel } from '@/lib/fuel-context-multi';

export function SyncIndicator() {
  const colors = useColors();
  const { syncStatus, lastSync, sync } = useFuel();

  if (syncStatus === 'syncing') {
    return (
      <View className="flex-row items-center gap-2 px-3 py-2 bg-surface rounded-full">
        <ActivityIndicator size="small" color={colors.primary} />
        <Text className="text-xs text-muted">Sincronizando...</Text>
      </View>
    );
  }

  if (syncStatus === 'error') {
    return (
      <Pressable
        onPress={sync}
        className="flex-row items-center gap-2 px-3 py-2 bg-error/10 rounded-full"
      >
        <IconSymbol name="exclamationmark.triangle" size={16} color={colors.error} />
        <Text className="text-xs text-error">Erro - Tocar para tentar novamente</Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={sync}
      className="flex-row items-center gap-2 px-3 py-2 bg-surface rounded-full"
    >
      <IconSymbol name="checkmark.circle" size={16} color={colors.success} />
      <Text className="text-xs text-muted">
        {lastSync ? `Sincronizado ${formatRelativeTime(lastSync)}` : 'Sincronizado'}
      </Text>
    </Pressable>
  );
}

function formatRelativeTime(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'agora';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `há ${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return `há ${hours}h`;
}
```

### 6. Criar Tela de Gestão de Usuários

Criar `app/manage-users.tsx`:

```typescript
import { useState, useEffect } from 'react';
import { View, Text, FlatList, Pressable, Alert, TextInput } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useCustomAuth } from '@/hooks/use-custom-auth';
import { trpc } from '@/lib/trpc';

export default function ManageUsersScreen() {
  const colors = useColors();
  const { company, user } = useCustomAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);

  const loadUsers = async () => {
    if (!company?.id) return;
    try {
      const data = await trpc.users.list.query({ companyId: company.id });
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [company?.id]);

  const handleInvite = async () => {
    if (!inviteEmail || !company?.id || !user?.id) return;

    setInviting(true);
    try {
      await trpc.users.invite.mutate({
        companyId: company.id,
        email: inviteEmail,
        role: 'member',
        invitedBy: user.id,
      });
      Alert.alert('Sucesso', `Convite enviado para ${inviteEmail}`);
      setInviteEmail('');
      loadUsers();
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao enviar convite');
    } finally {
      setInviting(false);
    }
  };

  const handleRemoveUser = async (userId: string, userName: string) => {
    Alert.alert(
      'Remover Usuário',
      `Deseja remover ${userName} da empresa?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await trpc.users.remove.mutate({ companyId: company!.id, userId });
              loadUsers();
            } catch (error: any) {
              Alert.alert('Erro', error.message || 'Erro ao remover usuário');
            }
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer className="p-6">
      <View className="flex-row items-center justify-between mb-6">
        <Pressable onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
        </Pressable>
        <Text className="text-2xl font-bold text-foreground">Usuários</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Formulário de convite */}
      <View className="bg-surface rounded-lg p-4 mb-6">
        <Text className="text-lg font-semibold text-foreground mb-3">
          Convidar Novo Usuário
        </Text>
        <View className="flex-row gap-2">
          <TextInput
            className="flex-1 bg-background border border-border rounded-lg px-4 py-3 text-foreground"
            placeholder="E-mail do usuário"
            value={inviteEmail}
            onChangeText={setInviteEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Pressable
            className="bg-primary rounded-lg px-6 justify-center"
            onPress={handleInvite}
            disabled={inviting || !inviteEmail}
            style={({ pressed }) => [pressed && { opacity: 0.8 }]}
          >
            <Text className="text-background font-semibold">
              {inviting ? '...' : 'Convidar'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Lista de usuários */}
      <Text className="text-lg font-semibold text-foreground mb-3">
        Membros da Empresa ({users.length})
      </Text>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View className="bg-surface rounded-lg p-4 mb-3 flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-base font-semibold text-foreground">
                {item.userName}
              </Text>
              <Text className="text-sm text-muted">{item.userEmail}</Text>
              <View className="flex-row items-center gap-2 mt-1">
                <View className="bg-primary/20 rounded px-2 py-1">
                  <Text className="text-xs text-primary font-medium">
                    {item.role === 'admin' ? 'Administrador' : 'Membro'}
                  </Text>
                </View>
                <Text className="text-xs text-muted">
                  Desde {new Date(item.joinedAt).toLocaleDateString()}
                </Text>
              </View>
            </View>

            {item.userId !== user?.id && company?.role === 'admin' && (
              <Pressable
                onPress={() => handleRemoveUser(item.userId, item.userName)}
                className="ml-4"
              >
                <IconSymbol name="trash" size={20} color={colors.error} />
              </Pressable>
            )}
          </View>
        )}
        ListEmptyComponent={
          <Text className="text-center text-muted py-8">
            Nenhum usuário encontrado
          </Text>
        }
      />
    </ScreenContainer>
  );
}
```

### 7. Adicionar Link para Gestão de Usuários

Atualizar `app/(tabs)/settings.tsx`:

```typescript
// Adicionar botão na seção de conta
<Pressable
  onPress={() => router.push('/manage-users')}
  className="flex-row items-center justify-between py-4 border-b border-border"
>
  <View className="flex-row items-center gap-3">
    <IconSymbol name="person.2" size={20} color={colors.foreground} />
    <Text className="text-base text-foreground">Gerenciar Usuários</Text>
  </View>
  <IconSymbol name="chevron.right" size={20} color={colors.muted} />
</Pressable>
```

---

## Testando as APIs

### Via Expo App (Recomendado)

1. Instale o Expo Go no celular
2. Escaneie o QR code do projeto
3. Use as telas implementadas para testar

### Via cURL (Teste Direto)

```bash
# Cadastro
curl -X POST https://3000-i8c3cb0bbk8idtbzzljts-d2411174.us1.manus.computer/api/trpc/customAuth.signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@teste.com",
    "password": "senha123",
    "companyName": "Empresa Teste"
  }'

# Login
curl -X POST https://3000-i8c3cb0bbk8idtbzzljts-d2411174.us1.manus.computer/api/trpc/customAuth.login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@teste.com",
    "password": "senha123"
  }'
```

---

## Checklist de Implementação

- [ ] Criar `hooks/use-custom-auth.ts`
- [ ] Criar `app/signup.tsx`
- [ ] Atualizar `app/login.tsx`
- [ ] Atualizar `lib/fuel-context-multi.tsx` para usar APIs
- [ ] Criar `components/sync-indicator.tsx`
- [ ] Adicionar `<SyncIndicator />` nos headers das telas
- [ ] Criar `app/manage-users.tsx`
- [ ] Adicionar link para gestão de usuários em settings
- [ ] Atualizar `components/auth-guard.tsx` para usar `useCustomAuth`
- [ ] Testar fluxo completo: cadastro → login → criar ativo → criar medição
- [ ] Testar com múltiplos usuários na mesma empresa
- [ ] Testar sincronização em tempo real
- [ ] Validar modo offline e reconexão

---

## Próximos Passos

1. **Implementar frontend** seguindo este guia
2. **Testar com múltiplos usuários** na mesma empresa
3. **Adicionar notificações push** quando dados são atualizados
4. **Implementar WebSockets** para sincronização em tempo real (opcional)
5. **Adicionar logs de auditoria** para rastrear quem fez o quê

---

## Suporte

- Documentação das APIs: Veja `server/routers.ts`
- Schema do banco: Veja `drizzle/schema.ts`
- Funções de banco: Veja `server/db.ts`
- Arquitetura: Veja `design-multi-user.md`
