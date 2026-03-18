# FuelTracker - Sistema de Controle de Consumo de Combustível

## 📋 Visão Geral

FuelTracker é um aplicativo móvel multi-usuário para controle e análise de consumo de combustível, desenvolvido com React Native (Expo) e Supabase. O sistema permite que empresas gerenciem frotas de veículos, registrem abastecimentos e analisem o consumo com e sem a tecnologia TECFUEL.

### Características Principais

- ✅ Sistema multi-empresa (multi-tenancy)
- ✅ Gestão de múltiplos ativos (veículos/equipamentos)
- ✅ Registro e análise de medições de consumo
- ✅ Comparação com/sem TECFUEL
- ✅ Gestão de equipes
- ✅ Autenticação segura com Supabase
- ✅ Sistema de segurança avançado (2FA, biometria, histórico de login)
- ✅ Sincronização em tempo real
- ✅ Modo offline com queue de sincronização
- ✅ Geração de relatórios em PDF
- ✅ Sistema de convites com tokens seguros
- ✅ Deep linking para aceitação de convites

---

## 🏗️ Arquitetura do Sistema

### Stack Tecnológica

**Frontend:**
- React Native 0.81.4
- Expo SDK 54.0.10
- Expo Router 6.0.8 (navegação baseada em arquivos)
- NativeWind 4.2.1 (Tailwind CSS para React Native)
- React Query + tRPC 11.7.2
- Zustand 5.0.11 (gerenciamento de estado)
- React Native Chart Kit 6.12.0
- Lucide React Native (ícones)
- Expo Clipboard 8.0.7 (compartilhamento de links)
- Expo Crypto (geração de tokens seguros)

**Backend:**
- Supabase (PostgreSQL + Auth + Storage)
- tRPC (APIs type-safe)
- Drizzle ORM

**Autenticação e Segurança:**
- Supabase Auth (email/password + OAuth)
- Two-Factor Authentication (2FA via QR Code)
- Biometric Authentication (Face ID/Touch ID)
- Session Management com SecureStore
- Login History Tracking

---

## 📊 Banco de Dados (Supabase)

### Estrutura de Tabelas

#### Autenticação e Usuários
- `auth.users` - Usuários do sistema (gerenciado pelo Supabase Auth)
- `user_profiles` - Perfis estendidos dos usuários
  - name, email, phone, cpf
  - two_factor_enabled, two_factor_secret
  - biometric_enabled, last_biometric_check
  - password_last_changed, require_password_change
  - account_locked, failed_login_attempts, last_failed_login
- `login_history` - Histórico de logins
  - user_id, login_at, ip_address, device_type, device_name, success, failure_reason
- `two_factor_codes` - Códigos 2FA temporários
- `active_sessions` - Sessões ativas dos usuários

#### Organizações
- `companies` - Empresas/organizações
  - id, name, created_at, updated_at
- `company_members` - Vínculo usuário-empresa
  - company_id, user_id, role (admin/member/viewer), joined_at
- `team_members_data` - Membros da equipe (não usuários do sistema)
  - company_id, full_name, email, phone, cpf
- `user_requests` - Solicitações de acesso pendentes
- `invites` - Convites para novos usuários
  - company_id, email, role, invited_by, token
  - expires_at, created_at, accepted_at
  - Sistema de tokens únicos com expiração de 7 dias
  - Rate limiting: máximo 50 convites ativos por admin

#### Ativos e Medições
- `assets` - Ativos (veículos/equipamentos)
  - company_id, name, code, type, brand, model, year, plate, serial_number
- `measurements` - Medições de consumo
  - asset_id, kilometers, liters, consumption, used_tecfuel
  - location_type, location_details, fuel_type, odometer_reading
  - previous_odometer, tank_capacity, fill_type
  - payment_method, fuel_price, total_cost
  - observations, photo_urls
- `measurement_options_*` - Opções pré-configuradas
  - locations, fuel_types, odometer_ranges, fill_types, payment_methods

#### Configurações
- `settings` - Configurações por empresa
  - company_id, historical_average, use_historical_comparison, unit

### Row Level Security (RLS)

Todas as tabelas possuem políticas RLS ativas garantindo:
- Isolamento total entre empresas (multi-tenancy)
- Usuários só acessam dados da sua empresa
- Validação de permissões baseada em roles
- Proteção contra acesso não autorizado

---

## 📱 Estrutura do Aplicativo

### Telas Implementadas

