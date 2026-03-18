/*
  # Adicionar Campos Completos de Perfil da Empresa

  ## Descrição
  Esta migration expande a tabela `companies` para incluir todos os dados necessários
  para um cadastro empresarial completo, adequado para empresas brasileiras.

  ## Mudanças

  ### 1. Novos Campos na Tabela `companies`

  #### Dados Cadastrais
    - `razao_social` (text) - Razão social da empresa
    - `nome_fantasia` (text) - Nome fantasia
    - `cnpj` (text, unique) - CNPJ formatado
    - `inscricao_estadual` (text) - Inscrição estadual
    - `inscricao_municipal` (text) - Inscrição municipal

  #### Endereço
    - `cep` (text) - CEP
    - `endereco` (text) - Logradouro (rua, avenida, etc)
    - `numero` (text) - Número do endereço
    - `complemento` (text) - Complemento
    - `bairro` (text) - Bairro
    - `cidade` (text) - Cidade
    - `estado` (text) - Estado (UF)

  #### Contato
    - `telefone` (text) - Telefone principal
    - `email_contato` (text) - E-mail de contato
    - `website` (text) - Website

  #### Informações Gerais
    - `logo_url` (text) - URL do logo
    - `setor_atividade` (text) - Setor/ramo de atividade
    - `numero_funcionarios` (integer) - Número aproximado de funcionários
    - `data_fundacao` (date) - Data de fundação

  #### Responsável Legal
    - `responsavel_nome` (text) - Nome do responsável
    - `responsavel_cpf` (text) - CPF do responsável
    - `responsavel_cargo` (text) - Cargo do responsável

  #### Controle
    - `profile_completed_at` (timestamp) - Quando o perfil foi completado
    - `profile_completion_percentage` (integer) - Percentual de completude

  ### 2. Índices
    - Índice único no campo `cnpj` para buscas rápidas e garantir unicidade
    - Índice no campo `razao_social` para buscas por nome

  ### 3. Segurança
    - Políticas RLS já existentes na tabela continuam válidas
*/

-- Adicionar campos de dados cadastrais
ALTER TABLE companies 
ADD COLUMN IF NOT EXISTS razao_social text,
ADD COLUMN IF NOT EXISTS nome_fantasia text,
ADD COLUMN IF NOT EXISTS cnpj text,
ADD COLUMN IF NOT EXISTS inscricao_estadual text,
ADD COLUMN IF NOT EXISTS inscricao_municipal text;

-- Adicionar campos de endereço
ALTER TABLE companies
ADD COLUMN IF NOT EXISTS cep text,
ADD COLUMN IF NOT EXISTS endereco text,
ADD COLUMN IF NOT EXISTS numero text,
ADD COLUMN IF NOT EXISTS complemento text,
ADD COLUMN IF NOT EXISTS bairro text,
ADD COLUMN IF NOT EXISTS cidade text,
ADD COLUMN IF NOT EXISTS estado text;

-- Adicionar campos de contato
ALTER TABLE companies
ADD COLUMN IF NOT EXISTS telefone text,
ADD COLUMN IF NOT EXISTS email_contato text,
ADD COLUMN IF NOT EXISTS website text;

-- Adicionar campos de informações gerais
ALTER TABLE companies
ADD COLUMN IF NOT EXISTS logo_url text,
ADD COLUMN IF NOT EXISTS setor_atividade text,
ADD COLUMN IF NOT EXISTS numero_funcionarios integer,
ADD COLUMN IF NOT EXISTS data_fundacao date;

-- Adicionar campos de responsável legal
ALTER TABLE companies
ADD COLUMN IF NOT EXISTS responsavel_nome text,
ADD COLUMN IF NOT EXISTS responsavel_cpf text,
ADD COLUMN IF NOT EXISTS responsavel_cargo text;

-- Adicionar campos de controle
ALTER TABLE companies
ADD COLUMN IF NOT EXISTS profile_completed_at timestamptz,
ADD COLUMN IF NOT EXISTS profile_completion_percentage integer DEFAULT 0;

-- Criar índice único no CNPJ (se não existir)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'companies' AND indexname = 'companies_cnpj_unique'
  ) THEN
    CREATE UNIQUE INDEX companies_cnpj_unique ON companies(cnpj) WHERE cnpj IS NOT NULL;
  END IF;
END $$;

-- Criar índice na razão social para buscas
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'companies' AND indexname = 'companies_razao_social_idx'
  ) THEN
    CREATE INDEX companies_razao_social_idx ON companies(razao_social);
  END IF;
END $$;

-- Atualizar empresas existentes para usar o campo 'name' como nome_fantasia se ainda não tiverem
UPDATE companies 
SET nome_fantasia = name 
WHERE nome_fantasia IS NULL AND name IS NOT NULL;