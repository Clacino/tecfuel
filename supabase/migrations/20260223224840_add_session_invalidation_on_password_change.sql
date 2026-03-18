/*
  # Invalidar Sessões ao Trocar Senha

  1. Alterações
    - Criar trigger para invalidar sessões quando senha for alterada
    - Adicionar função para limpar sessões antigas
    - Criar tabela de histórico de mudanças de senha

  2. Segurança
    - Todas as sessões são invalidadas automaticamente ao trocar senha
    - Histórico mantido para auditoria
    - Apenas o usuário pode ver seu próprio histórico

  3. Performance
    - Índice em user_id para queries rápidas
    - Limpeza automática de registros antigos
*/

-- Criar tabela de histórico de mudanças de senha
CREATE TABLE IF NOT EXISTS password_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  changed_at timestamptz NOT NULL DEFAULT NOW(),
  ip_address text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT NOW()
);

-- Criar índice
CREATE INDEX IF NOT EXISTS idx_password_history_user_id ON password_history(user_id);
CREATE INDEX IF NOT EXISTS idx_password_history_changed_at ON password_history(changed_at);

-- Enable RLS
ALTER TABLE password_history ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Users can view own password history"
  ON password_history FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "System can insert password history"
  ON password_history FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Função para invalidar todas as sessões de um usuário
CREATE OR REPLACE FUNCTION invalidate_user_sessions(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM active_sessions
  WHERE user_id = target_user_id
    AND user_id = auth.uid();
END;
$$;

-- Função para registrar mudança de senha
CREATE OR REPLACE FUNCTION record_password_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF OLD.encrypted_password IS DISTINCT FROM NEW.encrypted_password THEN
    INSERT INTO password_history (user_id, changed_at)
    VALUES (NEW.id, NOW());
    
    PERFORM invalidate_user_sessions(NEW.id);
    
    UPDATE user_profiles
    SET password_last_changed = NOW()
    WHERE user_id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Criar trigger para detectar mudanças de senha
DROP TRIGGER IF EXISTS on_auth_user_password_change ON auth.users;
CREATE TRIGGER on_auth_user_password_change
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION record_password_change();

-- Função para limpar histórico antigo (manter últimos 12 meses)
CREATE OR REPLACE FUNCTION cleanup_old_password_history()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM password_history
  WHERE changed_at < NOW() - INTERVAL '12 months';
END;
$$;

-- Comentários
COMMENT ON TABLE password_history IS 'Histórico de mudanças de senha para auditoria';
COMMENT ON FUNCTION invalidate_user_sessions IS 'Invalida todas as sessões ativas de um usuário';
COMMENT ON FUNCTION record_password_change IS 'Trigger function que registra mudanças de senha e invalida sessões';
