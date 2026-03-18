/*
  # Add display_order and usage tracking

  1. Changes to tables
    - Add `display_order` to weight_categories, weather_conditions, and routes
    - Add `usage_count` to routes for tracking most used routes
    
  2. Data updates
    - Set correct display_order for weight categories (Leve=1, Médio=2, Pesado=3, Muito Pesado=4)
    - Set correct display_order for weather conditions (Seco=1, Húmido=2, Molhado=3)
*/

-- Add display_order to weight_categories
ALTER TABLE weight_categories 
ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

-- Add display_order to weather_conditions
ALTER TABLE weather_conditions 
ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

-- Add display_order and usage_count to routes
ALTER TABLE routes 
ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS usage_count INTEGER DEFAULT 0;

-- Update weight_categories with correct order
UPDATE weight_categories SET display_order = 1 WHERE name = 'Leve';
UPDATE weight_categories SET display_order = 2 WHERE name = 'Médio';
UPDATE weight_categories SET display_order = 3 WHERE name = 'Pesado';
UPDATE weight_categories SET display_order = 4 WHERE name = 'Muito Pesado';

-- Update weather_conditions with correct order
UPDATE weather_conditions SET display_order = 1 WHERE name = 'Seco';
UPDATE weather_conditions SET display_order = 2 WHERE name = 'Húmido';
UPDATE weather_conditions SET display_order = 3 WHERE name = 'Molhado';

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_weight_categories_display_order ON weight_categories(display_order);
CREATE INDEX IF NOT EXISTS idx_weather_conditions_display_order ON weather_conditions(display_order);
CREATE INDEX IF NOT EXISTS idx_routes_usage_count ON routes(usage_count DESC);
