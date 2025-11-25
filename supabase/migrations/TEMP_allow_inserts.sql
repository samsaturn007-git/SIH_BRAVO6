-- Quick Fix: Allow public INSERT on alerts table temporarily
-- This is ONLY for testing. Remove in production!

-- Drop the restrictive policy
DROP POLICY IF EXISTS "Allow service role full access alerts" ON alerts;

-- Create a temporary public access policy for testing
CREATE POLICY "Temporary public access alerts" ON alerts
  FOR ALL 
  USING (true)
  WITH CHECK (true);

-- Now you can insert test alerts!
