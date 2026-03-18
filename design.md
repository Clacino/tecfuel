# FuelTracker - Design de Interface

## Visão Geral
Aplicativo móvel para controle de consumo de combustível com foco em comparação entre medições com e sem tecnologia TECFUEL. Design otimizado para uso em orientação retrato (9:16) e operação com uma mão, seguindo as diretrizes do Apple Human Interface Guidelines.

## Paleta de Cores
- **Primary (Azul Petróleo)**: #0a7ea4 - Representa combustível e tecnologia
- **Success (Verde)**: #22C55E - Indica economia/melhoria com TECFUEL
- **Warning (Amarelo)**: #F59E0B - Alertas de consumo elevado
- **Error (Vermelho)**: #EF4444 - Consumo acima da média
- **Background**: #ffffff (light) / #151718 (dark)
- **Surface**: #f5f5f5 (light) / #1e2022 (dark) - Cards e superfícies elevadas

## Lista de Telas

### 1. Home (Dashboard Principal)
**Conteúdo:**
- Card destacado com média de consumo atual (km/l)
- Indicador visual de comparação percentual (com/sem TECFUEL ou vs. média histórica)
- Gráfico de linha mostrando evolução do consumo nas últimas medições
- Lista resumida das últimas 3 medições
- Botão de ação flutuante (FAB) para adicionar nova medição

**Funcionalidade:**
- Visualização rápida do status atual do consumo
- Acesso direto para adicionar nova medição
- Navegação para histórico completo

### 2. Adicionar Medição
**Conteúdo:**
- Formulário com campos:
  * Kilometragem rodada (número)
  * Litros abastecidos (número decimal)
  * Toggle: "Usou TECFUEL?" (sim/não)
  * Data/hora (preenchida automaticamente, editável)
  * Campo opcional para observações
- Botões: "Cancelar" e "Salvar"

**Funcionalidade:**
- Validação de campos obrigatórios
- Cálculo automático do consumo (km/l)
- Feedback tátil ao salvar
- Retorno automático para Home após salvar

### 3. Histórico
**Conteúdo:**
- Lista completa de todas as medições
- Cada item mostra:
  * Data e hora
  * Consumo calculado (km/l)
  * Badge indicando "Com TECFUEL" ou "Sem TECFUEL"
  * Ícone de ação para editar/excluir
- Filtros: "Todas" / "Com TECFUEL" / "Sem TECFUEL"
- Opção de ordenação (mais recente/mais antigo)

**Funcionalidade:**
- Scroll infinito com lista de medições
- Swipe para excluir medição
- Tap para editar medição
- Filtros aplicados em tempo real

### 4. Estatísticas
**Conteúdo:**
- Cards com métricas:
  * Média geral de consumo
  * Média com TECFUEL
  * Média sem TECFUEL
  * Diferença percentual entre as médias
  * Total de km rodados
  * Total de litros consumidos
- Gráfico de barras comparando médias (com/sem TECFUEL)
- Gráfico de pizza mostrando proporção de uso (com/sem TECFUEL)

**Funcionalidade:**
- Visualização de dados agregados
- Comparação visual entre categorias
- Período de análise (últimos 30/60/90 dias ou todos)

### 5. Configurações
**Conteúdo:**
- Seção "Média Histórica":
  * Campo para inserir média histórica (km/l)
  * Toggle: "Usar média histórica para comparação"
  * Explicação: quando ativado, compara com média histórica ao invés de com/sem TECFUEL
- Seção "Preferências":
  * Tema (claro/escuro/automático)
  * Unidade de medida (km/l ou l/100km)
- Seção "Dados":
  * Botão "Exportar dados" (CSV)
  * Botão "Limpar todos os dados" (com confirmação)
- Seção "Sobre":
  * Versão do app
  * Informações sobre TECFUEL

**Funcionalidade:**
- Persistência de configurações
- Exportação de dados para backup
- Confirmação antes de ações destrutivas

## Fluxos de Usuário Principais

### Fluxo 1: Adicionar Primeira Medição
1. Usuário abre o app (Home vazia com mensagem de boas-vindas)
2. Toca no botão FAB "+"
3. Preenche formulário de medição
4. Seleciona se usou TECFUEL
5. Toca em "Salvar"
6. Retorna para Home com card de consumo exibido

### Fluxo 2: Comparar Consumo com/sem TECFUEL
1. Usuário adiciona várias medições (algumas com, outras sem TECFUEL)
2. Na Home, visualiza comparação percentual automática
3. Navega para "Estatísticas" via tab bar
4. Visualiza gráficos comparativos detalhados
5. Identifica economia gerada pelo uso de TECFUEL

### Fluxo 3: Usar Média Histórica
1. Usuário navega para "Configurações"
2. Insere média histórica conhecida (ex: 12.5 km/l)
3. Ativa toggle "Usar média histórica"
4. Retorna para Home
5. Visualiza comparação entre consumo atual e média histórica

### Fluxo 4: Editar/Excluir Medição
1. Usuário navega para "Histórico"
2. Desliza item para a esquerda (swipe)
3. Toca em "Excluir" e confirma
4. OU toca no item para editar
5. Modifica campos necessários
6. Salva alterações

## Navegação (Tab Bar)

Estrutura de tabs na parte inferior:
1. **Home** (ícone: house.fill) - Dashboard principal
2. **Histórico** (ícone: list.bullet) - Lista de medições
3. **Estatísticas** (ícone: chart.bar.fill) - Gráficos e análises
4. **Configurações** (ícone: gear) - Ajustes e preferências

## Componentes Visuais Específicos

### Card de Consumo (Home)
- Grande, centralizado, com destaque visual
- Número do consumo em fonte grande (ex: "13.2 km/l")
- Badge colorido indicando status (verde se melhor que referência)
- Comparação percentual abaixo (ex: "+8.5% vs sem TECFUEL")

### Item de Medição (Lista)
- Layout horizontal com informações organizadas
- Esquerda: Data/hora em formato compacto
- Centro: Consumo em destaque
- Direita: Badge "TECFUEL" (verde) ou "Padrão" (cinza)
- Ícone de chevron indicando ação disponível

### Gráfico de Linha (Home)
- Últimas 10 medições
- Pontos diferenciados por cor (com/sem TECFUEL)
- Linha de referência para média histórica (se configurada)
- Eixo X: datas simplificadas
- Eixo Y: consumo em km/l

## Interações e Feedback

### Adicionar Medição
- Botão FAB com animação de escala ao pressionar
- Haptic feedback ao salvar
- Toast de confirmação: "Medição adicionada com sucesso"

### Exclusão
- Swipe gesture para revelar botão de exclusão
- Confirmação via modal: "Tem certeza que deseja excluir?"
- Haptic feedback ao confirmar exclusão

### Navegação
- Transições suaves entre telas
- Haptic feedback leve ao trocar de tab
- Estado ativo do tab claramente indicado

## Considerações de Design

1. **Acessibilidade**: Tamanhos de fonte adequados, contraste suficiente, suporte a modo escuro
2. **Performance**: Lista virtualizada para histórico extenso
3. **Dados vazios**: Estados vazios com ilustrações e CTAs claros
4. **Validação**: Feedback imediato em campos de formulário
5. **Persistência**: Dados salvos localmente com AsyncStorage (sem necessidade de servidor)