#### Autenticação
- ✅ `/login` - Login com email/senha
- ✅ `/signup` - Cadastro de nova conta (com suporte a convites)
- ✅ `/forgot-password` - Recuperação de senha
- ✅ `/verify-2fa` - Verificação 2FA
- ✅ `/oauth/callback` - Callback OAuth
- ✅ `/invite/[token]` - Aceitação de convites via deep link

#### Tabs Principais (após login)
- ✅ `/(tabs)/index` - Dashboard/Home
- ✅ `/(tabs)/assets` - Listagem de ativos
- ✅ `/(tabs)/add-measurement` - Adicionar medição
- ✅ `/(tabs)/analysis` - Análises e gráficos
- ✅ `/(tabs)/overview` - Visão geral consolidada
- ✅ `/(tabs)/settings` - Configurações

#### Gestão de Ativos
- ✅ `/asset-form` - Criar/editar ativo
- ✅ `/(tabs)/asset` - Detalhes do ativo
- ✅ `/measurement-history` - Histórico de medições
- ✅ `/edit-measurement` - Editar medição
- ✅ `/measurement-options` - Configurar opções de medição

#### Gestão de Equipe
- ✅ `/team` - Listagem de membros da equipe
- ✅ `/team-form` - Adicionar/editar membro

#### Usuários e Segurança
- ✅ `/user/profile` - Perfil do usuário
- ✅ `/user/manage-users` - Gerenciar usuários da empresa (com sistema de convites)
- ✅ `/user/pending-requests` - Solicitações pendentes
- ✅ `/user/request-user` - Solicitar acesso
- ✅ `/user/reset-password` - Redefinir senha
- ✅ `/user/security-dashboard` - Dashboard de segurança
- ✅ `/change-password` - Alterar senha
- ✅ `/login-history` - Histórico de login
- ✅ `/active-sessions` - Sessões ativas
- ✅ `/invite-history` - Histórico de convites enviados

#### Alertas e Notificações
- ✅ `/alerts` - Central de alertas
- ✅ Push notifications configuradas

#### Diagnóstico
- ✅ `/sync-diagnostic` - Diagnóstico de sincronização

---

## 🎨 Design e UI/UX

### Sistema de Cores
- Primary (Azul Petróleo): #0a7ea4
- Success (Verde): #22C55E
- Warning (Amarelo): #F59E0B
- Error (Vermelho): #EF4444
- Muted: #6B7280
- Suporte a modo claro/escuro

### Componentes Reutilizáveis
- `<ScreenContainer>` - Container base para telas
- `<AuthGuard>` - Proteção de rotas
- `<SyncIndicator>` - Indicador de sincronização
- `<ConnectionStatusBadge>` - Status de conexão
- `<OfflineIndicator>` - Indicador offline
- `<ConsumptionChart>` - Gráfico de consumo
- `<ComparisonLineChart>` - Gráfico de linha comparativo
- `<ComparisonBarChart>` - Gráfico de barras comparativo
- `<PeriodSelector>` - Seletor de período
- `<ComboPicker>` - Seletor customizado
- `<PasswordStrengthIndicator>` - Indicador de força de senha
- `<DataPersistenceBanner>` - Banner de persistência de dados
- `<ErrorBoundary>` - Tratamento de erros
- `<InviteLinkGenerator>` - Gerador e compartilhador de links de convite

---

## 🔐 Segurança Implementada

### Autenticação Multi-Fator (2FA)
- ✅ Geração de QR Code para TOTP
- ✅ Verificação de códigos temporários
- ✅ Backup codes para recuperação
- ✅ Integração com apps autenticadores (Google Authenticator, Authy)

### Autenticação Biométrica
- ✅ Suporte a Face ID (iOS)
- ✅ Suporte a Touch ID (iOS/Android)
- ✅ Fallback para senha
- ✅ Configuração por usuário

### Controle de Sessões
- ✅ Múltiplas sessões ativas
- ✅ Visualização de dispositivos conectados
- ✅ Revogação de sessões remotas
- ✅ Detecção de tipo e nome do dispositivo

### Políticas de Senha
- ✅ Requisitos mínimos de complexidade
- ✅ Indicador de força da senha
- ✅ Expiração de senha configurável
- ✅ Histórico de senhas (previne reutilização)
- ✅ Reset de senha seguro

### Auditoria e Monitoramento
- ✅ Histórico completo de logins (sucessos e falhas)
- ✅ Registro de IP, dispositivo e timestamp
- ✅ Bloqueio automático após tentativas falhas
- ✅ Dashboard de segurança
- ✅ Alertas de atividades suspeitas

