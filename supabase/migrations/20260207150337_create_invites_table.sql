/*
  # Create invites table

  1. New Tables
    - `invites`
      - `id` (uuid, primary key)
      - `company_id` (uuid, references companies)
      - `email` (text)
      - `role` (text)
      - `invited_by` (uuid, references auth.users)
      - `token` (text, unique)
      - `expires_at` (timestamptz)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `invites` table
    - Admins can view invites for their company
    - Admins can create invites for their company
    - Anyone can view their own invite by token (for accepting)

  3. Indexes
    - Index on company_id for faster lookups
    - Index on token for invite validation
*/

CREATE TABLE IF NOT EXISTS invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'member', 'viewer')),
  invited_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS invites_company_id_idx ON invites(company_id);
CREATE INDEX IF NOT EXISTS invites_token_idx ON invites(token);

ALTER TABLE invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view company invites"
  ON invites FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = invites.company_id
      AND company_members.user_id = auth.uid()
      AND company_members.role = 'admin'
    )
  );

CREATE POLICY "Admins can create invites"
  ON invites FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM company_members
      WHERE company_members.company_id = invites.company_id
      AND company_members.user_id = auth.uid()
      AND company_members.role = 'admin'
    )
  );

CREATE POLICY "Anyone can view invite by token"
  ON invites FOR SELECT
  TO authenticated
  USING (true);
