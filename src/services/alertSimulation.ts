import { supabase } from '../lib/supabase';
import { startSimulationAlerts, stopSimulationAlerts, isN8nSimulationConfigured } from './n8nIntegration';
import type { Alert } from './smartAlerts';

// =====================================================
// TYPES
// =====================================================

export interface SimulationConfig {
  interval: number; // milliseconds between sensor readings
  duration?: number; // total duration in milliseconds (optional)
  sensorTypes: string[];
  areas: string[];
  enabled: boolean;
}

export interface MockSensorReading {
  sensor_id: string;
  sensor_type: string;
  location: string;
  area: string;
  value: number;
  unit: string;
  timestamp: string;
  metadata: Record<string, any>;
}

export interface SimulationStats {
  totalReadings: number;
  alertsGenerated: number;
  criticalAlerts: number;
  warningAlerts: number;
  startTime: Date;
  elapsedTime: number;
  isRunning: boolean;
}

export interface Threshold {
  metric_type: string;
  critical_threshold: number;
  warning_threshold: number;
  normal_threshold: number;
  unit: string;
}

// =====================================================
// MOCK DATA GENERATORS
// =====================================================

const SENSOR_TYPES = [
  { type: 'aqi', unit: 'AQI', baseValue: 50, variance: 30 },
  { type: 'traffic', unit: 'vehicles/min', baseValue: 15, variance: 10 },
  { type: 'co2', unit: 'ppm', baseValue: 400, variance: 100 },
  { type: 'temperature', unit: '°C', baseValue: 25, variance: 5 },
  { type: 'parking', unit: '%', baseValue: 60, variance: 20 },
  { type: 'infrastructure', unit: 'score', baseValue: 85, variance: 15 },
];

const AREAS = [
  'Downtown',
  'North District',
  'South District',
  'East District',
  'West District',
  'Central Park',
  'Industrial Zone',
  'Residential Area'
];

const LOCATIONS: Record<string, string[]> = {
  'Downtown': ['Main St & 1st Ave', 'Central Plaza', 'City Hall', 'Market District'],
  'North District': ['North Park', 'University Campus', 'Hospital Area', 'Mall Entrance'],
  'South District': ['South Bridge', 'Riverside', 'Sports Complex', 'Shopping Center'],
  'East District': ['East Gateway', 'Business Park', 'Tech Hub', 'Convention Center'],
  'West District': ['West Station', 'Airport Road', 'Industrial Park', 'Port Area'],
  'Central Park': ['Park Entrance', 'Lake View', 'Gardens', 'Sports Field'],
  'Industrial Zone': ['Factory District', 'Warehouse Area', 'Loading Docks', 'Processing Plant'],
  'Residential Area': ['Suburban North', 'Suburban South', 'Community Center', 'School Zone']
};

/**
 * Generate a random sensor reading
 */
function generateSensorReading(
  sensorType?: string,
  area?: string,
  simulateThresholdViolation: boolean = false
): MockSensorReading {
  const selectedSensor = sensorType 
    ? SENSOR_TYPES.find(s => s.type === sensorType) || SENSOR_TYPES[0]
    : SENSOR_TYPES[Math.floor(Math.random() * SENSOR_TYPES.length)];
  
  const selectedArea = area || AREAS[Math.floor(Math.random() * AREAS.length)];
  const locations = LOCATIONS[selectedArea] || ['Unknown Location'];
  const selectedLocation = locations[Math.floor(Math.random() * locations.length)];

  // Generate value with variance
  let value = selectedSensor.baseValue + (Math.random() - 0.5) * selectedSensor.variance * 2;
  
  // Occasionally simulate threshold violations (30% chance)
  if (simulateThresholdViolation || Math.random() < 0.3) {
    // For infrastructure, lower is worse
    if (selectedSensor.type === 'infrastructure') {
      value = Math.max(30, value - Math.random() * 40); // Lower score = problem
    } else {
      // For others, higher is worse
      value = value + Math.random() * selectedSensor.variance * 1.5;
    }
  }

  // Round value appropriately
  value = Math.round(value * 10) / 10;

  return {
    sensor_id: `${selectedSensor.type}_${selectedArea.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`,
    sensor_type: selectedSensor.type,
    location: selectedLocation,
    area: selectedArea,
    value,
    unit: selectedSensor.unit,
    timestamp: new Date().toISOString(),
    metadata: {
      simulated: true,
      confidence: 0.95,
      device_status: 'online'
    }
  };
}

