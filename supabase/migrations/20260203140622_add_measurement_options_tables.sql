/*
  # Criar tabelas para opções de medição

  1. Novas Tabelas
    - `routes`
      - `id` (uuid, primary key) - Identificador único da rota
      - `company_id` (uuid, foreign key) - Referência à empresa
      - `name` (text) - Nome da rota
      - `description` (text, opcional) - Descrição da rota
      - `created_by` (uuid, foreign key) - Usuário que criou o registro
      - `created_at` (timestamptz) - Data de criação
      - `updated_at` (timestamptz) - Data de última atualização
    
    - `weather_conditions`
      - `id` (uuid, primary key) - Identificador único da condição
      - `company_id` (uuid, foreign key) - Referência à empresa
      - `name` (text) - Nome da condição climática
      - `description` (text, opcional) - Descrição
      - `created_by` (uuid, foreign key) - Usuário que criou o registro
      - `created_at` (timestamptz) - Data de criação
      - `updated_at` (timestamptz) - Data de última atualização
    
    - `weight_categories`
      - `id` (uuid, primary key) - Identificador único da categoria
      - `company_id` (uuid, foreign key) - Referência à empresa
      - `name` (text) - Nome da categoria de peso
      - `description` (text, opcional) - Descrição
      - `created_by` (uuid, foreign key) - Usuário que criou o registro
      - `created_at` (timestamptz) - Data de criação
      - `updated_at` (timestamptz) - Data de última atualização
  
  2. Segurança
    - Habilitar RLS em todas as tabelas
    - Políticas para membros da empresa visualizarem
    - Políticas para membros da empresa criarem
    - Políticas para membros da empresa atualizarem
    - Políticas para membros da empresa deletarem
  
  3. Índices
    - Índices em `company_id` para otimizar consultas
    - Índices para garantir unicidade de nomes por empresa
*/

-- Criar tabela de rotas
CREATE TABLE IF NOT EXISTS routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Criar tabela de condições climáticas
CREATE TABLE IF NOT EXISTS weather_conditions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Criar tabela de categorias de peso
CREATE TABLE IF NOT EXISTS weight_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Criar índices para otimizar consultas
CREATE INDEX IF NOT EXISTS idx_routes_company_id ON routes(company_id);
CREATE INDEX IF NOT EXISTS idx_weather_conditions_company_id ON weather_conditions(company_id);
CREATE INDEX IF NOT EXISTS idx_weight_categories_company_id ON weight_categories(company_id);

-- Garantir nome único por empresa em cada tabela
CREATE UNIQUE INDEX IF NOT EXISTS idx_routes_company_name ON routes(company_id, LOWER(name));
CREATE UNIQUE INDEX IF NOT EXISTS idx_weather_conditions_company_name ON weather_conditions(company_id, LOWER(name));
CREATE UNIQUE INDEX IF NOT EXISTS idx_weight_categories_company_name ON weight_categories(company_id, LOWER(name));

-- Habilitar RLS em todas as tabelas
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE weather_conditions ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_categories ENABLE ROW LEVEL SECURITY;

-- Políticas para ROTAS
CREATE POLICY "Membros podem visualizar rotas da empresa"
  ON routes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = routes.company_id
      AND company_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Membros podem criar rotas"
  ON routes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = routes.company_id
      AND company_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Membros podem atualizar rotas"
  ON routes
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = routes.company_id
      AND company_members.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = routes.company_id
      AND company_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Membros podem deletar rotas"
  ON routes
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = routes.company_id
      AND company_members.user_id = auth.uid()
    )
  );

-- Políticas para CONDIÇÕES CLIMÁTICAS
CREATE POLICY "Membros podem visualizar condições climáticas da empresa"
  ON weather_conditions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = weather_conditions.company_id
      AND company_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Membros podem criar condições climáticas"
  ON weather_conditions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = weather_conditions.company_id
      AND company_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Membros podem atualizar condições climáticas"
  ON weather_conditions
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = weather_conditions.company_id
      AND company_members.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = weather_conditions.company_id
      AND company_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Membros podem deletar condições climáticas"
  ON weather_conditions
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = weather_conditions.company_id
      AND company_members.user_id = auth.uid()
    )
  );

-- Políticas para CATEGORIAS DE PESO
CREATE POLICY "Membros podem visualizar categorias de peso da empresa"
  ON weight_categories
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = weight_categories.company_id
      AND company_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Membros podem criar categorias de peso"
  ON weight_categories
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = weight_categories.company_id
      AND company_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Membros podem atualizar categorias de peso"
  ON weight_categories
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = weight_categories.company_id
      AND company_members.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = weight_categories.company_id
      AND company_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Membros podem deletar categorias de peso"
  ON weight_categories
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = weight_categories.company_id
      AND company_members.user_id = auth.uid()
    )
  );

-- Triggers para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_routes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_routes_updated_at_trigger
  BEFORE UPDATE ON routes
  FOR EACH ROW
  EXECUTE FUNCTION update_routes_updated_at();

CREATE OR REPLACE FUNCTION update_weather_conditions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_weather_conditions_updated_at_trigger
  BEFORE UPDATE ON weather_conditions
  FOR EACH ROW
  EXECUTE FUNCTION update_weather_conditions_updated_at();

CREATE OR REPLACE FUNCTION update_weight_categories_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_weight_categories_updated_at_trigger
  BEFORE UPDATE ON weight_categories
  FOR EACH ROW
  EXECUTE FUNCTION update_weight_categories_updated_at();
