-- FIX: Add missing executed_at column to n8n_workflow_logs
-- Run this first if you're getting "column executed_at does not exist" error

-- Add the executed_at column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'n8n_workflow_logs' 
    AND column_name = 'executed_at'
  ) THEN
    ALTER TABLE n8n_workflow_logs 
    ADD COLUMN executed_at TIMESTAMPTZ DEFAULT NOW();
    
    -- Copy created_at to executed_at for existing rows
    UPDATE n8n_workflow_logs 
    SET executed_at = created_at 
    WHERE executed_at IS NULL;
  END IF;
END $$;

-- Now create the index
DROP INDEX IF EXISTS idx_n8n_logs_executed;
CREATE INDEX idx_n8n_logs_executed ON n8n_workflow_logs(executed_at DESC);

-- Verify
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'n8n_workflow_logs'
ORDER BY ordinal_position;
