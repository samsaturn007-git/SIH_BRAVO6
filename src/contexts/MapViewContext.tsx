/**
 * Map View Context
 * Provides shared state between map views (2D/3D) and alerts page
 * Allows filtering alerts based on selected sensors and map interactions
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import type { SensorLocation } from '@/components/3d/CampusModel';

interface MapViewContextType {
  // Selected sensor in map view
  selectedSensor: string | null;
  setSelectedSensor: (sensorId: string | null) => void;
  
  // Active map view mode
  mapViewMode: '2d' | '3d' | null;
  setMapViewMode: (mode: '2d' | '3d' | null) => void;
  
  // Filter alerts by map sensors
  filterByMapSensors: boolean;
  setFilterByMapSensors: (filter: boolean) => void;
  
  // Highlighted sensors (e.g., those with alerts)
  highlightedSensors: string[];
  setHighlightedSensors: (sensorIds: string[]) => void;
  
  // Selected sensor details
  selectedSensorDetails: SensorLocation | null;
  setSelectedSensorDetails: (sensor: SensorLocation | null) => void;
  
  // Helper to check if a sensor is highlighted
  isSensorHighlighted: (sensorId: string) => boolean;
  
  // Helper to toggle sensor selection
  toggleSensor: (sensorId: string) => void;
}

const MapViewContext = createContext<MapViewContextType | undefined>(undefined);

export function MapViewProvider({ children }: { children: React.ReactNode }) {
  const [selectedSensor, setSelectedSensor] = useState<string | null>(null);
  const [mapViewMode, setMapViewMode] = useState<'2d' | '3d' | null>(null);
  const [filterByMapSensors, setFilterByMapSensors] = useState(true);
  const [highlightedSensors, setHighlightedSensors] = useState<string[]>([]);
  const [selectedSensorDetails, setSelectedSensorDetails] = useState<SensorLocation | null>(null);

  const isSensorHighlighted = useCallback((sensorId: string) => {
    return highlightedSensors.includes(sensorId);
  }, [highlightedSensors]);

  const toggleSensor = useCallback((sensorId: string) => {
    setSelectedSensor(prev => prev === sensorId ? null : sensorId);
  }, []);

  const value: MapViewContextType = {
    selectedSensor,
    setSelectedSensor,
    mapViewMode,
    setMapViewMode,
    filterByMapSensors,
    setFilterByMapSensors,
    highlightedSensors,
    setHighlightedSensors,
    selectedSensorDetails,
    setSelectedSensorDetails,
    isSensorHighlighted,
    toggleSensor
  };

  return (
    <MapViewContext.Provider value={value}>
      {children}
    </MapViewContext.Provider>
  );
}

export function useMapView() {
  const context = useContext(MapViewContext);
  if (context === undefined) {
    throw new Error('useMapView must be used within a MapViewProvider');
  }
  return context;
}
