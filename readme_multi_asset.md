# FuelTracker Multi-Ativo - Documentação Completa

**FuelTracker Multi-Ativo** é um aplicativo móvel para Android e iOS que permite a empresas gerenciar o consumo de combustível de múltiplos veículos e máquinas, com análise comparativa entre medições com e sem a tecnologia TECFUEL.

## Novidades da Versão 2.0

### Suporte Multi-Ativo
- **Gerenciamento de múltiplos ativos**: Cadastre e acompanhe quantos veículos e máquinas precisar (suporta milhares de ativos)
- **Identificação por cliente**: Cada empresa/usuário tem seus próprios dados isolados
- **Busca otimizada**: Encontre rapidamente qualquer ativo por nome, código ou placa

### Dashboards Inteligentes
- **Visão Geral Consolidada**: Média percentual de economia de TODOS os ativos em um único número
- **Dashboard Individual**: Análise detalhada de cada ativo selecionado
- **Rankings de Performance**: Identifique rapidamente os melhores e piores ativos

### Arquitetura Hierárquica
```
Cliente (Empresa)
  ├── Ativo 1 (Caminhão Mercedes)
  │   ├── Medição 1 (com TECFUEL)
  │   ├── Medição 2 (sem TECFUEL)
  │   └── Medição N
  ├── Ativo 2 (Trator John Deere)
  │   └── Medições...
  └── Ativo N
```

## Fluxo de Uso

### 1. Primeiro Acesso
1. **Login**: Insira o nome da empresa ou usuário (sem senha necessária)
2. **Cadastro de Ativo**: Adicione o primeiro veículo ou máquina
3. **Primeira Medição**: Registre o consumo inicial

### 2. Uso Diário
1. **Visão Geral**: Veja a performance consolidada de toda a frota
2. **Selecionar Ativo**: Escolha o veículo/máquina que será abastecido
3. **Adicionar Medição**: Registre km rodados, litros e se usou TECFUEL
4. **Acompanhar Resultados**: Veja a economia percentual em tempo real

### 3. Análise de Dados
- **Dashboard Geral**: Economia consolidada de todos os ativos
- **Top 5 Ativos**: Melhores performances com TECFUEL
- **Ativos com Atenção**: Identifique problemas rapidamente
- **Histórico por Ativo**: Todas as medições de um veículo específico
- **Estatísticas Detalhadas**: Médias, totais e comparativos

## Funcionalidades Principais

### Gestão de Ativos
- **Cadastro Completo**: Nome, código, tipo (veículo/máquina), marca, modelo, ano, placa/série
- **Busca Rápida**: Filtre por qualquer campo
- **Edição e Exclusão**: Gerencie seus ativos facilmente
- **Códigos Únicos**: Sistema automático de geração de códigos

### Registro de Medições
- **Dados Essenciais**: Kilometragem, litros, TECFUEL (sim/não)
- **Cálculo Automático**: Consumo calculado em tempo real
- **Observações**: Campo livre para anotações
- **Vinculação Automática**: Medição sempre vinculada ao ativo selecionado

### Análises e Relatórios
- **Média Consolidada**: Economia percentual de toda a frota
- **Média Individual**: Performance de cada ativo
- **Comparação Dual**: Com TECFUEL vs Sem TECFUEL
- **Comparação Histórica**: Use uma média conhecida como referência
- **Exportação CSV**: Todos os dados em formato universal

### Configurações Avançadas
- **Média Histórica**: Compare com médias conhecidas anteriormente
- **Unidade de Medida**: Alterne entre km/l e l/100km
- **Gestão de Conta**: Visualize dados do cliente e faça logout
- **Gestão de Ativos**: Acesso rápido à lista completa

## Estrutura de Telas

### 1. Login (`/login`)
- Identificação simples por nome/empresa
- Opcional: e-mail para contato
- Sem necessidade de senha
- Dados armazenados localmente

### 2. Visão Geral (`/(tabs)/overview`)
- **Card Principal**: Média percentual consolidada
- **Estatísticas Rápidas**: Total de ativos, medições e km
- **Top 5 Ativos**: Melhores performances
- **Ativos com Atenção**: Piores performances
- **Botão**: Acesso rápido à lista de ativos

