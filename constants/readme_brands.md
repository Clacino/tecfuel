# Atualização de Marcas de Veículos e Máquinas

Este documento explica como atualizar as listas de marcas de veículos e máquinas no aplicativo FuelTracker.

## Localização do Arquivo

As listas de marcas estão localizadas em:
```
/constants/brands.ts
```

## Como Atualizar

### 1. Adicionar Nova Marca de Veículo

Edite o array `VEHICLE_BRANDS` no arquivo `brands.ts`:

```typescript
export const VEHICLE_BRANDS = [
  "Agrale",
  "Audi",
  // ... marcas existentes ...
  "Nova Marca Aqui",  // ← Adicione aqui
  "Outro",
].sort();
```

**Importante:** Mantenha a chamada `.sort()` no final para manter a lista em ordem alfabética.

### 2. Adicionar Nova Marca de Máquina

Edite o array `MACHINE_BRANDS` no arquivo `brands.ts`:

```typescript
export const MACHINE_BRANDS = [
  "Caterpillar",
  "Komatsu",
  // ... marcas existentes ...
  "Nova Marca de Máquina",  // ← Adicione aqui
  "Outro",
].sort();
```

### 3. Remover Marca Descontinuada

Simplesmente remova a linha correspondente do array apropriado.

## Periodicidade Recomendada

- **Revisão trimestral**: Verificar lançamentos de novas marcas no mercado brasileiro
- **Revisão anual**: Remover marcas que saíram do mercado
- **Sob demanda**: Quando usuários reportarem marcas faltantes

## Fontes de Informação

Para manter as listas atualizadas, consulte:

### Veículos:
- Site da ANFAVEA (Associação Nacional dos Fabricantes de Veículos Automotores)
- Catálogos de concessionárias
- Portais de notícias automotivas (Quatro Rodas, Auto Esporte, etc.)

### Máquinas:
- Site da SOBRATEMA (Associação Brasileira de Tecnologia para Equipamentos e Manutenção)
- Feiras do setor (M&T Expo, Agrishow, etc.)
- Catálogos de distribuidores de equipamentos pesados

## Após Atualizar

1. Salve o arquivo `brands.ts`
2. O sistema irá recompilar automaticamente
3. As novas marcas estarão disponíveis imediatamente nas listas suspensas do formulário de cadastro de ativos
4. Não é necessário reiniciar o servidor ou limpar cache

## Estrutura Técnica

O arquivo `brands.ts` exporta:
- `VEHICLE_BRANDS`: Array de strings com marcas de veículos
- `MACHINE_BRANDS`: Array de strings com marcas de máquinas
- `getBrandsByType()`: Função que retorna a lista apropriada baseada no tipo de ativo

A função `getBrandsByType()` é chamada automaticamente pelo formulário quando o usuário seleciona o tipo de ativo (Veículo ou Máquina).
