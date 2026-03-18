/*
  # Create two_factor_codes table

  1. New Tables
    - `two_factor_codes`
      - `id` (uuid, primary key)
      - `user_id` (uuid)
      - `code` (text)
      - `expires_at` (timestamptz)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `two_factor_codes` table
    - Users can view their own codes
    - System can create and delete codes

  3. Indexes
    - Index on user_id and code for fast validation
    - Index on expires_at for cleanup
*/

CREATE TABLE IF NOT EXISTS two_factor_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  code text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS two_factor_codes_user_code_idx ON two_factor_codes(user_id, code);
CREATE INDEX IF NOT EXISTS two_factor_codes_expires_idx ON two_factor_codes(expires_at);

ALTER TABLE two_factor_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own codes"
  ON two_factor_codes FOR SELECT
  TO authenticated
  USING (two_factor_codes.user_id = auth.uid());

CREATE POLICY "System can create codes"
  ON two_factor_codes FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "System can delete codes"
  ON two_factor_codes FOR DELETE
  TO authenticated
  USING (true);
