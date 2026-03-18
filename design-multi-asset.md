# FuelTracker Multi-Ativo - Arquitetura e Design

## Visão Geral da Nova Estrutura

O aplicativo foi reestruturado para suportar **múltiplos clientes** com **múltiplos ativos** (veículos/máquinas), permitindo que empresas com centenas ou milhares de ativos gerenciem o consumo de combustível de forma organizada e escalável.

## Hierarquia de Dados

```
Cliente (Company/User)
  └── Ativo 1 (Veículo/Máquina)
       └── Medição 1
       └── Medição 2
       └── Medição N
  └── Ativo 2
       └── Medição 1
       └── Medição N
  └── Ativo N
```

## Modelo de Dados

### Cliente (Client)
```typescript
interface Client {
  id: string;
  name: string;
  email?: string;
  createdAt: number;
}
```

### Ativo (Asset)
```typescript
interface Asset {
  id: string;
  clientId: string;
  name: string;              // Ex: "Caminhão Mercedes 2024"
  code: string;              // Ex: "CAM-001" (para busca rápida)
  type: "vehicle" | "machine" | "other";
  brand?: string;            // Marca
  model?: string;            // Modelo
  year?: number;             // Ano
  plate?: string;            // Placa (veículos)
  serialNumber?: string;     // Número de série (máquinas)
  notes?: string;            // Observações
  createdAt: number;
}
```

### Medição (mantém estrutura existente + assetId)
```typescript
interface FuelMeasurement {
  id: string;
  assetId: string;           // NOVO: vincula ao ativo
  kilometers: number;
  liters: number;
  consumption: number;
  usedTecfuel: boolean;
  timestamp: number;
  notes?: string;
}
```

## Fluxo de Navegação

### 1. Fluxo Inicial (Primeiro Acesso)
```
Splash Screen
    ↓
Login/Registro
    ↓
Cadastro de Primeiro Ativo (opcional)
    ↓
Dashboard Geral
```

### 2. Fluxo Principal
```
Dashboard Geral (Visão Consolidada)
    ↓
Seleção de Ativo (Lista com busca)
    ↓
Dashboard do Ativo (Visão Individual)
    ↓
Adicionar Medição / Ver Histórico / Estatísticas
```

### 3. Navegação Rápida
- **Bottom Tab Bar** (sempre visível):
  * **Geral**: Dashboard consolidado de todos os ativos
  * **Ativos**: Lista/seleção de ativos
  * **Ativo Atual**: Dashboard do ativo selecionado (se houver)
  * **Configurações**: Gestão de conta e ativos

## Estrutura de Telas

### 1. Login/Identificação (`/login`)
**Conteúdo:**
- Campo para nome ou e-mail do cliente
- Botão "Entrar" ou "Criar Conta"
- Persistência automática de sessão

**Funcionalidade:**
- Identificação simples (sem senha inicialmente)
- Criação automática de cliente se não existir
- Redirecionamento para Dashboard Geral

---

### 2. Dashboard Geral (`/(tabs)/overview`)
**Conteúdo:**
- Card destacado com **média percentual consolidada** (todos os ativos)
- Comparativo: média com TECFUEL vs sem TECFUEL (geral)
- Total de ativos cadastrados
- Total de medições realizadas
- Lista de "Top 5 Ativos" (melhor performance)
- Lista de "Ativos com Atenção" (pior performance)
- Botão "Ver Todos os Ativos"

**Funcionalidade:**
- Visão executiva de toda a frota
- Identificação rápida de ativos problemáticos
- Navegação para lista completa de ativos

---

### 3. Seleção de Ativo (`/(tabs)/assets` ou `/asset-list`)
**Conteúdo:**
- Barra de busca (nome, código, placa)
- FlatList otimizada com virtualização
- Cada item mostra:
  * Nome do ativo
  * Código/Placa
  * Última medição (data e consumo)
  * Badge com performance (verde/amarelo/vermelho)
- Botão FAB "+" para adicionar novo ativo

**Funcionalidade:**
- Busca em tempo real (otimizada para milhares de itens)
- Filtros por tipo (veículo/máquina)
- Ordenação (nome, performance, última medição)
- Tap no item → Dashboard do Ativo

**Otimização para Escala:**
- `FlatList` com `windowSize` otimizado
- `getItemLayout` para performance
- Debounce na busca (300ms)
- Paginação ou scroll infinito se necessário