// =====================================================
// THRESHOLD ANALYSIS
// =====================================================

/**
 * Check if sensor reading violates thresholds
 */
function analyzeThresholds(
  reading: MockSensorReading,
  thresholds: Threshold[]
): { violates: boolean; alertType?: 'critical' | 'warning'; severityLevel?: 1 | 2 | 3; thresholdValue?: number } {
  const threshold = thresholds.find(t => t.metric_type === reading.sensor_type);
  
  if (!threshold) {
    return { violates: false };
  }

  // Special handling for infrastructure (lower is worse)
  if (reading.sensor_type === 'infrastructure') {
    if (reading.value <= threshold.critical_threshold) {
      return { 
        violates: true, 
        alertType: 'critical', 
        severityLevel: 1,
        thresholdValue: threshold.critical_threshold 
      };
    }
    if (reading.value <= threshold.warning_threshold) {
      return { 
        violates: true, 
        alertType: 'warning', 
        severityLevel: 2,
        thresholdValue: threshold.warning_threshold 
      };
    }
    return { violates: false };
  }

  // Normal handling (higher is worse)
  if (reading.value >= threshold.critical_threshold) {
    return { 
      violates: true, 
      alertType: 'critical', 
      severityLevel: 1,
      thresholdValue: threshold.critical_threshold 
    };
  }
  if (reading.value >= threshold.warning_threshold) {
    return { 
      violates: true, 
      alertType: 'warning', 
      severityLevel: 2,
      thresholdValue: threshold.warning_threshold 
    };
  }

  return { violates: false };
}

/**
 * Get category from sensor type
 */
function getCategory(sensorType: string): string {
  const categoryMap: Record<string, string> = {
    'traffic': 'Traffic',
    'aqi': 'Environmental',
    'co2': 'Environmental',
    'temperature': 'Environmental',
    'humidity': 'Environmental',
    'parking': 'Parking',
    'security': 'Security',
    'infrastructure': 'Infrastructure'
  };
  return categoryMap[sensorType] || 'General';
}

/**
 * Generate alert title and description
 */
function generateAlertContent(reading: MockSensorReading, alertType: string): { title: string; description: string } {
  const titleMap: Record<string, Record<string, string>> = {
    'aqi': {
      'critical': 'Critical Air Quality Alert',
      'warning': 'Poor Air Quality Detected'
    },
    'traffic': {
      'critical': 'Severe Traffic Congestion',
      'warning': 'High Traffic Volume Alert'
    },
    'co2': {
      'critical': 'Critical CO2 Levels',
      'warning': 'Elevated CO2 Detected'
    },
    'temperature': {
      'critical': 'Extreme Temperature Alert',
      'warning': 'Unusual Temperature Reading'
    },
    'parking': {
      'critical': 'Critical Parking Shortage',
      'warning': 'Low Parking Availability'
    },
    'infrastructure': {
      'critical': 'Critical Infrastructure Issue',
      'warning': 'Infrastructure Degradation Detected'
    }
  };

  const title = titleMap[reading.sensor_type]?.[alertType] || `${alertType.toUpperCase()} Alert: ${reading.sensor_type}`;
  
  const description = `${reading.sensor_type.toUpperCase()} sensor at ${reading.location} (${reading.area}) recorded ${reading.value} ${reading.unit}. Immediate attention may be required.`;

  return { title, description };
}

// =====================================================
// SIMULATION CLASS
// =====================================================

export class AlertSimulator {
  private intervalId: number | null = null;
  private stats: SimulationStats = {
    totalReadings: 0,
    alertsGenerated: 0,
    criticalAlerts: 0,
    warningAlerts: 0,
    startTime: new Date(),
    elapsedTime: 0,
    isRunning: false
  };
  private onAlertCallback?: (alert: Alert) => void;
  private onStatsUpdateCallback?: (stats: SimulationStats) => void;
  private thresholds: Threshold[] = [];

