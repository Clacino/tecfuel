# Melhorias na Exibição de Ativos

## Resumo das Mudanças

Adicionadas novas informações nos cards dos ativos para melhor identificação e rastreamento.

## Campos Adicionados

### 1. **Tipo do Ativo**
- Exibe o tipo principal (Veículo, Máquina, Outro)
- Inclui subtipo quando disponível (ex: "Veículo - Caminhão", "Máquina - Empilhadeira")

### 2. **Marca/Modelo**
- Mostra a marca e modelo do ativo
- Exibe "N/A" quando não cadastrado
- Formato: "Marca Modelo" (ex: "Mercedes-Benz 1620")

### 3. **ID TECFUEL**
- Identificador único do TECFUEL associado ao ativo
- Exibe "Não cadastrado" quando não preenchido (em itálico e cor atenuada)
- Útil para rastreamento e associação com sistema TECFUEL

## Arquivos Modificados

### 1. `/lib/types.ts`
- ✅ Adicionado campo `tecfuelId?: string` na interface `Asset`

### 2. `/lib/utils/asset-formatters.ts` (NOVO)
- ✅ `formatAssetType()` - Traduz tipo de ativo para português
- ✅ `getAssetTypeLabel()` - Retorna label descritivo com tipo e subtipo
- ✅ `formatAssetBrandModel()` - Formata marca e modelo
- ✅ `formatTecfuelId()` - Formata ID TECFUEL para exibição
- ✅ `ASSET_SUBTYPES` - Constantes com subtipos disponíveis

### 3. `/lib/storage-supabase.ts`
- ✅ Adicionado mapeamento de `tecfuel_id` no `loadAssets()`
- ✅ Adicionado campo `tecfuel_id` no `addAsset()`
- ✅ Adicionado campo `tecfuel_id` no `updateAsset()`

### 4. `/app/(tabs)/assets.tsx`
- ✅ Adicionados novos estilos para detalhes do ativo
- ✅ Seção de detalhes com Tipo, Marca/Modelo e ID TECFUEL
- ✅ Importado utilitários de formatação

### 5. `/app/(tabs)/overview.tsx`
- ✅ Cards de "Necessitam Atenção" agora mostram tipo e marca/modelo
- ✅ Cards de "Top Performances" agora mostram tipo e marca/modelo
- ✅ Melhor identificação visual dos ativos nos highlights

## Exemplo Visual

### Antes:
```
┌─────────────────────────────┐
│ Caminhão Mercedes 001  [Veículo] │
│ CAM-001                     │
│ Placa: ABC-1234            │
│                             │
│ Última medição: 12.5 km/l  │
└─────────────────────────────┘
```

### Depois:
```
┌─────────────────────────────┐
│ Caminhão Mercedes 001  [Veículo] │  ← Badge azul no canto
│ CAM-001                     │
│ Placa: ABC-1234            │
│                             │
│ Tipo: Caminhão             │  ← Apenas subtipo (sem duplicar "Veículo")
│ Marca/Modelo: Mercedes 1620 │
│ ID TECFUEL: TF-12345       │
│                             │
│ Última medição: 12.5 km/l  │
└─────────────────────────────┘
```

**Nota**: Como a categoria "Veículo/Máquina/Outro" já aparece no badge azul no canto superior direito, o campo "Tipo:" exibe apenas o subtipo específico (Caminhão, Empilhadeira, etc.), evitando redundância.

## Benefícios

1. **Melhor Identificação**: Facilita identificar rapidamente o tipo de equipamento
2. **Rastreamento TECFUEL**: ID TECFUEL visível para fácil referência
3. **Informação Contextual**: Marca e modelo ajudam na gestão da frota
4. **Consistência**: Mesmas informações exibidas em todas as telas (Assets, Overview, Analysis)
5. **UX Melhorada**: Mais contexto sem sobrecarregar visualmente

## Compatibilidade

- ✅ Totalmente compatível com dados existentes
- ✅ Campos opcionais - não quebra dados sem marca/modelo/tecfuelId
- ✅ Formatação inteligente - esconde campos vazios ou mostra "N/A"
- ✅ Suporte a banco de dados Supabase
