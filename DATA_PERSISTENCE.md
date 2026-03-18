# Persistência de Dados - FuelTracker

## Visão Geral

O FuelTracker implementa um sistema híbrido de persistência de dados que garante que suas informações sejam preservadas mesmo após atualizações do aplicativo.

## Como Funciona

### Modo Local (Sem Login)
- **Armazenamento**: AsyncStorage do dispositivo
- **Persistência**: Dados permanecem apenas no dispositivo local
- **Limitação**: Os dados podem ser perdidos em atualizações ou reinstalações do app
- **Uso recomendado**: Testes e avaliação do aplicativo

### Modo Cloud (Com Login)
- **Armazenamento**: Supabase (banco de dados PostgreSQL na nuvem)
- **Persistência**: Dados são sincronizados automaticamente com a nuvem
- **Vantagem**: Dados preservados entre atualizações, reinstalações e dispositivos
- **Uso recomendado**: Uso produtivo do aplicativo

## Migração Automática

Quando você faz login ou cria uma conta após ter usado o app localmente:

1. O sistema detecta automaticamente dados salvos localmente
2. Todos os ativos e medições são migrados para o Supabase
3. Um banner informativo mostra o status da sincronização
4. Os dados ficam disponíveis em qualquer dispositivo onde você fizer login

## Indicadores Visuais

### Banner de Aviso (Amarelo)
Aparece quando você está usando o modo local:
- "Seus dados estão salvos apenas neste dispositivo e serão perdidos em atualizações do app."

### Banner de Sucesso (Verde)
Aparece quando você está autenticado:
- "Seus dados estão sendo sincronizados com a nuvem e permanecerão salvos."

### Banner Informativo (Azul)
Aparece nas telas de login/signup quando há dados locais:
- "Detectamos dados salvos localmente. Ao fazer login/criar conta, seus dados serão automaticamente sincronizados com a nuvem."

## Estrutura de Dados

### Tabelas no Supabase

#### `companies`
- Armazena informações das empresas
- Cada usuário pertence a uma empresa

#### `assets`
- Ativos (veículos, máquinas) registrados
- Vinculados à empresa do usuário
- Inclui: nome, código, tipo, marca, modelo, etc.

#### `measurements`
- Medições de consumo de combustível
- Vinculadas aos ativos
- Inclui: km, litros, consumo, uso de TECFUEL, etc.

#### `settings`
- Configurações da empresa
- Unidade de medida, comparação histórica, etc.

## Segurança

- **RLS (Row Level Security)**: Habilitado em todas as tabelas
- **Políticas de Acesso**: Usuários só acessam dados de sua própria empresa
- **Autenticação**: Gerenciada pelo Supabase Auth
- **Criptografia**: Dados transmitidos via HTTPS

## Desenvolvimento

### Módulos Principais

#### `lib/data-migration.ts`
- Gerencia a migração de dados locais para Supabase
- Funções: `migrateLocalDataToSupabase()`, `hasLocalData()`, etc.

#### `lib/storage-multi.ts`
- Implementa persistência local com AsyncStorage
- Usado quando usuário não está autenticado

#### `lib/storage-supabase.ts`
- Implementa persistência na nuvem com Supabase
- Usado quando usuário está autenticado

#### `lib/fuel-context-multi.tsx`
- Contexto React que gerencia o estado global
- Alterna automaticamente entre storage local e Supabase
- Executa migração automática no primeiro login

### Fluxo de Dados

```
Usuário não autenticado:
App → AsyncStorage (Local)

Usuário faz login:
1. Verifica se há dados locais
2. Se sim: Migra dados para Supabase
3. Marca migração como concluída
4. App passa a usar Supabase

Usuário autenticado:
App → Supabase (Cloud) → Sincronização automática
```

## Testando a Migração

Para testar o processo de migração:

1. Use o app sem login (modo local)
2. Adicione alguns ativos e medições
3. Faça login ou crie uma conta
4. Observe o banner informativo
5. Verifique que os dados foram migrados
6. (Opcional) Faça logout e login novamente para confirmar persistência

## Resetando Dados de Teste

Durante o desenvolvimento, você pode resetar a flag de migração:

```typescript
import { resetMigrationFlag } from "@/lib/data-migration";
await resetMigrationFlag();
```

Isso permite testar o processo de migração múltiplas vezes.

## Backup Manual

Para criar um backup dos dados locais:

```typescript
import { backupLocalData } from "@/lib/data-migration";
const backup = await backupLocalData();
// backup.assets e backup.measurements contêm todos os dados
```

## Suporte

Para questões sobre persistência de dados:
1. Verifique os logs do console para mensagens de migração
2. Confirme que está autenticado corretamente
3. Verifique sua conexão com a internet
4. Consulte a documentação do Supabase para questões de infraestrutura
