/*
  # Corrigir Valores Padrão para Opções de Medição

  Este migration corrige os valores padrão para condições climáticas e categorias de peso
  conforme especificado originalmente.

  1. Condições Climáticas Padrão
    - Seco (Tempo seco)
    - Húmido (Tempo húmido)
    - Molhado (Tempo molhado/chuvoso)

  2. Categorias de Peso Padrão
    - Leve (Operação leve)
    - Médio (Operação média)
    - Pesado (Operação pesada)
    - Muito pesado (Operação muito pesada)

  3. Segurança
    - Remove valores incorretos anteriores
    - Insere os valores corretos
    - Usa o primeiro usuário da empresa como created_by
*/

-- Limpar valores incorretos anteriores
DELETE FROM weather_conditions WHERE name IN ('Sol', 'Nublado', 'Chuva Leve', 'Chuva Forte', 'Neblina', 'Vento Forte');
DELETE FROM weight_categories WHERE name IN ('Vazio', 'Capacidade Máxima');
DELETE FROM weight_categories WHERE description LIKE '%capacidade%';

-- Função para inserir valores padrão corretos
DO $$
DECLARE
  company_record RECORD;
  first_user_id uuid;
BEGIN
  -- Para cada empresa
  FOR company_record IN SELECT id FROM companies LOOP
    -- Pega o primeiro usuário da empresa
    SELECT user_id INTO first_user_id
    FROM company_members
    WHERE company_id = company_record.id
    LIMIT 1;

    -- Se a empresa tem usuários, insere os valores padrão corretos
    IF first_user_id IS NOT NULL THEN
      
      -- CONDIÇÕES CLIMÁTICAS
      
      -- Seco
      INSERT INTO weather_conditions (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Seco',
        'Tempo seco',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weather_conditions 
        WHERE company_id = company_record.id AND name = 'Seco'
      );

      -- Húmido
      INSERT INTO weather_conditions (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Húmido',
        'Tempo húmido',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weather_conditions 
        WHERE company_id = company_record.id AND name = 'Húmido'
      );

      -- Molhado
      INSERT INTO weather_conditions (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Molhado',
        'Tempo molhado/chuvoso',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weather_conditions 
        WHERE company_id = company_record.id AND name = 'Molhado'
      );

      -- CATEGORIAS DE PESO
      
      -- Leve
      INSERT INTO weight_categories (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Leve',
        'Operação leve',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weight_categories 
        WHERE company_id = company_record.id AND name = 'Leve'
      );

      -- Médio
      INSERT INTO weight_categories (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Médio',
        'Operação média',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weight_categories 
        WHERE company_id = company_record.id AND name = 'Médio'
      );

      -- Pesado
      INSERT INTO weight_categories (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Pesado',
        'Operação pesada',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weight_categories 
        WHERE company_id = company_record.id AND name = 'Pesado'
      );

      -- Muito pesado
      INSERT INTO weight_categories (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Muito pesado',
        'Operação muito pesada',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weight_categories 
        WHERE company_id = company_record.id AND name = 'Muito pesado'
      );

    END IF;
  END LOOP;
END $$;
