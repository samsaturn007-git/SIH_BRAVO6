-- Smart Agentic AI Alert System Schema
-- Created: 2025-10-28

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- SENSOR DATA TABLE
-- Stores real-time mock sensor readings
-- =====================================================
CREATE TABLE IF NOT EXISTS sensor_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sensor_id VARCHAR(100) NOT NULL,
  sensor_type VARCHAR(50) NOT NULL, -- traffic, air_quality, temperature, humidity, co2, parking, security, infrastructure
  location VARCHAR(200) NOT NULL,
  area VARCHAR(100) NOT NULL,
  value NUMERIC(10, 2) NOT NULL,
  unit VARCHAR(20),
  metadata JSONB DEFAULT '{}'::jsonb,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_sensor_data_type ON sensor_data(sensor_type);
CREATE INDEX IF NOT EXISTS idx_sensor_data_area ON sensor_data(area);
CREATE INDEX IF NOT EXISTS idx_sensor_data_timestamp ON sensor_data(timestamp DESC);

-- =====================================================
-- ALERT THRESHOLDS TABLE
-- Defines when alerts should be triggered
-- =====================================================
CREATE TABLE IF NOT EXISTS alert_thresholds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  metric_type VARCHAR(50) NOT NULL UNIQUE, -- traffic, aqi, co2, temperature, humidity, parking, security, infrastructure
  critical_threshold NUMERIC(10, 2) NOT NULL,
  warning_threshold NUMERIC(10, 2) NOT NULL,
  normal_threshold NUMERIC(10, 2) NOT NULL,
  unit VARCHAR(20),
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default thresholds
INSERT INTO alert_thresholds (metric_type, critical_threshold, warning_threshold, normal_threshold, unit, description) VALUES
  ('traffic', 3000, 2500, 1500, 'vehicles/hour', 'Traffic volume monitoring'),
  ('aqi', 150, 100, 50, 'AQI', 'Air Quality Index monitoring'),
  ('co2', 1000, 800, 600, 'ppm', 'CO2 concentration monitoring'),
  ('temperature', 35, 30, 25, '°C', 'Temperature monitoring'),
  ('humidity', 80, 70, 60, '%', 'Humidity monitoring'),
  ('parking', 95, 85, 70, '%', 'Parking occupancy monitoring'),
  ('security', 1, 1, 0, 'incidents', 'Security incident monitoring'),
  ('infrastructure', 85, 90, 95, '%', 'Infrastructure health score (lower is worse)')
ON CONFLICT (metric_type) DO NOTHING;

-- =====================================================
-- ALERTS TABLE
-- Stores AI-generated alerts from n8n
-- =====================================================
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  alert_type VARCHAR(20) NOT NULL CHECK (alert_type IN ('critical', 'warning', 'info')),
  severity_level INTEGER NOT NULL CHECK (severity_level BETWEEN 1 AND 3), -- 1=critical, 2=warning, 3=info
  category VARCHAR(50) NOT NULL, -- Traffic, Environmental, Infrastructure, Security, Parking
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  ai_analysis TEXT, -- AI-generated detailed analysis from n8n
  recommendations JSONB DEFAULT '[]'::jsonb, -- AI-generated recommendations
  area VARCHAR(100) NOT NULL,
  location VARCHAR(200),
  source VARCHAR(100), -- sensor_id or system source
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'acknowledged', 'resolved', 'expired')),
  priority INTEGER DEFAULT 1,
  sensor_value NUMERIC(10, 2),
  threshold_value NUMERIC(10, 2),
  metadata JSONB DEFAULT '{}'::jsonb,
  acknowledged_at TIMESTAMPTZ,
  acknowledged_by UUID REFERENCES auth.users(id),
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES auth.users(id),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_alerts_type ON alerts(alert_type);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts(status);
CREATE INDEX IF NOT EXISTS idx_alerts_category ON alerts(category);
CREATE INDEX IF NOT EXISTS idx_alerts_area ON alerts(area);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity_level);

-- =====================================================
-- ALERT HISTORY TABLE
-- Archives resolved/expired alerts for analytics
-- =====================================================
CREATE TABLE IF NOT EXISTS alert_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  alert_id UUID NOT NULL,
  alert_type VARCHAR(20) NOT NULL,
  category VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  ai_analysis TEXT,
  area VARCHAR(100),
  status VARCHAR(20),
  resolution_time INTERVAL, -- Time taken to resolve
  acknowledged_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alert_history_created ON alert_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alert_history_type ON alert_history(alert_type);