  constructor() {
    this.loadThresholds();
  }

  /**
   * Load thresholds from database
   */
  private async loadThresholds() {
    try {
      const { data, error } = await supabase
        .from('alert_thresholds')
        .select('*')
        .eq('is_active', true);

      if (error) throw error;
      this.thresholds = data || [];
      console.log('Loaded thresholds:', this.thresholds);
    } catch (error) {
      console.error('Error loading thresholds:', error);
      // Use default thresholds if database fetch fails
      this.thresholds = [
        { metric_type: 'aqi', critical_threshold: 150, warning_threshold: 100, normal_threshold: 50, unit: 'AQI' },
        { metric_type: 'traffic', critical_threshold: 30, warning_threshold: 20, normal_threshold: 10, unit: 'vehicles/min' },
        { metric_type: 'co2', critical_threshold: 800, warning_threshold: 600, normal_threshold: 400, unit: 'ppm' },
        { metric_type: 'temperature', critical_threshold: 35, warning_threshold: 30, normal_threshold: 25, unit: '°C' },
        { metric_type: 'parking', critical_threshold: 90, warning_threshold: 75, normal_threshold: 50, unit: '%' },
        { metric_type: 'infrastructure', critical_threshold: 40, warning_threshold: 60, normal_threshold: 80, unit: 'score' },
      ];
    }
  }

  /**
   * Start simulation
   */
  async start(config: SimulationConfig): Promise<void> {
    if (this.stats.isRunning) {
      console.log('Simulation already running');
      return;
    }

    console.log('Starting alert simulation with config:', config);
    
    this.stats = {
      totalReadings: 0,
      alertsGenerated: 0,
      criticalAlerts: 0,
      warningAlerts: 0,
      startTime: new Date(),
      elapsedTime: 0,
      isRunning: true
    };

    // Ensure thresholds are loaded
    await this.loadThresholds();

    // Trigger n8n to start generating alerts
    if (isN8nSimulationConfigured()) {
      console.log('🎯 Triggering n8n to start alert generation...');
      const result = await startSimulationAlerts();
      if (result.success) {
        console.log('✅ n8n alert generation started successfully');
      } else {
        console.warn('⚠️ n8n alert generation failed to start:', result.error);
      }
    } else {
      console.log('ℹ️ n8n simulation webhook not configured - running simulation without n8n integration');
    }

    this.intervalId = window.setInterval(async () => {
      await this.processSensorReading(config);
      
      // Update elapsed time
      this.stats.elapsedTime = Date.now() - this.stats.startTime.getTime();
      
      // Notify stats update
      if (this.onStatsUpdateCallback) {
        this.onStatsUpdateCallback({ ...this.stats });
      }

      // Check if duration limit reached
      if (config.duration && this.stats.elapsedTime >= config.duration) {
        this.stop();
      }
    }, config.interval);
  }

  /**
   * Process a single sensor reading
   */
  private async processSensorReading(config: SimulationConfig): Promise<void> {
    try {
      // Generate sensor reading
      const sensorType = config.sensorTypes.length > 0 
        ? config.sensorTypes[Math.floor(Math.random() * config.sensorTypes.length)]
        : undefined;
      
      const area = config.areas.length > 0
        ? config.areas[Math.floor(Math.random() * config.areas.length)]
        : undefined;

      const reading = generateSensorReading(sensorType, area);
      this.stats.totalReadings++;

      console.log('Generated sensor reading:', reading);

      // Insert sensor data into database
      const { error: sensorError } = await supabase
        .from('sensor_data')
        .insert([reading]);

      if (sensorError) {
        console.error('Error inserting sensor data:', sensorError);
      }

      // Check thresholds
      const analysis = analyzeThresholds(reading, this.thresholds);

      if (analysis.violates) {
        await this.createAlert(reading, analysis);
      }
    } catch (error) {
      console.error('Error processing sensor reading:', error);
    }
  }

