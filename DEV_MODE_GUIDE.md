# Guia do Modo de Desenvolvimento

## Problema Resolvido

Anteriormente, toda vez que você fazia login, os dados de teste eram **apagados automaticamente** após serem migrados para o Supabase. Isso causava perda de tempo, pois era necessário preencher os dados novamente a cada novo login.

## Solução Implementada

Foi criado um **Modo de Desenvolvimento** que preserva os dados locais durante o processo de login, permitindo que você mantenha seus dados de teste entre sessões.

---

## Como Usar

### Opção 1: Ativar Modo de Desenvolvimento (Recomendado)

1. Faça login no aplicativo
2. Vá para **Configurações** (aba Settings)
3. Na seção **Desenvolvimento**, ative o switch **"Modo de Desenvolvimento"**
4. Agora seus dados locais **não serão apagados** após o login

**Quando usar:**
- Durante desenvolvimento ativo
- Quando você precisa testar com dados consistentes
- Para evitar repreencher dados a cada login

### Opção 2: Popular Dados Diretamente no Supabase

Uma solução ainda melhor é criar dados de teste diretamente no banco de dados:

1. Faça login no aplicativo
2. Vá para **Configurações**
3. Na seção **Desenvolvimento**, clique em **"Ferramentas de Dev"**
4. Clique em **"Criar Dados de Teste"**

Isso irá criar automaticamente:
- 3 ativos (caminhão, van, escavadeira)
- 15 medições para cada ativo (45 medições no total)

**Vantagens:**
- Dados já estão no Supabase (persistentes)
- Funciona em qualquer dispositivo onde você fizer login
- Não depende de migração de dados locais
- Mais rápido que preencher manualmente

---

## Ferramentas Disponíveis

### 1. Modo de Desenvolvimento
**Local:** Configurações > Desenvolvimento > Modo de Desenvolvimento

**O que faz:** Preserva dados locais após login

**Quando usar:** Durante desenvolvimento ativo

### 2. Criar Dados de Teste
**Local:** Configurações > Ferramentas de Dev > Popular Banco de Dados

**O que faz:** Cria ativos e medições de exemplo no Supabase

**Quando usar:** Primeira vez ou quando precisar de dados frescos

### 3. Resetar Migração
**Local:** Configurações > Desenvolvimento > Resetar Migração

**O que faz:** Permite migrar dados locais novamente

**Quando usar:** Para testar o fluxo de migração

### 4. Limpar Todos os Dados
**Local:** Configurações > Ferramentas de Dev > Apagar Todos os Dados

**O que faz:** Remove TODOS os ativos e medições da empresa

**Quando usar:** Para limpar e começar do zero

⚠️ **ATENÇÃO:** Esta ação é irreversível!

---

## Fluxo Recomendado para Desenvolvimento

### Primeira Vez
1. Crie sua conta
2. Faça login
3. Ative o **Modo de Desenvolvimento**
4. Use **"Criar Dados de Teste"** para popular o banco
5. Desenvolva normalmente

### Próximos Logins
- Os dados já estarão no Supabase
- Não é necessário repreencher nada
- Você pode criar mais dados de teste a qualquer momento

### Para Testar Migração
1. Adicione dados localmente (sem login)
2. Desative o Modo de Desenvolvimento
3. Faça login
4. Os dados locais serão migrados e depois apagados (comportamento de produção)

---

## Detalhes Técnicos

### Modo de Desenvolvimento
- Armazenado em: `AsyncStorage` com chave `@fueltracker:dev_mode`
- Afeta: Função `clearLocalData()` em `lib/data-migration.ts`
- Quando ativo: Dados locais são preservados após migração

### Migração de Dados
- Flag de migração: `@fueltracker:migration_done`
- Impede múltiplas migrações dos mesmos dados
- Pode ser resetada para testes

### Gerador de Dados de Teste
- Arquivo: `lib/test-data-generator.ts`
- Cria dados diretamente no Supabase
- Respeita as permissões RLS da empresa
- Gera dados realistas com variação

---

## Arquitetura Preservada

Esta solução **NÃO compromete** a arquitetura existente:

✅ Sistema de migração continua funcionando normalmente
✅ RLS (Row Level Security) permanece ativo
✅ Dados continuam isolados por empresa
✅ Comportamento de produção inalterado (quando modo dev desativado)
✅ Dados do Supabase são sempre a fonte de verdade

O Modo de Desenvolvimento é apenas uma **flag auxiliar** para facilitar o desenvolvimento, sem afetar a lógica de negócio ou segurança.

---

## Troubleshooting

### Dados ainda são apagados após login
- Verifique se o Modo de Desenvolvimento está ativo
- Você verá um log no console: `"🔧 Modo de desenvolvimento ativo - dados locais preservados"`

### Quero testar o fluxo de produção
- Desative o Modo de Desenvolvimento nas configurações
- Os dados serão limpos após migração (comportamento normal)

### Preciso de dados frescos
- Use "Limpar Todos os Dados" nas Ferramentas de Dev
- Depois use "Criar Dados de Teste" para popular novamente

### Dados não aparecem após criar
- Faça logout e login novamente para recarregar os dados
- Ou force um refresh nas telas que usam os dados

---

## Recomendação Final

Para um desenvolvimento mais eficiente:

1. **Use dados no Supabase** em vez de dados locais
2. **Ative o Modo de Desenvolvimento** apenas quando necessário
3. **Crie dados de teste** com a ferramenta automatizada
4. **Desative o Modo Dev** antes de testar comportamentos de produção

Isso garante que você está testando o mais próximo possível do ambiente real, enquanto mantém a produtividade alta durante o desenvolvimento.