-- =====================================================
-- N8N WORKFLOW LOGS TABLE
-- Tracks n8n workflow executions
-- =====================================================
CREATE TABLE IF NOT EXISTS n8n_workflow_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id VARCHAR(100) NOT NULL,
  workflow_name VARCHAR(200) NOT NULL,
  execution_id VARCHAR(100),
  status VARCHAR(50) NOT NULL, -- success, error, running
  sensor_data_processed INTEGER DEFAULT 0,
  alerts_generated INTEGER DEFAULT 0,
  error_message TEXT,
  execution_time_ms INTEGER,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_n8n_logs_workflow ON n8n_workflow_logs(workflow_id);
CREATE INDEX IF NOT EXISTS idx_n8n_logs_created ON n8n_workflow_logs(created_at DESC);

-- =====================================================
-- FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for alerts table
DROP TRIGGER IF EXISTS update_alerts_updated_at ON alerts;
CREATE TRIGGER update_alerts_updated_at
  BEFORE UPDATE ON alerts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger for alert_thresholds table
DROP TRIGGER IF EXISTS update_thresholds_updated_at ON alert_thresholds;
CREATE TRIGGER update_thresholds_updated_at
  BEFORE UPDATE ON alert_thresholds
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to archive resolved alerts
CREATE OR REPLACE FUNCTION archive_resolved_alert()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IN ('resolved', 'expired') AND OLD.status NOT IN ('resolved', 'expired') THEN
    INSERT INTO alert_history (
      alert_id, alert_type, category, title, description, ai_analysis,
      area, status, resolution_time, acknowledged_at, resolved_at, created_at
    ) VALUES (
      OLD.id, OLD.alert_type, OLD.category, OLD.title, OLD.description, OLD.ai_analysis,
      OLD.area, NEW.status, 
      CASE WHEN NEW.resolved_at IS NOT NULL THEN NEW.resolved_at - OLD.created_at ELSE NULL END,
      OLD.acknowledged_at, NEW.resolved_at, OLD.created_at
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-archive
DROP TRIGGER IF EXISTS archive_alert_on_resolve ON alerts;
CREATE TRIGGER archive_alert_on_resolve
  AFTER UPDATE ON alerts
  FOR EACH ROW
  EXECUTE FUNCTION archive_resolved_alert();

-- Function to auto-expire old alerts
CREATE OR REPLACE FUNCTION expire_old_alerts()
RETURNS INTEGER AS $$
DECLARE
  expired_count INTEGER;
BEGIN
  UPDATE alerts
  SET status = 'expired', updated_at = NOW()
  WHERE status = 'active' 
    AND expires_at IS NOT NULL 
    AND expires_at < NOW();
  
  GET DIAGNOSTICS expired_count = ROW_COUNT;
  RETURN expired_count;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS
ALTER TABLE sensor_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_thresholds ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE n8n_workflow_logs ENABLE ROW LEVEL SECURITY;

-- Policies for sensor_data (read-only for authenticated users)
CREATE POLICY "Allow authenticated read sensor_data" ON sensor_data
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow service role full access sensor_data" ON sensor_data
  FOR ALL TO service_role USING (true);

-- Policies for alert_thresholds (read for authenticated, write for admin)
CREATE POLICY "Allow authenticated read thresholds" ON alert_thresholds
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow service role full access thresholds" ON alert_thresholds
  FOR ALL TO service_role USING (true);

-- Policies for alerts (read for authenticated, update for own actions)
CREATE POLICY "Allow authenticated read alerts" ON alerts
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated update own alerts" ON alerts
  FOR UPDATE TO authenticated 
  USING (true)
  WITH CHECK (
    acknowledged_by = auth.uid() OR 
    resolved_by = auth.uid() OR
    acknowledged_by IS NULL OR
    resolved_by IS NULL
  );

CREATE POLICY "Allow service role full access alerts" ON alerts
  FOR ALL TO service_role USING (true);

-- Policies for alert_history (read-only)
CREATE POLICY "Allow authenticated read alert_history" ON alert_history
  FOR SELECT TO authenticated USING (true);

-- Policies for n8n_workflow_logs (read-only for authenticated)
CREATE POLICY "Allow authenticated read n8n_logs" ON n8n_workflow_logs
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow service role full access n8n_logs" ON n8n_workflow_logs
  FOR ALL TO service_role USING (true);

-- =====================================================
-- VIEWS FOR ANALYTICS
-- =====================================================

-- View for alert summary statistics
CREATE OR REPLACE VIEW alert_summary_stats AS
SELECT
  COUNT(*) as total_alerts,
  COUNT(*) FILTER (WHERE status = 'active') as active_alerts,
  COUNT(*) FILTER (WHERE status = 'acknowledged') as acknowledged_alerts,
  COUNT(*) FILTER (WHERE status = 'resolved') as resolved_alerts,
  COUNT(*) FILTER (WHERE alert_type = 'critical') as critical_alerts,
  COUNT(*) FILTER (WHERE alert_type = 'warning') as warning_alerts,
  COUNT(*) FILTER (WHERE alert_type = 'info') as info_alerts,
  COUNT(DISTINCT area) as affected_areas,
  COUNT(DISTINCT category) as alert_categories
FROM alerts
WHERE status IN ('active', 'acknowledged');

-- View for recent alerts
CREATE OR REPLACE VIEW recent_alerts AS
SELECT 
  id, alert_type, severity_level, category, title, description,
  ai_analysis, area, status, priority, created_at,
  EXTRACT(EPOCH FROM (NOW() - created_at)) / 60 as minutes_ago
FROM alerts
WHERE status IN ('active', 'acknowledged')
ORDER BY severity_level ASC, created_at DESC;

-- =====================================================
-- MOCK DATA GENERATION FUNCTION
-- For testing purposes
-- =====================================================

CREATE OR REPLACE FUNCTION generate_mock_sensor_data(
  num_records INTEGER DEFAULT 50
)
RETURNS INTEGER AS $$
DECLARE
  areas TEXT[] := ARRAY['Downtown', 'Suburban Area', 'Industrial Zone', 'Residential District', 'Commercial Hub', 'Tech Park'];
  sensor_types TEXT[] := ARRAY['traffic', 'aqi', 'co2', 'temperature', 'humidity', 'parking', 'security', 'infrastructure'];
  area TEXT;
  s_type TEXT;
  inserted_count INTEGER := 0;
  i INTEGER;
BEGIN
  FOR i IN 1..num_records LOOP
    area := areas[1 + floor(random() * array_length(areas, 1))];
    s_type := sensor_types[1 + floor(random() * array_length(sensor_types, 1))];
    
    INSERT INTO sensor_data (sensor_id, sensor_type, location, area, value, unit, timestamp)
    VALUES (
      'sensor_' || s_type || '_' || floor(random() * 100),
      s_type,
      area || ' - Location ' || floor(random() * 10),
      area,
      CASE s_type
        WHEN 'traffic' THEN 1000 + random() * 3000
        WHEN 'aqi' THEN 50 + random() * 150
        WHEN 'co2' THEN 400 + random() * 800
        WHEN 'temperature' THEN 20 + random() * 20
        WHEN 'humidity' THEN 40 + random() * 50
        WHEN 'parking' THEN 50 + random() * 50
        WHEN 'security' THEN floor(random() * 3)
        WHEN 'infrastructure' THEN 80 + random() * 20
        ELSE random() * 100
      END,
      CASE s_type
        WHEN 'traffic' THEN 'vehicles/hour'
        WHEN 'aqi' THEN 'AQI'
        WHEN 'co2' THEN 'ppm'
        WHEN 'temperature' THEN '°C'
        WHEN 'humidity' THEN '%'
        WHEN 'parking' THEN '%'
        WHEN 'security' THEN 'incidents'
        WHEN 'infrastructure' THEN '%'
        ELSE 'units'
      END,
      NOW() - (random() * INTERVAL '1 hour')
    );
    
    inserted_count := inserted_count + 1;
  END LOOP;
  
  RETURN inserted_count;
END;
$$ LANGUAGE plpgsql;

-- Generate initial mock data
SELECT generate_mock_sensor_data(100);

COMMENT ON TABLE sensor_data IS 'Real-time sensor readings from various city monitoring systems';
COMMENT ON TABLE alert_thresholds IS 'Configurable thresholds for triggering alerts';
COMMENT ON TABLE alerts IS 'AI-generated alerts from n8n workflows based on threshold violations';
COMMENT ON TABLE alert_history IS 'Historical archive of resolved and expired alerts';
COMMENT ON TABLE n8n_workflow_logs IS 'Execution logs from n8n workflow runs';
