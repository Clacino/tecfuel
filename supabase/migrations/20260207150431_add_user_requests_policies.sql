/*
  # Add missing policies to user_requests table

  1. Changes
    - Add policy for users to view their own requests
    - Add policy for users to create requests
    - Add policy for admins to update request status
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_requests' 
    AND policyname = 'Users can view own requests'
  ) THEN
    CREATE POLICY "Users can view own requests"
      ON user_requests FOR SELECT
      TO authenticated
      USING (user_requests.requested_by = auth.uid());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_requests' 
    AND policyname = 'Users can create requests'
  ) THEN
    CREATE POLICY "Users can create requests"
      ON user_requests FOR INSERT
      TO authenticated
      WITH CHECK (user_requests.requested_by = auth.uid());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_requests' 
    AND policyname = 'Admins can update requests'
  ) THEN
    CREATE POLICY "Admins can update requests"
      ON user_requests FOR UPDATE
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM company_members
          WHERE company_members.company_id = user_requests.company_id
          AND company_members.user_id = auth.uid()
          AND company_members.role = 'admin'
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM company_members
          WHERE company_members.company_id = user_requests.company_id
          AND company_members.user_id = auth.uid()
          AND company_members.role = 'admin'
        )
      );
  END IF;
END $$;
