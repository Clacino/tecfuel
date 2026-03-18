/*
  # Adicionar campos à tabela measurements

  1. Novos Campos
    - `weight` (text) - Peso da carga do veículo
      - Opções: 'leve', 'médio', 'pesado', '+pesado'
      - Campo opcional
    - `route` (text) - Rota percorrida durante a medição
      - Campo de texto livre
      - Campo opcional
    - `weather_conditions` (text) - Condições climáticas durante a medição
      - Opções: 'seco', 'húmido', 'molhado'
      - Campo opcional

  2. Constraints
    - Check constraint para garantir valores válidos em weight
    - Check constraint para garantir valores válidos em weather_conditions

  3. Notas
    - Todos os campos são opcionais para manter compatibilidade com medições existentes
    - As constraints permitem apenas os valores especificados pelo usuário
*/

-- Adicionar campo weight com check constraint
ALTER TABLE measurements 
ADD COLUMN IF NOT EXISTS weight text 
CHECK (weight IS NULL OR weight IN ('leve', 'médio', 'pesado', '+pesado'));

-- Adicionar campo route (texto livre)
ALTER TABLE measurements 
ADD COLUMN IF NOT EXISTS route text;

-- Adicionar campo weather_conditions com check constraint
ALTER TABLE measurements 
ADD COLUMN IF NOT EXISTS weather_conditions text 
CHECK (weather_conditions IS NULL OR weather_conditions IN ('seco', 'húmido', 'molhado'));

-- Criar índice para facilitar queries por condições climáticas
CREATE INDEX IF NOT EXISTS idx_measurements_weather_conditions 
ON measurements(weather_conditions) 
WHERE weather_conditions IS NOT NULL;

-- Criar índice para facilitar queries por peso
CREATE INDEX IF NOT EXISTS idx_measurements_weight 
ON measurements(weight) 
WHERE weight IS NOT NULL;