### Sistema de Convites
- ✅ Geração de tokens únicos e seguros (64 caracteres hexadecimais)
- ✅ Tokens com expiração de 7 dias
- ✅ Deep linking para aceitação de convites (`myapp://invite/[token]`)
- ✅ Validação automática de tokens
- ✅ Rate limiting (máximo 50 convites ativos por administrador)
- ✅ Verificação de email duplicado e membro existente
- ✅ Cópia automática de link para área de transferência
- ✅ Compartilhamento via apps nativos (mobile)
- ✅ Histórico completo de convites (pendentes, aceitos, expirados)
- ✅ Ações: copiar link, reenviar, cancelar convites
- ✅ Integração com signup (pré-preenchimento e aceitação automática)
- ✅ Feedback visual em todas as etapas

---

## 🔄 Sincronização e Offline

### Funcionalidades
- ✅ Cache local com AsyncStorage
- ✅ Queue de operações offline
- ✅ Sincronização automática a cada 30s
- ✅ Sincronização manual via pull-to-refresh
- ✅ Resolução de conflitos (Last Write Wins)
- ✅ Indicadores visuais de status
- ✅ Retry automático de operações falhas

### Hooks Customizados
- `useNetworkStatus()` - Status da conexão
- `useOfflineSync()` - Gerenciamento de sync
- `useSync()` - Hook de sincronização
- `useSyncQueue()` - Queue de operações

---

## 📈 Análises e Relatórios

### Funcionalidades Implementadas
- ✅ Cálculo de consumo médio (km/l)
- ✅ Comparação com/sem TECFUEL
- ✅ Gráficos de evolução temporal
- ✅ Análise por período (30/60/90 dias)
- ✅ Comparação entre ativos
- ✅ Análise consolidada multi-ativo
- ✅ Exportação de dados (CSV)
- ✅ Geração de relatórios PDF

### Métricas Disponíveis
- Consumo médio geral
- Consumo médio com TECFUEL
- Consumo médio sem TECFUEL
- Diferença percentual
- Total de km rodados
- Total de litros consumidos
- Economia gerada por TECFUEL
- Custo total por período
- Análise de tendências

---

## 🚀 Status de Implementação

### ✅ Concluído (100%)

#### Backend
- [x] Schema do banco de dados Supabase
- [x] Row Level Security (RLS) em todas as tabelas
- [x] APIs tRPC completas
- [x] Autenticação e autorização
- [x] Multi-tenancy funcional
- [x] Sistema de 2FA
- [x] Histórico de login
- [x] Gestão de sessões
- [x] Sistema de convites

#### Frontend - Autenticação
- [x] Tela de login
- [x] Tela de cadastro
- [x] Recuperação de senha
- [x] Verificação 2FA
- [x] OAuth (Google/Facebook)
- [x] Auth guard/proteção de rotas

#### Frontend - Gestão de Ativos
- [x] Listagem de ativos
- [x] Criar/editar ativo
- [x] Detalhes do ativo
- [x] Suporte multi-ativo
- [x] Configuração de opções de medição

#### Frontend - Medições
- [x] Adicionar medição
- [x] Editar medição
- [x] Histórico de medições
- [x] Campos expandidos (localização, odômetro, etc.)
- [x] Upload de fotos
- [x] Cálculos automáticos

#### Frontend - Análises
- [x] Dashboard principal
- [x] Gráficos de consumo
- [x] Comparações com/sem TECFUEL
- [x] Análise consolidada multi-ativo
- [x] Seletor de período
- [x] Exportação de dados

#### Frontend - Equipe
- [x] Listagem de membros
- [x] Adicionar/editar membro
- [x] Integração com WhatsApp

#### Frontend - Usuários
- [x] Gerenciar usuários da empresa
- [x] Sistema completo de convites
  - [x] Geração de tokens seguros
  - [x] Validação e expiração de convites
  - [x] Deep linking para aceitação
  - [x] Histórico de convites
  - [x] Copiar e compartilhar links
  - [x] Reenviar e cancelar convites
  - [x] Integração com signup
- [x] Solicitações de acesso
- [x] Perfil do usuário
- [x] Dashboard de segurança
- [x] Histórico de login
- [x] Sessões ativas

#### Frontend - Sincronização
- [x] Modo offline
- [x] Queue de sincronização
- [x] Indicadores de status
- [x] Sincronização automática
- [x] Resolução de conflitos
- [x] Diagnóstico de sync

#### Segurança
- [x] Autenticação biométrica
- [x] Two-Factor Authentication (2FA)
- [x] Gestão de sessões
- [x] Histórico de logins
- [x] Políticas de senha
- [x] Bloqueio de conta
- [x] Auditoria de acessos

