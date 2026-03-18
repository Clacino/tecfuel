# FuelTracker - Arquitetura Multi-Usuário

## Visão Geral

Transformar o FuelTracker de um aplicativo local (AsyncStorage) para um sistema multi-usuário com backend, permitindo que múltiplos usuários de uma mesma empresa compartilhem acesso integral aos dados através de sincronização em nuvem.

## Modelo de Dados

### Hierarquia
```
Company (Empresa)
  ├── User 1 (admin)
  ├── User 2 (member)
  ├── User N (member)
  ├── Asset 1
  │   ├── Measurement 1 (criada por User 1)
  │   └── Measurement N (criada por User 2)
  └── Asset N
```

### Tabelas do Banco de Dados

#### `companies`
- `id` (UUID, PK)
- `name` (string, nome da empresa)
- `created_at` (timestamp)
- `updated_at` (timestamp)

#### `users`
- `id` (UUID, PK)
- `email` (string, unique)
- `password_hash` (string, bcrypt)
- `name` (string)
- `created_at` (timestamp)
- `updated_at` (timestamp)

#### `company_members`
- `id` (UUID, PK)
- `company_id` (UUID, FK → companies)
- `user_id` (UUID, FK → users)
- `role` (enum: 'admin', 'member', 'viewer')
- `joined_at` (timestamp)

**Roles**:
- `admin`: Pode gerenciar usuários, ativos e medições
- `member`: Pode criar/editar ativos e medições
- `viewer`: Apenas visualização (futuro)

#### `assets`
- `id` (UUID, PK)
- `company_id` (UUID, FK → companies) ← **MUDANÇA**: era `client_id`
- `name`, `code`, `type`, `brand`, `model`, `year`, `plate`, `serial_number`, `notes`
- `created_by` (UUID, FK → users) ← **NOVO**
- `created_at`, `updated_at`

#### `measurements`
- `id` (UUID, PK)
- `asset_id` (UUID, FK → assets)
- `kilometers`, `liters`, `consumption`, `used_tecfuel`, `notes`
- `created_by` (UUID, FK → users) ← **NOVO**
- `timestamp`

#### `settings`
- `id` (UUID, PK)
- `company_id` (UUID, FK → companies) ← **MUDANÇA**: configurações por empresa
- `historical_average`, `use_historical_comparison`, `unit`
- `updated_at`

## Fluxos de Usuário

### 1. Cadastro (Signup)
1. Usuário acessa tela de cadastro
2. Preenche: nome, e-mail, senha, nome da empresa
3. Sistema cria:
   - `company` (nova empresa)
   - `user` (novo usuário)
   - `company_member` (vincula usuário como admin)
4. Retorna JWT token
5. Redireciona para dashboard

### 2. Login
1. Usuário insere e-mail e senha
2. Sistema valida credenciais
3. Retorna JWT token com `userId` e `companyId`
4. Armazena token no SecureStore
5. Carrega dados da empresa do servidor
6. Redireciona para dashboard

### 3. Convite de Usuário
1. Admin acessa "Configurações → Usuários"
2. Clica em "Convidar Usuário"
3. Insere e-mail do novo usuário
4. Sistema envia e-mail com link de cadastro
5. Novo usuário clica no link, define senha
6. Sistema vincula à empresa existente
7. Novo usuário tem acesso imediato aos dados

### 4. Sincronização de Dados
1. App inicia e verifica token JWT
2. Se válido, busca dados do servidor:
   - `GET /api/assets` → lista de ativos da empresa
   - `GET /api/measurements` → todas as medições
   - `GET /api/settings` → configurações da empresa
3. Armazena localmente para modo offline
4. Ao criar/editar/excluir:
   - Salva localmente
   - Envia para servidor (se online)
   - Se offline, adiciona à queue
5. Ao reconectar, sincroniza queue

## APIs tRPC

### Autenticação
```typescript
// auth.signup
input: { name, email, password, companyName }
output: { token, user, company }

// auth.login
input: { email, password }
output: { token, user, company }

// auth.logout
input: {}
output: { success }

// auth.refreshToken
input: { refreshToken }
output: { token }
```

### Usuários
```typescript
// users.list
input: { companyId }
output: { users: User[] }

// users.invite
input: { email, role }
output: { success, inviteId }

// users.remove
input: { userId }
output: { success }

// users.updateRole
input: { userId, role }
output: { success }
```

### Ativos (atualizado)
```typescript
// assets.list
input: { companyId }
output: { assets: Asset[] }

// assets.create
input: { companyId, ...assetData }
output: { asset: Asset }

// assets.update
input: { id, ...assetData }
output: { asset: Asset }

// assets.delete
input: { id }
output: { success }
```

