# Tipos Personalizados de Ativos

## Visão Geral

O sistema agora suporta tipos personalizados para veículos e máquinas. Quando o usuário seleciona "Outros" no formulário de cadastro, pode digitar um tipo customizado que será exibido em todas as telas do aplicativo.

## Como Funciona

### 1. Cadastro de Ativo

Ao cadastrar ou editar um ativo:

#### Para Veículos:
1. Selecione "Veículo" como categoria principal
2. No campo "Tipo de Veículo", escolha uma das opções:
   - Caminhão
   - Ônibus
   - Automóvel
   - **Outros** ← Permite digitação customizada

3. Se selecionar "Outros", aparece um campo de texto:
   - **"Especifique o tipo"**
   - Exemplo: "Motocicleta", "Van", "Pickup", etc.

#### Para Máquinas:
1. Selecione "Máquina" como categoria principal
2. No campo "Tipo de Máquina", escolha uma das opções:
   - Escavadeira
   - Retroescavadeira
   - Pá Carregadeira
   - Motoniveladora
   - Rolo Compactador
   - Trator de Esteiras
   - Caminhão Basculante
   - Guindaste
   - Empilhadeira
   - Plataforma Elevatória
   - Compressor
   - Gerador
   - **Outros** ← Permite digitação customizada

3. Se selecionar "Outros", aparece um campo de texto:
   - **"Especifique o tipo"**
   - Exemplo: "Betoneira", "Trator Agrícola", "Guincho", etc.

#### Para Categoria "Outro":
1. Selecione "Outro" como categoria principal
2. Sempre aparece o campo de texto:
   - **"Qual?"**
   - Exemplo: "Gerador", "Compressor de Ar", etc.

### 2. Exibição do Tipo

Em todas as telas do app, o tipo personalizado é exibido normalmente:

#### Na Tela de Ativos:
```
┌─────────────────────────────┐
│ Trator John Deere      [Máquina] │  ← Badge da categoria
│ MAQ-015                     │
│ Placa: N/A                 │
│                             │
│ Tipo: Trator Agrícola      │  ← Tipo customizado digitado
│ Marca/Modelo: John Deere 5075E │
│ ID TECFUEL: TF-98765       │
│                             │
│ Última medição: 8.2 km/l   │
└─────────────────────────────┘
```

#### No Dashboard (Overview):
Cards de "Necessitam Atenção" e "Top Performances" mostram:
```
Nome do Ativo
Trator Agrícola • John Deere 5075E
8.2 km/l
-15.3% vs média
```

### 3. Comportamento Especial

#### Edição de Tipo Customizado:
- Ao editar um ativo com tipo customizado, o picker mostra "Outros"
- O campo de texto aparece preenchido com o valor customizado
- O usuário pode:
  - **Manter o valor customizado** (continuar editando o texto)
  - **Trocar para um tipo padrão** (selecionar outra opção do picker)

#### Validação:
- O campo de tipo customizado é **obrigatório** quando "Outros" está selecionado
- Não pode ficar vazio ao salvar

## Exemplos de Uso

### Exemplo 1: Cadastro de Motocicleta
1. Categoria: **Veículo**
2. Tipo de Veículo: **Outros**
3. Especifique o tipo: **Motocicleta**
4. Resultado exibido: `Tipo: Motocicleta`

### Exemplo 2: Cadastro de Betoneira
1. Categoria: **Máquina**
2. Tipo de Máquina: **Outros**
3. Especifique o tipo: **Betoneira**
4. Resultado exibido: `Tipo: Betoneira`

### Exemplo 3: Cadastro de Gerador Portátil
1. Categoria: **Outro**
2. Qual?: **Gerador Portátil**
3. Unidade de Medida: **L/hora**
4. Resultado exibido: `Tipo: Gerador Portátil`

## Integração com Badge de Categoria

O tipo customizado **complementa** o badge de categoria no canto superior direito:

| Badge (canto) | Campo "Tipo:"     | Significado                           |
|--------------|-------------------|---------------------------------------|
| 🔵 Veículo    | Motocicleta       | É um veículo do tipo Motocicleta      |
| 🔵 Máquina    | Betoneira         | É uma máquina do tipo Betoneira       |
| 🔵 Outro      | Gerador Portátil  | É um equipamento tipo Gerador Portátil|

**Não há redundância**: O badge mostra a categoria ampla, o campo "Tipo:" mostra o subtipo específico.

## Benefícios

1. **Flexibilidade**: Suporta qualquer tipo de equipamento
2. **Organização**: Mantém a estrutura de categorias principais
3. **Clareza**: Exibição consistente em todas as telas
4. **Rastreabilidade**: Tipos customizados são salvos no banco de dados no campo `subType`

## Armazenamento

O tipo customizado é armazenado no campo `subType` do banco de dados, da mesma forma que os tipos padrões:

```typescript
interface Asset {
  // ...
  type: 'vehicle' | 'machine' | 'other';  // Categoria principal
  subType?: string;  // Tipo específico (padrão ou customizado)
  // ...
}
```

Não há diferença técnica entre tipos padrão e customizados no armazenamento.