#### Notificações
- [x] Push notifications
- [x] Sistema de alertas
- [x] Notificações de segurança

### 🔄 Em Progresso (0%)

Nenhuma funcionalidade em progresso no momento.

### 📋 Backlog/Planejado

- [ ] WebSockets para sincronização em tempo real
- [ ] Notificações de alterações em tempo real
- [ ] Logs de auditoria detalhados (quem alterou o quê)
- [ ] Sistema de permissões granulares
- [ ] Relatórios avançados com filtros customizados
- [ ] Dashboard administrativo
- [ ] Integração com APIs de preços de combustível
- [ ] Geolocalização automática
- [ ] OCR para leitura de recibos de combustível
- [ ] Previsão de consumo com ML
- [ ] Alertas customizáveis
- [ ] Metas de consumo por ativo
- [ ] Comparação com médias de mercado

---

## 🛠️ Instalação e Configuração

### Pré-requisitos

- Node.js 18+ instalado
- Expo CLI instalado globalmente: `npm install -g expo-cli`
- Conta no Supabase (gratuita)
- Celular com Expo Go instalado (iOS/Android)

### Passo 1: Clonar e Instalar

```bash
# Clonar o repositório
git clone <url-do-repositorio>
cd fuel-tracker

# Instalar dependências
npm install
```

### Passo 2: Configurar Supabase

