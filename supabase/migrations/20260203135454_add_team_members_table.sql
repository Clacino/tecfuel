/*
  # Criar tabela de membros da equipe

  1. Nova Tabela
    - `team_members_data`
      - `id` (uuid, primary key) - Identificador único do membro
      - `company_id` (uuid, foreign key) - Referência à empresa
      - `full_name` (text) - Nome completo do membro
      - `email` (text) - E-mail do membro
      - `phone` (text) - Telefone/WhatsApp do membro
      - `cpf` (text) - CPF do membro (formatado)
      - `created_by` (uuid, foreign key) - Usuário que criou o registro
      - `created_at` (timestamptz) - Data de criação
      - `updated_at` (timestamptz) - Data de última atualização
  
  2. Segurança
    - Habilitar RLS na tabela `team_members_data`
    - Política para membros da empresa visualizarem membros da equipe
    - Política para membros da empresa criarem novos membros
    - Política para membros da empresa atualizarem membros
    - Política para membros da empresa deletarem membros
  
  3. Índices
    - Índice em `company_id` para otimizar consultas
    - Índice em `cpf` para garantir unicidade por empresa
    - Índice em `email` para otimizar buscas
*/

-- Criar tabela de membros da equipe
CREATE TABLE IF NOT EXISTS team_members_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  cpf text NOT NULL,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Criar índices para otimizar consultas
CREATE INDEX IF NOT EXISTS idx_team_members_data_company_id ON team_members_data(company_id);
CREATE INDEX IF NOT EXISTS idx_team_members_data_email ON team_members_data(email);

-- Garantir CPF único por empresa
CREATE UNIQUE INDEX IF NOT EXISTS idx_team_members_data_company_cpf ON team_members_data(company_id, cpf);

-- Habilitar RLS
ALTER TABLE team_members_data ENABLE ROW LEVEL SECURITY;

-- Política para visualizar membros da equipe (membros da mesma empresa)
CREATE POLICY "Membros podem visualizar equipe da empresa"
  ON team_members_data
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = team_members_data.company_id
      AND company_members.user_id = auth.uid()
    )
  );

-- Política para criar membros da equipe (membros da empresa)
CREATE POLICY "Membros podem adicionar membros à equipe"
  ON team_members_data
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = team_members_data.company_id
      AND company_members.user_id = auth.uid()
    )
  );

-- Política para atualizar membros da equipe (membros da empresa)
CREATE POLICY "Membros podem atualizar membros da equipe"
  ON team_members_data
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = team_members_data.company_id
      AND company_members.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = team_members_data.company_id
      AND company_members.user_id = auth.uid()
    )
  );

-- Política para deletar membros da equipe (membros da empresa)
CREATE POLICY "Membros podem deletar membros da equipe"
  ON team_members_data
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = team_members_data.company_id
      AND company_members.user_id = auth.uid()
    )
  );

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_team_members_data_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_team_members_data_updated_at_trigger
  BEFORE UPDATE ON team_members_data
  FOR EACH ROW
  EXECUTE FUNCTION update_team_members_data_updated_at();