  /**
   * Create alert from sensor reading
   */
  private async createAlert(
    reading: MockSensorReading,
    analysis: { alertType?: 'critical' | 'warning'; severityLevel?: 1 | 2 | 3; thresholdValue?: number }
  ): Promise<void> {
    try {
      const { title, description } = generateAlertContent(reading, analysis.alertType!);
      
      // Calculate expiry (1 hour for critical, 2 hours for warning)
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + (analysis.alertType === 'critical' ? 1 : 2));

      const alertData = {
        alert_type: analysis.alertType!,
        severity_level: analysis.severityLevel!,
        category: getCategory(reading.sensor_type),
        title,
        description,
        ai_analysis: null, // Will be filled by n8n workflow
        recommendations: [],
        area: reading.area,
        location: reading.location,
        source: 'simulation',
        status: 'active' as const,
        priority: analysis.severityLevel!,
        sensor_value: reading.value,
        threshold_value: analysis.thresholdValue,
        metadata: {
          ...reading.metadata,
          sensor_id: reading.sensor_id,
          sensor_type: reading.sensor_type,
          unit: reading.unit
        },
        expires_at: expiresAt.toISOString()
      };

      // Insert alert
      const { data, error } = await supabase
        .from('alerts')
        .insert([alertData])
        .select()
        .single();

      if (error) {
        console.error('Error creating alert:', error);
        return;
      }

      console.log('Alert created:', data);

      // Update stats
      this.stats.alertsGenerated++;
      if (analysis.alertType === 'critical') {
        this.stats.criticalAlerts++;
      } else if (analysis.alertType === 'warning') {
        this.stats.warningAlerts++;
      }

      // Notify callback
      if (this.onAlertCallback && data) {
        this.onAlertCallback(data as Alert);
      }

      // Trigger n8n workflow (if configured)
      await this.triggerN8nWorkflow(data);
    } catch (error) {
      console.error('Error creating alert:', error);
    }
  }

  /**
   * Trigger n8n workflow for AI analysis
   */
  private async triggerN8nWorkflow(alert: any): Promise<void> {
    try {
      // Check if n8n webhook URL is configured
      const n8nWebhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL;
      
      if (!n8nWebhookUrl) {
        console.log('n8n webhook URL not configured, skipping AI analysis');
        return;
      }

      console.log('Triggering n8n workflow for alert:', alert.id);

      const response = await fetch(n8nWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          alert_id: alert.id,
          sensor_data: {
            sensor_type: alert.metadata.sensor_type,
            value: alert.sensor_value,
            unit: alert.metadata.unit,
            location: alert.location,
            area: alert.area
          },
          threshold_value: alert.threshold_value,
          alert_type: alert.alert_type,
          category: alert.category
        })
      });

      if (!response.ok) {
        console.error('n8n workflow trigger failed:', response.statusText);
      } else {
        console.log('n8n workflow triggered successfully');
      }
    } catch (error) {
      console.error('Error triggering n8n workflow:', error);
    }
  }

  /**
   * Stop simulation
   */
  async stop(): Promise<void> {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.stats.isRunning = false;
    console.log('Simulation stopped');
    
    // Stop n8n alert generation
    if (isN8nSimulationConfigured()) {
      console.log('🛑 Stopping n8n alert generation...');
      const result = await stopSimulationAlerts();
      if (result.success) {
        console.log('✅ n8n alert generation stopped successfully');
      } else {
        console.warn('⚠️ Failed to stop n8n alert generation:', result.error);
      }
    }
    
    if (this.onStatsUpdateCallback) {
      this.onStatsUpdateCallback({ ...this.stats });
    }
  }

  /**
   * Get current stats
   */
  getStats(): SimulationStats {
    return { ...this.stats };
  }

  /**
   * Register alert callback
   */
  onAlert(callback: (alert: Alert) => void): void {
    this.onAlertCallback = callback;
  }

  /**
   * Register stats update callback
   */
  onStatsUpdate(callback: (stats: SimulationStats) => void): void {
    this.onStatsUpdateCallback = callback;
  }

  /**
   * Check if simulation is running
   */
  isRunning(): boolean {
    return this.stats.isRunning;
  }
}

// =====================================================
// EXPORT SINGLETON
// =====================================================

export const alertSimulator = new AlertSimulator();
