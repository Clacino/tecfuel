/*
  # Reset e Inserção dos Valores Corretos para Opções de Medição

  Este migration limpa TODOS os valores existentes e insere apenas os valores corretos.

  1. Condições Climáticas Corretas
    - Seco
    - Húmido
    - Molhado

  2. Categorias de Peso Corretas
    - Leve
    - Médio
    - Pesado
    - Muito pesado

  3. Operação
    - Remove TODOS os valores existentes
    - Insere apenas os valores corretos
    - Usa o primeiro usuário da empresa como created_by
*/

-- Limpar TODOS os valores existentes
DELETE FROM weather_conditions;
DELETE FROM weight_categories;

-- Função para inserir APENAS os valores corretos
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

    -- Se a empresa tem usuários, insere os valores corretos
    IF first_user_id IS NOT NULL THEN
      
      -- CONDIÇÕES CLIMÁTICAS (apenas 3 valores)
      INSERT INTO weather_conditions (id, company_id, name, description, created_by)
      VALUES
        (gen_random_uuid(), company_record.id, 'Seco', 'Tempo seco', first_user_id),
        (gen_random_uuid(), company_record.id, 'Húmido', 'Tempo húmido', first_user_id),
        (gen_random_uuid(), company_record.id, 'Molhado', 'Tempo molhado/chuvoso', first_user_id);

      -- CATEGORIAS DE PESO (apenas 4 valores)
      INSERT INTO weight_categories (id, company_id, name, description, created_by)
      VALUES
        (gen_random_uuid(), company_record.id, 'Leve', 'Operação leve', first_user_id),
        (gen_random_uuid(), company_record.id, 'Médio', 'Operação média', first_user_id),
        (gen_random_uuid(), company_record.id, 'Pesado', 'Operação pesada', first_user_id),
        (gen_random_uuid(), company_record.id, 'Muito pesado', 'Operação muito pesada', first_user_id);

    END IF;
  END LOOP;
END $$;