---

### 4. Cadastro/Edição de Ativo (`/asset-form`)
**Conteúdo:**
- Formulário com campos:
  * Nome (obrigatório)
  * Código (obrigatório, único)
  * Tipo (veículo/máquina/outro)
  * Marca, Modelo, Ano
  * Placa ou Número de Série
  * Observações
- Botões: "Cancelar" e "Salvar"

**Funcionalidade:**
- Validação de código único
- Criação ou edição de ativo
- Opção de excluir ativo (com confirmação)

---

### 5. Dashboard do Ativo (`/asset-dashboard` ou `/(tabs)/asset`)
**Conteúdo:**
- **Header**: Nome do ativo + código
- **Botão "Voltar"** para lista de ativos
- Card de consumo médio do ativo
- **Comparativo percentual individual**: com TECFUEL vs sem TECFUEL (ou vs média histórica)
- Estatísticas do ativo (km, litros, medições)
- Últimas 3 medições do ativo
- Botão FAB "+" para adicionar medição

**Funcionalidade:**
- Contexto focado no ativo selecionado
- Todas as medições e estatísticas filtradas por ativo
- Navegação para histórico e estatísticas do ativo

---

### 6. Adicionar Medição (adaptada)
**Mudança:**
- Medição automaticamente vinculada ao **ativo selecionado**
- Header mostra nome do ativo
- Não permite adicionar medição sem ativo selecionado

---

### 7. Histórico (adaptado: `/(tabs)/history`)
**Mudança:**
- Filtrado automaticamente pelo **ativo selecionado**
- Se nenhum ativo selecionado, mostra todas as medições de todos os ativos
- Adiciona coluna "Ativo" quando mostrando dados gerais

---

### 8. Estatísticas (adaptado: `/(tabs)/stats`)
**Mudança:**
- Se ativo selecionado: estatísticas do ativo
- Se nenhum ativo: estatísticas consolidadas de todos os ativos

---

### 9. Configurações (adaptado: `/(tabs)/settings`)
**Adições:**
- Seção "Conta": Nome do cliente, e-mail, logout
- Seção "Ativos": Gerenciar ativos (link para lista)
- Mantém: Média histórica, unidade, exportação, limpeza

---

## Cálculos Consolidados

### Média Percentual Individual (por ativo)
```
Para cada ativo:
  média_com_tecfuel = média das medições com TECFUEL
  média_sem_tecfuel = média das medições sem TECFUEL
  percentual_individual = ((média_com - média_sem) / média_sem) * 100
```

### Média Percentual Consolidada (cliente)
```
Opção 1 (Média das médias):
  percentual_consolidado = média(percentual_individual de cada ativo)

Opção 2 (Ponderada por medições):
  Somar todas as medições com TECFUEL de todos os ativos
  Somar todas as medições sem TECFUEL de todos os ativos
  Calcular percentual global
```

**Decisão:** Usar **Opção 2** (ponderada) para refletir melhor o impacto real.

## Persistência de Dados

### AsyncStorage Keys
```
@fueltracker:client           → Dados do cliente logado
@fueltracker:assets           → Array de todos os ativos
@fueltracker:measurements     → Array de todas as medições (com assetId)
@fueltracker:selectedAssetId  → ID do ativo atualmente selecionado
@fueltracker:settings         → Configurações (mantém estrutura)
```

### Estratégia de Busca
Para otimizar buscas em listas grandes:
1. Manter índice em memória (Map: assetId → Asset)
2. Filtrar medições por assetId usando `.filter()` otimizado
3. Implementar busca incremental com debounce

## Considerações de Performance

### Para 1000+ Ativos
1. **FlatList otimizada**:
   - `initialNumToRender={20}`
   - `maxToRenderPerBatch={10}`
   - `windowSize={5}`
   - `removeClippedSubviews={true}`

2. **Busca eficiente**:
   - Debounce de 300ms
   - Busca em campos indexados (código, nome)
   - Highlight de resultados

3. **Cálculos assíncronos**:
   - Calcular estatísticas consolidadas em background
   - Cache de resultados quando possível

## Melhorias Futuras (Pós-MVP)
- Sincronização com servidor (backend)
- Autenticação com senha/biometria
- Permissões por usuário (admin, operador)
- Relatórios em PDF por ativo ou consolidado
- Notificações de manutenção por ativo
- Geolocalização das medições