### Medições (atualizado)
```typescript
// measurements.list
input: { companyId, assetId? }
output: { measurements: Measurement[] }

// measurements.create
input: { assetId, ...measurementData }
output: { measurement: Measurement }

// measurements.delete
input: { id }
output: { success }
```

### Configurações
```typescript
// settings.get
input: { companyId }
output: { settings: Settings }

// settings.update
input: { companyId, ...settingsData }
output: { settings: Settings }
```

## Segurança

### Multi-Tenancy
- Todas as queries filtram por `companyId`
- Middleware verifica que `userId` pertence à `companyId`
- Isolamento total entre empresas

### Autenticação JWT
```typescript
{
  userId: "uuid",
  companyId: "uuid",
  role: "admin" | "member" | "viewer",
  iat: timestamp,
  exp: timestamp (7 dias)
}
```

### Middleware
```typescript
// Protege todas as rotas exceto auth.*
const authMiddleware = async (ctx) => {
  const token = ctx.req.headers.authorization?.replace('Bearer ', '');
  if (!token) throw new TRPCError({ code: 'UNAUTHORIZED' });
  
  const decoded = verifyJWT(token);
  ctx.user = decoded;
  return next();
};
```

## Migração de Dados

### Estratégia
1. Manter AsyncStorage como cache local
2. Adicionar camada de sincronização
3. Fonte da verdade: servidor
4. Modo offline: queue de operações

### Passos
1. Usuário faz login pela primeira vez
2. Sistema pergunta: "Importar dados locais?"
3. Se sim:
   - Cria empresa no servidor
   - Envia ativos e medições locais
   - Marca como sincronizado
4. Se não:
   - Limpa AsyncStorage
   - Baixa dados do servidor

## Modo Offline

### Funcionalidades
- Visualizar dados (cache local)
- Criar/editar/excluir (queue local)
- Indicador visual de status (online/offline/sincronizando)

### Queue de Operações
```typescript
interface QueuedOperation {
  id: string;
  type: 'create' | 'update' | 'delete';
  entity: 'asset' | 'measurement' | 'settings';
  data: any;
  timestamp: number;
  retries: number;
}
```

### Sincronização
1. Detecta reconexão
2. Processa queue em ordem (FIFO)
3. Marca como sincronizado
4. Remove da queue
5. Atualiza UI

## Conflitos

### Estratégia: Last Write Wins (LWW)
- Servidor sempre tem prioridade
- Timestamp do servidor é autoritativo
- Cliente aceita versão mais recente

### Cenário de Conflito
1. User A edita Asset 1 offline
2. User B edita Asset 1 online
3. User A reconecta e tenta sincronizar
4. Servidor detecta conflito (timestamp)
5. Servidor mantém versão de B (mais recente)
6. Cliente A recebe versão atualizada
7. UI mostra notificação de conflito resolvido

## UI/UX

### Indicadores de Sincronização
- ✅ **Online**: Ícone de nuvem verde
- ⏳ **Sincronizando**: Ícone de nuvem com spinner
- ⚠️ **Offline**: Ícone de nuvem cinza
- ❌ **Erro**: Ícone de nuvem vermelha

### Telas Novas
1. **Cadastro (Signup)**: Nome, e-mail, senha, empresa
2. **Usuários da Empresa**: Lista com roles e ações
3. **Convite de Usuário**: E-mail e role

### Telas Atualizadas
1. **Login**: Adicionar campo de senha
2. **Configurações**: Adicionar seção "Usuários"
3. **Todas**: Adicionar indicador de sincronização no header

## Performance

### Otimizações
- Cache local com AsyncStorage
- Paginação de medições (100 por página)
- Lazy loading de ativos
- Debounce de sincronização (500ms)
- Compressão de payloads (gzip)

### Limites
- Máximo 10.000 ativos por empresa
- Máximo 100.000 medições por empresa
- Máximo 50 usuários por empresa (soft limit)

## Testes

### Unitários
- Validação de JWT
- Lógica de sincronização
- Resolução de conflitos
- Cálculos consolidados

### Integração
- Fluxo completo de signup/login
- Criação e sincronização de dados
- Modo offline e reconexão
- Convite e gestão de usuários

### E2E
- Múltiplos usuários editando simultaneamente
- Sincronização em tempo real
- Isolamento entre empresas

## Cronograma

1. **Fase 1**: Schema e APIs (2h)
2. **Fase 2**: Autenticação (2h)
3. **Fase 3**: Sincronização (3h)
4. **Fase 4**: Gestão de usuários (2h)
5. **Fase 5**: Testes (1h)

**Total estimado**: 10 horas de desenvolvimento
