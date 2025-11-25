/**
 * Sensor Location Mapper
 * Maps alerts to valid sensor locations from the 2D/3D campus map views
 * Filters out irrelevant alerts (e.g., shopping centers) that don't match campus sensors
 */

import { SENSOR_LOCATIONS, type SensorLocation } from '@/components/3d/CampusModel';
import type { Alert } from '@/services/smartAlerts';

/**
 * Get all valid sensor IDs from the campus map
 */
export function getValidSensorIds(): string[] {
  return SENSOR_LOCATIONS.map(sensor => sensor.id);
}

/**
 * Get all valid sensor areas/locations from the campus map
 */
export function getValidSensorAreas(): string[] {
  return SENSOR_LOCATIONS.map(sensor => sensor.name);
}

/**
 * Get sensor location by ID
 */
export function getSensorById(sensorId: string): SensorLocation | undefined {
  return SENSOR_LOCATIONS.find(sensor => sensor.id === sensorId);
}

/**
 * Get sensor location by area name (case-insensitive partial match)
 */
export function getSensorByArea(area: string): SensorLocation | undefined {
  const normalizedArea = area.toLowerCase().trim();
  return SENSOR_LOCATIONS.find(sensor => 
    sensor.name.toLowerCase().includes(normalizedArea) ||
    normalizedArea.includes(sensor.name.toLowerCase())
  );
}

/**
 * Check if an area/location is a valid campus sensor location
 */
export function isValidCampusLocation(area: string): boolean {
  if (!area) return false;
  
  const normalizedArea = area.toLowerCase().trim();
  
  // List of keywords that indicate non-campus locations
  const invalidKeywords = [
    'shopping',
    'mall',
    'market',
    'store',
    'shop',
    'retail',
    'commercial complex',
    'plaza',
    'bazaar',
    'supermarket'
  ];
  
  // Check if area contains any invalid keywords
  const hasInvalidKeyword = invalidKeywords.some(keyword => 
    normalizedArea.includes(keyword)
  );
  
  if (hasInvalidKeyword) return false;
  
  // Check if area matches any sensor location
  return SENSOR_LOCATIONS.some(sensor => {
    const sensorName = sensor.name.toLowerCase();
    return sensorName.includes(normalizedArea) || 
           normalizedArea.includes(sensorName) ||
           sensor.id.toLowerCase().includes(normalizedArea);
  });
}

/**
 * Filter alerts to only show those from valid campus sensor locations
 */
export function filterAlertsByCampusLocations(alerts: Alert[]): Alert[] {
  return alerts.filter(alert => {
    // Check if alert has a valid area
    if (!alert.area) return false;
    
    // Check if the area is a valid campus location
    return isValidCampusLocation(alert.area);
  });
}

/**
 * Get sensor type icon name based on sensor type
 */
export function getSensorTypeIcon(sensorType: string): string {
  switch (sensorType) {
    case 'air_quality':
      return 'wind';
    case 'temperature':
      return 'thermometer';
    case 'humidity':
      return 'droplets';
    case 'noise':
      return 'volume-2';
    case 'multi_sensor':
      return 'activity';
    default:
      return 'activity';
  }
}

/**
 * Map alert location/area to the nearest sensor on campus
 */
export function mapAlertToSensor(alert: Alert): SensorLocation | null {
  if (!alert.area) return null;
  
  // Try exact match by sensor ID in metadata
  if (alert.metadata?.sensor_id) {
    const sensor = getSensorById(alert.metadata.sensor_id);
    if (sensor) return sensor;
  }
  
  // Try matching by area name
  const sensorByArea = getSensorByArea(alert.area);
  if (sensorByArea) return sensorByArea;
  
  // Try matching by source field
  if (alert.source) {
    const sensorBySource = getSensorByArea(alert.source);
    if (sensorBySource) return sensorBySource;
  }
  
  // Try matching by location field
  if (alert.location) {
    const sensorByLocation = getSensorByArea(alert.location);
    if (sensorByLocation) return sensorByLocation;
  }
  
  return null;
}

/**
 * Enrich alert with sensor location data
 */
export function enrichAlertWithSensorData(alert: Alert): Alert & { sensor?: SensorLocation } {
  const sensor = mapAlertToSensor(alert);
  return {
    ...alert,
    sensor: sensor || undefined
  };
}

/**
 * Get alerts grouped by sensor location
 */
export function groupAlertsBySensor(alerts: Alert[]): Map<string, Alert[]> {
  const grouped = new Map<string, Alert[]>();
  
  alerts.forEach(alert => {
    const sensor = mapAlertToSensor(alert);
    if (sensor) {
      const existing = grouped.get(sensor.id) || [];
      grouped.set(sensor.id, [...existing, alert]);
    }
  });
  
  return grouped;
}

/**
 * Get sensor locations that have active alerts
 */
export function getSensorsWithAlerts(alerts: Alert[]): SensorLocation[] {
  const sensorIds = new Set<string>();
  
  alerts.forEach(alert => {
    const sensor = mapAlertToSensor(alert);
    if (sensor) {
      sensorIds.add(sensor.id);
    }
  });
  
  return Array.from(sensorIds)
    .map(id => getSensorById(id))
    .filter((sensor): sensor is SensorLocation => sensor !== undefined);
}

/**
 * Get campus-specific alert statistics
 */
export function getCampusAlertStats(alerts: Alert[]) {
  const campusAlerts = filterAlertsByCampusLocations(alerts);
  const sensorsWithAlerts = getSensorsWithAlerts(campusAlerts);
  
  return {
    totalAlerts: campusAlerts.length,
    affectedSensors: sensorsWithAlerts.length,
    totalSensors: SENSOR_LOCATIONS.length,
    coveragePercentage: (sensorsWithAlerts.length / SENSOR_LOCATIONS.length) * 100,
    alertsBySensor: groupAlertsBySensor(campusAlerts)
  };
}