### 3. Lista de Ativos (`/assets`)
- **Busca**: Por nome, código, placa ou série
- **Informações**: Última medição e total de registros
- **Ações**: Tocar para selecionar, botão + para adicionar
- **Performance**: Lista otimizada para milhares de itens

### 4. Cadastro de Ativo (`/asset-form`)
- **Campos Obrigatórios**: Nome e código (auto-gerado se vazio)
- **Tipo**: Veículo, Máquina ou Outro
- **Detalhes**: Marca, modelo, ano
- **Identificação**: Placa (veículos) ou Número de Série (máquinas)
- **Observações**: Campo livre

### 5. Dashboard do Ativo (`/(tabs)/asset`)
- **Header**: Nome e código do ativo + botão voltar
- **Card Principal**: Média de consumo do ativo
- **Comparativo**: Economia percentual individual
- **Estatísticas**: Total de km e litros
- **Últimas Medições**: 3 mais recentes
- **Botão FAB**: Adicionar nova medição

### 6. Adicionar Medição (`/add-measurement`)
- **Identificação**: Mostra qual ativo está sendo medido
- **Campos**: Kilometragem, litros, toggle TECFUEL
- **Observações**: Campo opcional
- **Cálculo**: Consumo calculado automaticamente
- **Validação**: Campos obrigatórios e valores positivos

### 7. Histórico (`/(tabs)/history`)
- **Contexto**: Filtrado pelo ativo selecionado
- **Filtros**: Todas / Com TECFUEL / Sem TECFUEL
- **Informações**: Data, consumo, km, litros, observações
- **Ações**: Excluir com confirmação

### 8. Estatísticas (`/(tabs)/stats`)
- **Contexto**: Dados do ativo selecionado
- **Médias**: Geral, com TECFUEL, sem TECFUEL
- **Diferença Percentual**: Comparativo visual
- **Totais**: Km, litros e número de medições
- **Distribuição**: Proporção de uso com/sem TECFUEL

### 9. Configurações (`/(tabs)/settings`)
- **Conta**: Nome, e-mail e logout
- **Ativos**: Link para gerenciamento
- **Média Histórica**: Inserir e ativar comparação
- **Preferências**: Unidade de medida
- **Dados**: Exportar CSV e limpar tudo
- **Sobre**: Informações do app

## Cálculos e Métricas

### Consumo Individual
```
Consumo (km/l) = Kilometragem Rodada / Litros Abastecidos
```

### Média Percentual Individual (por ativo)
```
Média com TECFUEL = média das medições com TECFUEL do ativo
Média sem TECFUEL = média das medições sem TECFUEL do ativo
Percentual = ((Média com - Média sem) / Média sem) × 100
```

### Média Percentual Consolidada (todos os ativos)
```
Total km com TECFUEL = soma de todos os km com TECFUEL de todos os ativos
Total litros com TECFUEL = soma de todos os litros com TECFUEL de todos os ativos
Média consolidada com TECFUEL = Total km / Total litros

Total km sem TECFUEL = soma de todos os km sem TECFUEL de todos os ativos
Total litros sem TECFUEL = soma de todos os litros sem TECFUEL de todos os ativos
Média consolidada sem TECFUEL = Total km / Total litros

Percentual Consolidado = ((Média com - Média sem) / Média sem) × 100
```

**Importante**: O cálculo consolidado usa a **soma ponderada** de todas as medições, não a média das médias individuais. Isso reflete melhor o impacto real do TECFUEL na frota.

## Otimizações de Performance

### Para Listas Grandes (1000+ ativos)
- **FlatList otimizada**: `windowSize={5}`, `initialNumToRender={20}`
- **Virtualização**: Apenas itens visíveis são renderizados
- **Busca com Debounce**: 300ms de delay para evitar re-renders excessivos
- **Remoção de Clipped Views**: `removeClippedSubviews={true}`

### Armazenamento
- **AsyncStorage**: Dados locais, rápidos e privados
- **Estrutura Hierárquica**: Fácil filtragem por ativo
- **Persistência Automática**: Todas as operações salvam imediatamente

