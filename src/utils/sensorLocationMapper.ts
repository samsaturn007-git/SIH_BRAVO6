

import { SENSOR_LOCATIONS, type SensorLocation } from '@/components/3d/CampusModel';
import type { Alert } from '@/services/smartAlerts';


export function getValidSensorIds(): string[] {
  return SENSOR_LOCATIONS.map(sensor => sensor.id);
}


export function getValidSensorAreas(): string[] {
  return SENSOR_LOCATIONS.map(sensor => sensor.name);
}


export function getSensorById(sensorId: string): SensorLocation | undefined {
  return SENSOR_LOCATIONS.find(sensor => sensor.id === sensorId);
}


export function getSensorByArea(area: string): SensorLocation | undefined {
  const normalizedArea = area.toLowerCase().trim();
  return SENSOR_LOCATIONS.find(sensor => 
    sensor.name.toLowerCase().includes(normalizedArea) ||
    normalizedArea.includes(sensor.name.toLowerCase())
  );
}


export function isValidCampusLocation(area: string): boolean {
  if (!area) return false;
  
  const normalizedArea = area.toLowerCase().trim();
  
  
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
  
  
  const hasInvalidKeyword = invalidKeywords.some(keyword => 
    normalizedArea.includes(keyword)
  );
  
  if (hasInvalidKeyword) return false;
  
  
  return SENSOR_LOCATIONS.some(sensor => {
    const sensorName = sensor.name.toLowerCase();
    return sensorName.includes(normalizedArea) || 
           normalizedArea.includes(sensorName) ||
           sensor.id.toLowerCase().includes(normalizedArea);
  });
}


export function filterAlertsByCampusLocations(alerts: Alert[]): Alert[] {
  return alerts.filter(alert => {
    
    if (!alert.area) return false;
    
    
    return isValidCampusLocation(alert.area);
  });
}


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


export function mapAlertToSensor(alert: Alert): SensorLocation | null {
  if (!alert.area) return null;
  
  
  if (alert.metadata?.sensor_id) {
    const sensor = getSensorById(alert.metadata.sensor_id);
    if (sensor) return sensor;
  }
  
  
  const sensorByArea = getSensorByArea(alert.area);
  if (sensorByArea) return sensorByArea;
  
  
  if (alert.source) {
    const sensorBySource = getSensorByArea(alert.source);
    if (sensorBySource) return sensorBySource;
  }
  
  
  if (alert.location) {
    const sensorByLocation = getSensorByArea(alert.location);
    if (sensorByLocation) return sensorByLocation;
  }
  
  return null;
}


export function enrichAlertWithSensorData(alert: Alert): Alert & { sensor?: SensorLocation } {
  const sensor = mapAlertToSensor(alert);
  return {
    ...alert,
    sensor: sensor || undefined
  };
}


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
