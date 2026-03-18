/*
  # Inserir Valores Padrão para Opções de Medição

  Este migration insere valores padrão para condições climáticas e categorias de peso
  para todas as empresas existentes que ainda não possuem esses valores.

  1. Condições Climáticas Padrão
    - Sol (Tempo ensolarado e seco)
    - Nublado (Céu encoberto)
    - Chuva Leve (Chuva fraca)
    - Chuva Forte (Chuva intensa)
    - Neblina (Baixa visibilidade)
    - Vento Forte (Ventos intensos)

  2. Categorias de Peso Padrão
    - Vazio (Veículo sem carga)
    - Leve (Carga até 25% da capacidade)
    - Médio (Carga entre 25% e 50% da capacidade)
    - Pesado (Carga entre 50% e 75% da capacidade)
    - Muito Pesado (Carga entre 75% e 100% da capacidade)
    - Capacidade Máxima (Carga na capacidade máxima)

  3. Segurança
    - Apenas insere valores que ainda não existem (verifica por nome)
    - Usa o primeiro usuário da empresa como created_by
    - Valores podem ser editados ou removidos pelos usuários
*/

-- Função auxiliar para inserir condições climáticas padrão para uma empresa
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

    -- Se a empresa tem usuários, insere as condições climáticas padrão
    IF first_user_id IS NOT NULL THEN
      -- Sol
      INSERT INTO weather_conditions (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Sol',
        'Tempo ensolarado e seco',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weather_conditions 
        WHERE company_id = company_record.id AND name = 'Sol'
      );

      -- Nublado
      INSERT INTO weather_conditions (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Nublado',
        'Céu encoberto',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weather_conditions 
        WHERE company_id = company_record.id AND name = 'Nublado'
      );

      -- Chuva Leve
      INSERT INTO weather_conditions (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Chuva Leve',
        'Chuva fraca',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weather_conditions 
        WHERE company_id = company_record.id AND name = 'Chuva Leve'
      );

      -- Chuva Forte
      INSERT INTO weather_conditions (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Chuva Forte',
        'Chuva intensa',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weather_conditions 
        WHERE company_id = company_record.id AND name = 'Chuva Forte'
      );

      -- Neblina
      INSERT INTO weather_conditions (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Neblina',
        'Baixa visibilidade',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weather_conditions 
        WHERE company_id = company_record.id AND name = 'Neblina'
      );

      -- Vento Forte
      INSERT INTO weather_conditions (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Vento Forte',
        'Ventos intensos',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weather_conditions 
        WHERE company_id = company_record.id AND name = 'Vento Forte'
      );

      -- Categorias de Peso
      
      -- Vazio
      INSERT INTO weight_categories (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Vazio',
        'Veículo sem carga',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weight_categories 
        WHERE company_id = company_record.id AND name = 'Vazio'
      );

      -- Leve
      INSERT INTO weight_categories (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Leve',
        'Carga até 25% da capacidade',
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
        'Carga entre 25% e 50% da capacidade',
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
        'Carga entre 50% e 75% da capacidade',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weight_categories 
        WHERE company_id = company_record.id AND name = 'Pesado'
      );

      -- Muito Pesado
      INSERT INTO weight_categories (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Muito Pesado',
        'Carga entre 75% e 100% da capacidade',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weight_categories 
        WHERE company_id = company_record.id AND name = 'Muito Pesado'
      );

      -- Capacidade Máxima
      INSERT INTO weight_categories (id, company_id, name, description, created_by)
      SELECT 
        gen_random_uuid(),
        company_record.id,
        'Capacidade Máxima',
        'Carga na capacidade máxima',
        first_user_id
      WHERE NOT EXISTS (
        SELECT 1 FROM weight_categories 
        WHERE company_id = company_record.id AND name = 'Capacidade Máxima'
      );

    END IF;
  END LOOP;
END $$;
