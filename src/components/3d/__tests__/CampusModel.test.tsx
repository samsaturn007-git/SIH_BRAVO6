import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as THREE from 'three';
import { CampusModel, CAMPUS_BUILDINGS, SENSOR_LOCATIONS } from '../CampusModel';

// Mock Three.js
vi.mock('three', () => ({
  Scene: vi.fn(() => ({
    add: vi.fn(),
    remove: vi.fn(),
    traverse: vi.fn()
  })),
  PlaneGeometry: vi.fn(),
  CircleGeometry: vi.fn(),
  BoxGeometry: vi.fn(),
  CylinderGeometry: vi.fn(),
  SphereGeometry: vi.fn(),
  RingGeometry: vi.fn(),
  ConeGeometry: vi.fn(),
  OctahedronGeometry: vi.fn(),
  MeshLambertMaterial: vi.fn(),
  MeshBasicMaterial: vi.fn(),
  Mesh: vi.fn(() => ({
    position: { set: vi.fn(), x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    castShadow: false,
    receiveShadow: false,
    userData: {},
    scale: { setScalar: vi.fn() },
    geometry: { dispose: vi.fn() },
    material: { dispose: vi.fn(), emissive: { setHex: vi.fn() }, opacity: 1 }
  })),
  Group: vi.fn(() => ({
    position: { set: vi.fn(), x: 0, y: 0, z: 0 },
    userData: {},
    children: [],
    add: vi.fn(),
    scale: { setScalar: vi.fn() },
    traverse: vi.fn()
  }))
}));

// Mock ParticleSystem
vi.mock('../ParticleSystem', () => ({
  ParticleSystem: vi.fn(() => ({
    animate: vi.fn(),
    dispose: vi.fn(),
    updateParticleCount: vi.fn()
  }))
}));

describe('CampusModel', () => {
  let mockScene: THREE.Scene;
  let campusModel: CampusModel;

  beforeEach(() => {
    mockScene = new THREE.Scene();
    campusModel = new CampusModel(mockScene);
  });

  describe('Initialization', () => {
    it('creates a campus model with scene', () => {
      expect(campusModel).toBeDefined();
      expect(mockScene.add).toHaveBeenCalled();
    });

    it('creates all buildings from config', () => {
      CAMPUS_BUILDINGS.forEach(building => {
        const retrievedBuilding = campusModel.getBuildingById(building.id);
        expect(retrievedBuilding).toBeDefined();
      });
    });

    it('creates all sensors from config', () => {
      SENSOR_LOCATIONS.forEach(sensor => {
        const retrievedSensor = campusModel.getSensorById(sensor.id);
        expect(retrievedSensor).toBeDefined();
      });
    });
  });

  describe('Sensor Management', () => {
    it('updates sensor status correctly', () => {
      const sensorId = SENSOR_LOCATIONS[0].id;
      
      campusModel.updateSensorStatus(sensorId, 'error');
      
      const sensor = campusModel.getSensorById(sensorId);
      expect(sensor?.userData.status).toBe('error');
    });

    it('handles hover state for sensors', () => {
      const sensorId = SENSOR_LOCATIONS[0].id;
      
      campusModel.setSensorHover(sensorId, true);
      
      const sensor = campusModel.getSensorById(sensorId);
      expect(sensor?.scale.setScalar).toHaveBeenCalledWith(1.2);
    });

    it('resets hover state correctly', () => {
      const sensorId = SENSOR_LOCATIONS[0].id;
      
      campusModel.setSensorHover(sensorId, true);
      campusModel.resetSensorHover(sensorId);
      
      const sensor = campusModel.getSensorById(sensorId);
      expect(sensor?.scale.setScalar).toHaveBeenCalledWith(1);
    });

    it('returns undefined for non-existent sensor', () => {
      const sensor = campusModel.getSensorById('non-existent-id');
      expect(sensor).toBeUndefined();
    });
  });

  describe('Building Management', () => {
    it('returns building by ID', () => {
      const buildingId = CAMPUS_BUILDINGS[0].id;
      const building = campusModel.getBuildingById(buildingId);
      expect(building).toBeDefined();
    });

    it('returns undefined for non-existent building', () => {
      const building = campusModel.getBuildingById('non-existent-id');
      expect(building).toBeUndefined();
    });
  });

  describe('Animation', () => {
    it('animates sensors without errors', () => {
      expect(() => {
        campusModel.animateSensors();
      }).not.toThrow();
    });

    it('handles animation for different sensor states', () => {
      const activeSensorId = SENSOR_LOCATIONS[0].id;
      const errorSensorId = SENSOR_LOCATIONS[1].id;
      
      campusModel.updateSensorStatus(activeSensorId, 'active');
      campusModel.updateSensorStatus(errorSensorId, 'error');
      
      expect(() => {
        campusModel.animateSensors();
      }).not.toThrow();
    });
  });

  describe('Cleanup', () => {
    it('disposes resources properly', () => {
      expect(() => {
        campusModel.dispose();
      }).not.toThrow();
    });
  });

  describe('Configuration Validation', () => {
    it('has valid campus buildings configuration', () => {
      expect(CAMPUS_BUILDINGS).toBeDefined();
      expect(CAMPUS_BUILDINGS.length).toBeGreaterThan(0);
      
      CAMPUS_BUILDINGS.forEach(building => {
        expect(building.id).toBeDefined();
        expect(building.name).toBeDefined();
        expect(building.position).toHaveLength(3);
        expect(building.dimensions).toHaveLength(3);
        expect(building.color).toBeDefined();
        expect(building.type).toBeDefined();
      });
    });

    it('has valid sensor locations configuration', () => {
      expect(SENSOR_LOCATIONS).toBeDefined();
      expect(SENSOR_LOCATIONS.length).toBeGreaterThan(0);
      
      SENSOR_LOCATIONS.forEach(sensor => {
        expect(sensor.id).toBeDefined();
        expect(sensor.name).toBeDefined();
        expect(sensor.position).toHaveLength(3);
        expect(sensor.type).toBeDefined();
        expect(sensor.status).toBeDefined();
      });
    });

    it('has unique building IDs', () => {
      const ids = CAMPUS_BUILDINGS.map(b => b.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('has unique sensor IDs', () => {
      const ids = SENSOR_LOCATIONS.map(s => s.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });
  });
});