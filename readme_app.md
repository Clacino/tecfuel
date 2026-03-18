# FuelTracker - Aplicativo de Controle de Consumo de Combustível

**FuelTracker** é um aplicativo móvel para Android e iOS que permite registrar e analisar o consumo de combustível do seu veículo, com foco especial na comparação entre medições realizadas com e sem a tecnologia TECFUEL.

## Funcionalidades Principais

### 1. Registro de Medições
O aplicativo permite registrar cada abastecimento com as seguintes informações:
- **Kilometragem rodada**: Distância percorrida desde o último abastecimento
- **Litros abastecidos**: Quantidade de combustível adicionada ao tanque
- **Uso de TECFUEL**: Indicação se o abastecimento utilizou a tecnologia TECFUEL
- **Observações**: Campo opcional para anotações adicionais
- **Data e hora**: Registradas automaticamente

O consumo (km/l) é calculado automaticamente a partir dos dados inseridos.

### 2. Dashboard Inteligente
A tela inicial apresenta uma visão geral do seu consumo:
- **Card de consumo atual**: Exibe a média de consumo de todas as medições
- **Comparação percentual**: Mostra a diferença entre consumo com e sem TECFUEL (ou vs. média histórica)
- **Estatísticas rápidas**: Total de quilômetros rodados e litros consumidos
- **Últimas medições**: Lista das 3 medições mais recentes
- **Botão de ação rápida**: Adicione novas medições com um toque

### 3. Histórico Completo
Visualize todas as suas medições em uma lista organizada:
- **Filtros**: Visualize todas as medições, apenas com TECFUEL ou apenas sem TECFUEL
- **Detalhes completos**: Data, hora, consumo, kilometragem, litros e observações
- **Exclusão fácil**: Remova medições indesejadas com confirmação de segurança

### 4. Estatísticas Detalhadas
Análise completa do seu consumo de combustível:
- **Média geral**: Consumo médio de todas as medições
- **Média com TECFUEL**: Consumo médio das medições com tecnologia TECFUEL
- **Média sem TECFUEL**: Consumo médio das medições padrão
- **Diferença percentual**: Comparação entre as duas médias
- **Totais acumulados**: Quilômetros, litros e número de medições
- **Distribuição de uso**: Proporção de medições com e sem TECFUEL

### 5. Configurações Flexíveis
Personalize o aplicativo de acordo com suas necessidades:
- **Média histórica**: Insira uma média de consumo conhecida para comparação
- **Modo de comparação**: Escolha entre comparar com/sem TECFUEL ou com média histórica
- **Unidade de medida**: Alterne entre km/l e l/100km
- **Exportação de dados**: Exporte todas as medições em formato CSV
- **Limpeza de dados**: Remova todas as medições (com confirmação)

## Como Usar

### Primeira Medição
1. Abra o aplicativo
2. Toque no botão **"+"** (flutuante ou no centro da tela)
3. Preencha os dados:
   - Kilometragem rodada desde o último abastecimento
   - Litros abastecidos
   - Ative o toggle se usou TECFUEL
4. Adicione observações se desejar
5. Toque em **"Salvar Medição"**

### Acompanhando o Consumo
- **Home**: Visualize a média atual e as últimas medições
- **Histórico**: Navegue pela aba "Histórico" para ver todas as medições
- **Estatísticas**: Acesse a aba "Estatísticas" para análise detalhada

### Comparando com Média Histórica
1. Navegue para **Configurações**
2. Insira sua média histórica conhecida (ex: 12.5 km/l)
3. Toque em **"Salvar Média"**
4. Ative o toggle **"Usar média histórica"**
5. Retorne ao Dashboard para ver a comparação

### Exportando Dados
1. Vá para **Configurações**
2. Toque em **"Exportar dados (CSV)"**
3. Escolha onde salvar ou compartilhar o arquivo

## Entendendo a Tecnologia TECFUEL

O aplicativo foi desenvolvido especificamente para ajudar usuários da tecnologia TECFUEL a medir e comprovar a economia de combustível. Ao registrar medições com e sem TECFUEL, você pode:

- **Quantificar a economia**: Ver exatamente quanto a mais seu veículo rende com TECFUEL
- **Acompanhar tendências**: Observar se a economia se mantém ao longo do tempo
- **Tomar decisões**: Avaliar se o investimento em TECFUEL compensa

## Dicas de Uso

### Para Medições Precisas
1. **Abasteça sempre até encher o tanque**: Isso garante medições consistentes
2. **Registre imediatamente**: Anote os dados logo após o abastecimento
3. **Seja consistente**: Use sempre o mesmo método de medição
4. **Considere o tipo de percurso**: Rodovias e cidade têm consumos diferentes

### Para Comparações Confiáveis
1. **Acumule dados**: Quanto mais medições, mais confiável a comparação
2. **Alterne entre com/sem TECFUEL**: Faça medições intercaladas para comparação justa
3. **Mantenha condições similares**: Compare medições feitas em condições parecidas (mesmo tipo de percurso, clima, etc.)

## Armazenamento de Dados

Todos os dados são armazenados **localmente no seu dispositivo** usando AsyncStorage. Isso significa:
- ✅ Seus dados são privados e não são enviados para nenhum servidor
- ✅ O aplicativo funciona offline
- ✅ Não há necessidade de criar conta ou fazer login
- ⚠️ Se você desinstalar o aplicativo, os dados serão perdidos (faça backup exportando para CSV)

## Suporte e Feedback

Este aplicativo foi desenvolvido para ajudar você a controlar e otimizar o consumo de combustível do seu veículo. Se você tiver sugestões de melhorias ou encontrar algum problema, entre em contato através do repositório do projeto.

## Versão

**Versão atual**: 1.0.0

---

**Desenvolvido com React Native e Expo** para proporcionar a melhor experiência em dispositivos Android e iOS.
