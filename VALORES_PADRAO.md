# Valores Padrão para Medições

Este documento descreve os valores padrão implementados para facilitar o registro de medições no aplicativo.

## Visão Geral

O sistema agora inicializa automaticamente valores padrão para **Condições Climáticas** e **Categorias de Peso** quando uma empresa acessa esses recursos pela primeira vez.

## Valores Padrão

### Condições Climáticas

| Nome | Descrição |
|------|-----------|
| Sol | Tempo ensolarado e seco |
| Nublado | Céu encoberto |
| Chuva Leve | Chuva fraca |
| Chuva Forte | Chuva intensa |
| Neblina | Baixa visibilidade |
| Vento Forte | Ventos intensos |

### Categorias de Peso

| Nome | Descrição |
|------|-----------|
| Vazio | Veículo sem carga |
| Leve | Carga até 25% da capacidade |
| Médio | Carga entre 25% e 50% da capacidade |
| Pesado | Carga entre 50% e 75% da capacidade |
| Muito Pesado | Carga entre 75% e 100% da capacidade |
| Capacidade Máxima | Carga na capacidade máxima |

## Como Funciona

1. **Inicialização Automática**: Quando o usuário acessa a tela "Nova Medição" pela primeira vez, o sistema verifica se a empresa possui condições climáticas e categorias de peso cadastradas.

2. **Inserção no Banco de Dados**: Se não houver valores cadastrados, o sistema automaticamente insere os valores padrão no banco de dados Supabase.

3. **Personalização**: Os usuários podem:
   - Editar os valores padrão
   - Remover valores que não sejam relevantes
   - Adicionar novos valores personalizados

4. **Gerenciamento**: Todos os valores podem ser gerenciados através da tela **Configurações > Opções de Medição**.

## Rotas

As rotas **não** possuem valores padrão, pois são específicas de cada empresa. Elas são:
- Salvas automaticamente quando digitadas na tela "Nova Medição"
- Gerenciadas na tela de configurações
- Sugerem valores previamente usados através da lista suspensa

## Persistência

Todos os valores são:
- Armazenados no banco de dados Supabase
- Compartilhados entre todos os usuários da mesma empresa
- Sincronizados automaticamente entre dispositivos

## Benefícios

- **Facilita o uso inicial**: Usuários novos já têm opções prontas para usar
- **Padronização**: Facilita a análise de dados ao usar categorias consistentes
- **Flexibilidade**: Permite personalização completa conforme as necessidades da empresa
- **Orientação**: As descrições ajudam usuários a entender cada categoria
