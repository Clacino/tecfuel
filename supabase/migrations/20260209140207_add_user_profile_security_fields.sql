/*
  # Adicionar campos de segurança e perfil à tabela user_profiles

  1. Mudanças na Tabela user_profiles
    - Adiciona coluna `avatar_url` (text, nullable) - URL da foto de perfil do usuário
    - Adiciona coluna `two_factor_enabled` (boolean, default false) - Indica se autenticação de 2 fatores está ativa
    - Adiciona coluna `biometric_enabled` (boolean, default false) - Indica se autenticação biométrica está ativa
    - Adiciona coluna `phone` (text, nullable) - Número de telefone do usuário
    - Adiciona coluna `cpf` (text, nullable) - CPF do usuário (para identificação)

  2. Notas Importantes
    - As colunas são adicionadas apenas se não existirem (IF NOT EXISTS)
    - Campos de segurança iniciam desabilitados (false) por padrão
    - Campos opcionais são nullable
    - Não afeta dados existentes na tabela
*/

-- Adicionar coluna avatar_url se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN avatar_url TEXT;
  END IF;
END $$;

-- Adicionar coluna two_factor_enabled se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'two_factor_enabled'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN two_factor_enabled BOOLEAN DEFAULT false;
  END IF;
END $$;

-- Adicionar coluna biometric_enabled se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'biometric_enabled'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN biometric_enabled BOOLEAN DEFAULT false;
  END IF;
END $$;

-- Adicionar coluna phone se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'phone'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN phone TEXT;
  END IF;
END $$;

-- Adicionar coluna cpf se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'cpf'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN cpf TEXT;
  END IF;
END $$;