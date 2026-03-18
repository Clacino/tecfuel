/*
  # Adicionar Soft Delete para Assets e Measurements

  1. Alterações
    - Adicionar coluna `deleted_at` às tabelas `assets` e `measurements`
    - Adicionar coluna `deleted_by` para rastreabilidade
    - Criar índices para melhor performance em queries
    - Atualizar políticas RLS para excluir registros deletados

  2. Segurança
    - Políticas RLS atualizadas para respeitar soft delete
    - Apenas usuários autenticados podem fazer soft delete
    - Histórico preservado para auditoria

  3. Performance
    - Índices adicionados em `deleted_at` para filtros eficientes
    - Índices compostos para queries comuns
*/

-- Adicionar colunas de soft delete para assets
ALTER TABLE assets
ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
ADD COLUMN IF NOT EXISTS deleted_by uuid REFERENCES auth.users(id);

-- Adicionar colunas de soft delete para measurements
ALTER TABLE measurements
ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
ADD COLUMN IF NOT EXISTS deleted_by uuid REFERENCES auth.users(id);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_assets_deleted_at ON assets(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_measurements_deleted_at ON measurements(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_assets_company_not_deleted ON assets(company_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_measurements_asset_not_deleted ON measurements(asset_id) WHERE deleted_at IS NULL;

-- Recriar políticas para assets excluindo registros deletados
DROP POLICY IF EXISTS "Users can view assets from their company" ON assets;
CREATE POLICY "Users can view assets from their company"
  ON assets FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM company_members WHERE user_id = auth.uid()
    )
    AND deleted_at IS NULL
  );

DROP POLICY IF EXISTS "Users can insert assets in their company" ON assets;
CREATE POLICY "Users can insert assets in their company"
  ON assets FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM company_members WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update assets in their company" ON assets;
CREATE POLICY "Users can update assets in their company"
  ON assets FOR UPDATE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM company_members WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM company_members WHERE user_id = auth.uid()
    )
  );

-- Política para soft delete de assets
DROP POLICY IF EXISTS "Users can soft delete assets in their company" ON assets;
CREATE POLICY "Users can soft delete assets in their company"
  ON assets FOR UPDATE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM company_members WHERE user_id = auth.uid()
    )
    AND deleted_at IS NULL
  );

-- Recriar políticas para measurements excluindo registros deletados
DROP POLICY IF EXISTS "Users can view measurements" ON measurements;
CREATE POLICY "Users can view measurements"
  ON measurements FOR SELECT
  TO authenticated
  USING (
    asset_id IN (
      SELECT a.id FROM assets a
      INNER JOIN company_members cm ON a.company_id = cm.company_id
      WHERE cm.user_id = auth.uid() AND a.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

DROP POLICY IF EXISTS "Users can insert measurements" ON measurements;
CREATE POLICY "Users can insert measurements"
  ON measurements FOR INSERT
  TO authenticated
  WITH CHECK (
    asset_id IN (
      SELECT a.id FROM assets a
      INNER JOIN company_members cm ON a.company_id = cm.company_id
      WHERE cm.user_id = auth.uid() AND a.deleted_at IS NULL
    )
  );

DROP POLICY IF EXISTS "Users can update measurements" ON measurements;
CREATE POLICY "Users can update measurements"
  ON measurements FOR UPDATE
  TO authenticated
  USING (
    asset_id IN (
      SELECT a.id FROM assets a
      INNER JOIN company_members cm ON a.company_id = cm.company_id
      WHERE cm.user_id = auth.uid() AND a.deleted_at IS NULL
    )
  )
  WITH CHECK (
    asset_id IN (
      SELECT a.id FROM assets a
      INNER JOIN company_members cm ON a.company_id = cm.company_id
      WHERE cm.user_id = auth.uid() AND a.deleted_at IS NULL
    )
  );

-- Política para soft delete de measurements
DROP POLICY IF EXISTS "Users can soft delete measurements" ON measurements;
CREATE POLICY "Users can soft delete measurements"
  ON measurements FOR UPDATE
  TO authenticated
  USING (
    asset_id IN (
      SELECT a.id FROM assets a
      INNER JOIN company_members cm ON a.company_id = cm.company_id
      WHERE cm.user_id = auth.uid() AND a.deleted_at IS NULL
    )
    AND deleted_at IS NULL
  );

-- Função helper para soft delete de assets
CREATE OR REPLACE FUNCTION soft_delete_asset(asset_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE assets
  SET deleted_at = NOW(),
      deleted_by = auth.uid(),
      updated_at = NOW()
  WHERE id = asset_id
    AND deleted_at IS NULL
    AND company_id IN (
      SELECT company_id FROM company_members WHERE user_id = auth.uid()
    );
END;
$$;

-- Função helper para soft delete de measurements
CREATE OR REPLACE FUNCTION soft_delete_measurement(measurement_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE measurements
  SET deleted_at = NOW(),
      deleted_by = auth.uid(),
      updated_at = NOW()
  WHERE id = measurement_id
    AND deleted_at IS NULL
    AND asset_id IN (
      SELECT a.id FROM assets a
      INNER JOIN company_members cm ON a.company_id = cm.company_id
      WHERE cm.user_id = auth.uid() AND a.deleted_at IS NULL
    );
END;
$$;

-- Função para restaurar assets deletados
CREATE OR REPLACE FUNCTION restore_asset(asset_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE assets
  SET deleted_at = NULL,
      deleted_by = NULL,
      updated_at = NOW()
  WHERE id = asset_id
    AND deleted_at IS NOT NULL
    AND company_id IN (
      SELECT company_id FROM company_members
      WHERE user_id = auth.uid() AND role IN ('admin', 'owner')
    );
END;
$$;

-- Função para restaurar measurements deletados
CREATE OR REPLACE FUNCTION restore_measurement(measurement_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE measurements
  SET deleted_at = NULL,
      deleted_by = NULL,
      updated_at = NOW()
  WHERE id = measurement_id
    AND deleted_at IS NOT NULL
    AND asset_id IN (
      SELECT a.id FROM assets a
      INNER JOIN company_members cm ON a.company_id = cm.company_id
      WHERE cm.user_id = auth.uid() AND cm.role IN ('admin', 'owner')
    );
END;
$$;

-- Criar view para assets ativos (não deletados)
CREATE OR REPLACE VIEW active_assets AS
SELECT * FROM assets WHERE deleted_at IS NULL;

-- Criar view para measurements ativos (não deletados)
CREATE OR REPLACE VIEW active_measurements AS
SELECT * FROM measurements WHERE deleted_at IS NULL;

-- Comentários para documentação
COMMENT ON COLUMN assets.deleted_at IS 'Timestamp de quando o asset foi soft deleted. NULL = ativo';
COMMENT ON COLUMN assets.deleted_by IS 'ID do usuário que fez o soft delete';
COMMENT ON COLUMN measurements.deleted_at IS 'Timestamp de quando a medição foi soft deleted. NULL = ativa';
COMMENT ON COLUMN measurements.deleted_by IS 'ID do usuário que fez o soft delete';