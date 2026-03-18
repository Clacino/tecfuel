# Guia de Migração MySQL → Supabase

Este guia explica como migrar seu aplicativo de MySQL para Supabase.

## Pré-requisitos

1. Conta Supabase ativa
2. Credenciais do Supabase configuradas no `.env`:
   ```bash
   EXPO_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon
   SUPABASE_SERVICE_ROLE_KEY=sua-chave-service-role
   ```

3. Banco de dados MySQL com dados existentes

## Passo 1: Verificar Schema do Supabase

As migrações já foram aplicadas automaticamente:
- ✅ `20260129011858_001_create_base_tables.sql`
- ✅ `20260129011908_002_create_auth_tables.sql`
- ✅ `20260129011918_003_enable_rls_and_policies.sql`

## Passo 2: Executar Script de Migração

O script `scripts/migrate-mysql-to-supabase.ts` migra os dados do MySQL para o Supabase:

```bash
# Instalar dependências necessárias
npm install bcryptjs @types/bcryptjs

# Executar o script de migração
npx tsx scripts/migrate-mysql-to-supabase.ts
```

**IMPORTANTE**: O script cria senhas temporárias para todos os usuários. Anote essas senhas!

### O que o script faz:

1. **Companies**: Migra todas as empresas
2. **Users**:
   - Cria contas no Supabase Auth
   - Cria perfis em `user_profiles`
   - Gera senhas temporárias
3. **Company Members**: Migra relacionamentos usuário-empresa
4. **Assets**: Migra todos os ativos/veículos
5. **Measurements**: Migra todas as medições
6. **Settings**: Migra configurações por empresa

## Passo 3: Atualizar Código Backend

Substituir `server/db.ts` por `server/db-supabase.ts`:

```bash
# Fazer backup do arquivo atual
mv server/db.ts server/db-mysql-backup.ts

# Renomear o novo arquivo
mv server/db-supabase.ts server/db.ts
```

## Passo 4: Testar Autenticação

1. Acesse o app
2. Tente fazer login com um usuário existente
3. Use a senha temporária gerada pelo script

## Passo 5: Resetar Senhas dos Usuários

Todos os usuários precisarão resetar suas senhas:

1. Use o fluxo "Esqueci minha senha"
2. Ou configure uma senha manualmente no Supabase Dashboard

## Mapeamento de Campos

### MySQL → Supabase

| MySQL | Supabase |
|-------|----------|
| `users.passwordHash` | Supabase Auth (gerenciado) |
| `users.id` | `user_profiles.id` (UUID do Auth) |
| `companyId` | `company_id` (snake_case) |
| `createdAt` | `created_at` (snake_case) |
| `assetId` | `asset_id` (snake_case) |

## Verificação Pós-Migração

Execute estas queries no Supabase SQL Editor para verificar:

```sql
-- Contar empresas
SELECT COUNT(*) FROM companies;

-- Contar usuários
SELECT COUNT(*) FROM user_profiles;

-- Contar membros
SELECT COUNT(*) FROM company_members;

-- Contar ativos
SELECT COUNT(*) FROM assets;

-- Contar medições
SELECT COUNT(*) FROM measurements;
```

## Rollback (se necessário)

Para reverter para MySQL:

```bash
# Restaurar arquivo original
mv server/db-mysql-backup.ts server/db.ts
```

## Problemas Comuns

### Erro: "User already exists"

Se o script encontrar usuários duplicados, ele tentará sincronizar os perfis automaticamente.

### Erro: "Foreign key constraint"

Certifique-se de que as tabelas são migradas na ordem correta:
1. Companies
2. Users
3. Company Members
4. Assets
5. Measurements

### Erro de RLS

Se houver erro de permissão, verifique se as políticas RLS estão configuradas corretamente.

## Suporte

Em caso de problemas durante a migração:

1. Verifique os logs do script
2. Confirme que todas as variáveis de ambiente estão corretas
3. Teste queries diretamente no Supabase SQL Editor
