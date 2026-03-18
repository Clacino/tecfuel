/*
  # Adiciona campos de média histórica

  1. Alterações
    - Adiciona campo `historical_average` na tabela `assets` para armazenar a média histórica de consumo por ativo
    - Adiciona campo `historical_average` na tabela `measurements` para armazenar a média histórica usada em cada medição
  
  2. Detalhes
    - `assets.historical_average` (numeric): Média histórica de consumo do ativo (opcional)
    - `measurements.historical_average` (numeric): Média histórica usada como referência na medição (opcional)
    
  3. Notas
    - Campos são opcionais e podem ser NULL
    - Usa tipo numeric para precisão decimal
    - Permite valores positivos apenas
*/

-- Adiciona campo de média histórica na tabela assets
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'assets' AND column_name = 'historical_average'
  ) THEN
    ALTER TABLE assets ADD COLUMN historical_average numeric CHECK (historical_average > 0);
  END IF;
END $$;

-- Adiciona campo de média histórica na tabela measurements
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'measurements' AND column_name = 'historical_average'
  ) THEN
    ALTER TABLE measurements ADD COLUMN historical_average numeric CHECK (historical_average > 0);
  END IF;
END $$;