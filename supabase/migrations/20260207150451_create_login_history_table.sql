/*
  # Create login_history table

  1. New Tables
    - `login_history`
      - `id` (uuid, primary key)
      - `user_id` (uuid)
      - `login_at` (timestamptz)
      - `ip_address` (text, optional)
      - `device_type` (text, optional)
      - `device_name` (text, optional)
      - `success` (boolean)
      - `failure_reason` (text, optional)

  2. Security
    - Enable RLS on `login_history` table
    - Users can view their own login history
    - System can create login records

  3. Indexes
    - Index on user_id and login_at for user queries
*/

CREATE TABLE IF NOT EXISTS login_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  login_at timestamptz DEFAULT now(),
  ip_address text,
  device_type text,
  device_name text,
  success boolean DEFAULT true,
  failure_reason text
);

CREATE INDEX IF NOT EXISTS login_history_user_time_idx ON login_history(user_id, login_at DESC);

ALTER TABLE login_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own login history"
  ON login_history FOR SELECT
  TO authenticated
  USING (login_history.user_id = auth.uid());

CREATE POLICY "System can create login records"
  ON login_history FOR INSERT
  TO authenticated
  WITH CHECK (true);