1. Criar projeto no [Supabase](https://supabase.com)
2. Copiar URL e anon key do projeto
3. Executar as migrations na ordem:

```sql
-- Executar todos os arquivos em supabase/migrations/
-- Na ordem cronológica (por nome do arquivo)
```

### Passo 3: Configurar Variáveis de Ambiente

Criar arquivo `.env` na raiz do projeto:

```env
EXPO_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key-aqui
```

### Passo 4: Iniciar o App

```bash
# Iniciar o servidor Expo
npm run dev

# Escanear QR Code com Expo Go no celular
```

---

## 📱 Uso do Aplicativo

### Primeiro Acesso

1. Abrir o app no Expo Go
2. Clicar em "Cadastre-se"
3. Preencher dados do usuário e empresa
4. Fazer login
5. Configurar 2FA (recomendado)
6. Configurar biometria (opcional)

### Adicionar Primeiro Ativo

1. Ir para aba "Ativos"
2. Tocar no botão "+"
3. Preencher dados do veículo
4. Salvar

### Registrar Primeira Medição

1. Ir para aba "Adicionar"
2. Selecionar o ativo
3. Preencher km rodados e litros
4. Marcar se usou TECFUEL
5. Preencher campos adicionais (opcional)
6. Salvar

### Convidar Usuário para a Empresa

1. Ir para Configurações → Gerenciar Usuários
2. Tocar em "Convidar Usuário"
3. Preencher email e selecionar permissão (Admin/Membro/Visualizador)
4. Enviar convite - o link será copiado automaticamente
5. Compartilhar o link com o usuário via WhatsApp, email, etc.
6. Usuário clica no link e:
   - Se já tem conta: faz login e aceita o convite
   - Se não tem conta: cria conta e é automaticamente adicionado à empresa
7. Acompanhar status dos convites em "Ver Histórico"

---

## 🧪 Testes

### Executar Testes

```bash
# Testes unitários
npm test

# Verificação de tipos
npm run typecheck

# Lint
npm run lint
```

### Testes Implementados

- ✅ Cálculos de consumo (`lib/calculations.test.ts`)
- ✅ Cálculos multi-ativo (`lib/calculations-multi.test.ts`)
- ✅ Autenticação (`test/auth.logout.test.ts`)

---

## 📚 Documentação Adicional

### Arquivos de Documentação

- `design.md` - Design de interface e UX
- `design-multi-user.md` - Arquitetura multi-usuário
- `design-multi-asset.md` - Arquitetura multi-ativo
- `implementation_guide.md` - Guia de implementação backend
- `DATA_PERSISTENCE.md` - Estratégia de persistência de dados
- `MIGRATION_GUIDE.md` - Guia de migração de dados
- `VALORES_PADRAO.md` - Valores padrão do sistema
- `sync_usage_example.md` - Exemplos de uso de sincronização
- `leia-me.md` - Instruções de instalação

### Estrutura de Pastas

```
fuel-tracker/
├── app/                    # Rotas do app (Expo Router)
│   ├── (tabs)/            # Tabs principais
│   ├── user/              # Telas de usuário
│   ├── invite/            # Sistema de convites
│   │   └── [token].tsx   # Aceitação de convites via deep link
│   ├── company/           # Telas de empresa
│   ├── oauth/             # OAuth callbacks
│   └── deve/              # Telas de desenvolvimento
├── components/            # Componentes reutilizáveis
│   ├── ui/               # Componentes de UI base
│   └── invite-link-generator.tsx  # Gerador de links de convite
├── hooks/                 # React hooks customizados
├── lib/                   # Lógica de negócio
│   ├── _core/            # Core framework
│   ├── invite-service.ts # Serviço completo de convites
│   └── ...               # Outros serviços
├── server/                # Backend tRPC
│   └── _core/            # Core server
├── constants/             # Constantes e configurações
├── drizzle/              # Schema Drizzle ORM
├── supabase/             # Migrations Supabase
│   └── migrations/
│       ├── 20260207150337_create_invites_table.sql
│       └── 20260223222155_add_invites_accepted_at_field.sql
├── assets/               # Imagens e recursos
├── scripts/              # Scripts utilitários
├── shared/               # Tipos compartilhados
└── test/                 # Testes
```

---

## 🤝 Contribuindo

### Padrões de Código

- TypeScript strict mode
- ESLint + Prettier configurados
- Comentários em português
- Commits em português
- Convenção de nomes:
  - Componentes: PascalCase
  - Hooks: camelCase com prefixo `use`
  - Arquivos: kebab-case
  - Constantes: UPPER_SNAKE_CASE

### Workflow de Desenvolvimento

1. Criar branch feature: `git checkout -b feature/nome-da-feature`
2. Desenvolver e testar
3. Commit: `git commit -m "feat: descrição da feature"`
4. Push e criar PR

---

## 📄 Licença

Este projeto é privado e proprietário.

---

## 👥 Equipe

- Desenvolvedor Principal: Soul Media Apps
- Data de Início: Janeiro 2026
- Status: Produção

---

## 📞 Suporte

Para dúvidas ou problemas:
- Abrir issue no repositório
- Contatar o desenvolvedor
- Consultar a documentação

---

## 🎯 Roadmap 2026

### Q1 2026 ✅ Concluído
- ✅ MVP funcional com multi-usuário
- ✅ Sistema de segurança completo
- ✅ Sincronização offline
- ✅ Sistema de convites com deep linking

### Q2 2026
- [ ] Relatórios avançados
- [ ] Notificações em tempo real
- [ ] Dashboard administrativo

### Q3 2026
- [ ] Machine Learning para previsões
- [ ] OCR para recibos
- [ ] Integração com APIs externas

### Q4 2026
- [ ] App iOS nativo
- [ ] App Android nativo
- [ ] Versão web completa

---

## 📊 Estatísticas do Projeto

- **Linhas de código**: ~27.000+
- **Componentes**: 32+
- **Telas**: 37+
- **Hooks customizados**: 15+
- **APIs tRPC**: 40+
- **Tabelas no banco**: 15+
- **Migrations**: 12+
- **Testes**: 15+
- **Tempo de desenvolvimento**: 3 meses

---

## 🔧 Troubleshooting

### Problemas Comuns

**Erro ao conectar com Supabase**
- Verificar variáveis de ambiente
- Confirmar que URL e anon key estão corretos
- Verificar conexão com internet

**App não sincroniza**
- Verificar status da conexão
- Ir em Diagnóstico de Sync
- Verificar logs do console

**Login não funciona**
- Limpar cache do app
- Verificar credenciais
- Verificar se usuário está ativo no Supabase

**2FA não funciona**
- Verificar horário do dispositivo
- Usar código de backup
- Reconfigurar 2FA

**Convite não funciona**
- Verificar se o link está completo
- Confirmar que o convite não expirou (7 dias)
- Verificar conexão com internet
- Tentar copiar o link novamente
- Solicitar novo convite ao administrador

---

## 🔗 Deep Linking

O aplicativo suporta deep linking para convites:

**Formato do link**: `myapp://invite/[token]`

**Configuração**:
- iOS: Configurado via `app.config.ts` com scheme dinâmico
- Android: Intent filters configurados automaticamente
- Web: Redirecionamento via Expo Router

**Fluxo**:
1. Usuário recebe link de convite
2. Clica no link no dispositivo móvel
3. App abre automaticamente na tela de convite
4. Token é validado em tempo real
5. Usuário pode aceitar ou recusar convite

---

**Última atualização**: 23 de Fevereiro de 2026
**Versão**: 1.1.0