## Segurança e Privacidade

- ✅ **Dados Locais**: Tudo armazenado no dispositivo
- ✅ **Sem Servidor**: Não enviamos dados para nenhum lugar
- ✅ **Sem Senha**: Login simples por nome/empresa
- ✅ **Exportação**: Você controla seus dados (CSV)
- ⚠️ **Backup**: Faça exportações periódicas (dados perdidos se desinstalar)

## Tecnologias Utilizadas

- **React Native 0.81** + **Expo SDK 54**
- **TypeScript 5.9** para type safety
- **NativeWind 4** (Tailwind CSS para React Native)
- **AsyncStorage** para persistência local
- **Expo Router 6** para navegação
- **Vitest** para testes unitários

## Testes

O aplicativo possui **38 testes unitários** cobrindo:
- ✅ Cálculos de consumo e estatísticas
- ✅ Filtragem e ordenação de medições
- ✅ Estatísticas consolidadas multi-ativo
- ✅ Performance de ativos
- ✅ Busca e ordenação de ativos
- ✅ Geração de códigos únicos

Execute os testes:
```bash
pnpm test
```

## Casos de Uso

### Transportadora com 50 Caminhões
1. Cadastre todos os caminhões com placas
2. Cada motorista registra abastecimentos no app
3. Gestor visualiza economia consolidada no Dashboard Geral
4. Identifica quais caminhões têm melhor/pior performance
5. Exporta relatório mensal em CSV

### Fazenda com 20 Máquinas
1. Cadastre tratores, colheitadeiras e implementos
2. Operadores registram consumo após cada uso
3. Compare performance com/sem TECFUEL
4. Identifique equipamentos que precisam manutenção
5. Acompanhe economia total da fazenda

### Frota Mista (Veículos + Máquinas)
1. Cadastre todos os ativos (caminhões, vans, empilhadeiras)
2. Use códigos personalizados para organização
3. Busque rapidamente por placa ou código
4. Analise performance individual e consolidada
5. Tome decisões baseadas em dados reais

## Dicas de Uso

### Para Medições Precisas
1. **Sempre encha o tanque**: Garante medições consistentes
2. **Registre imediatamente**: Não confie na memória
3. **Seja consistente**: Use sempre o mesmo método
4. **Considere o tipo de percurso**: Cidade vs rodovia

### Para Análises Confiáveis
1. **Acumule dados**: Mínimo 10 medições por ativo
2. **Alterne com/sem TECFUEL**: Permite comparação justa
3. **Mantenha condições similares**: Compare maçãs com maçãs
4. **Exporte periodicamente**: Backup e análises externas

### Para Gestão Eficiente
1. **Use códigos padronizados**: Facilita organização
2. **Adicione observações**: Contexto é importante
3. **Revise rankings**: Identifique padrões
4. **Compartilhe resultados**: Engaje a equipe

## Limitações Conhecidas

- Dados armazenados apenas localmente (sem sincronização entre dispositivos)
- Sem autenticação com senha (qualquer um com acesso ao dispositivo pode ver os dados)
- Sem backup automático (exportação manual necessária)
- Gráficos de evolução temporal não implementados (planejado para v3.0)

## Roadmap Futuro

### Versão 3.0 (Planejado)
- [ ] Sincronização com servidor (opcional)
- [ ] Autenticação com senha/biometria
- [ ] Permissões por usuário (admin, operador, visualizador)
- [ ] Gráficos de evolução temporal
- [ ] Relatórios em PDF
- [ ] Notificações de manutenção
- [ ] Geolocalização das medições
- [ ] Modo offline com sincronização posterior

## Suporte

Para dúvidas, sugestões ou problemas:
- Consulte esta documentação
- Verifique o arquivo `design-multi-asset.md` para detalhes técnicos
- Entre em contato através do repositório do projeto

## Versão

**Versão atual**: 2.0.0

**Changelog**:
- v2.0.0: Suporte multi-ativo, dashboard consolidado, rankings de performance
- v1.0.0: Versão inicial com ativo único

---

**Desenvolvido para ajudar empresas a maximizar a economia de combustível com tecnologia TECFUEL.**
