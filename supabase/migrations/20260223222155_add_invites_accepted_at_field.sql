/*
  # Add accepted_at field to invites table

  1. Changes
    - Add `accepted_at` column to `invites` table
      - Type: timestamptz (nullable)
      - Purpose: Track when an invite was accepted
      - Default: NULL (for pending invites)

  2. Purpose
    - Allow tracking of invite acceptance status
    - Enable filtering between pending, accepted, and expired invites
    - Maintain audit trail of when users joined via invite

  3. Notes
    - Existing invites will have accepted_at = NULL (pending)
    - When an invite is accepted, this field is updated with current timestamp
    - Used in conjunction with expires_at to determine invite status
*/

-- Add accepted_at column to invites table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'invites' AND column_name = 'accepted_at'
  ) THEN
    ALTER TABLE invites ADD COLUMN accepted_at timestamptz DEFAULT NULL;
  END IF;
END $$;

-- Create index for faster queries on accepted_at
CREATE INDEX IF NOT EXISTS invites_accepted_at_idx ON invites(accepted_at);
