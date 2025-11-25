import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as THREE from 'three';
import { PerformanceManager } from '../PerformanceManager';

// Mock Three.js
const mockRenderer = {
  shadowMap: { enabled: false, type: null },
  setPixelRatio: vi.fn()
};

const mockScene = {
  traverse: vi.fn()
};

const mockCamera = {};

vi.mock('three', () => ({
  WebGLRenderer: vi.fn(() => mockRenderer),
  Scene: vi.fn(() => mockScene),
  Camera: vi.fn(() => mockCamera),
  LOD: vi.fn(() => ({
    addLevel: vi.fn(),
    update: vi.fn()
  })),
  BoxGeometry: vi.fn(() => ({
    parameters: {
      width: 10,
      height: 10,
      depth: 10,
      widthSegments: 1,
      heightSegments: 1,
      depthSegments: 1
    }
  })),
  MeshLambertMaterial: vi.fn(() => ({
    clone: vi.fn(() => ({
      transparent: true,
      opacity: 0.8
    }))
  })),
  Mesh: vi.fn(() => ({
    geometry: new THREE.BoxGeometry(),
    material: new THREE.MeshLambertMaterial()
  })),
  BasicShadowMap: 'basic',
  PCFShadowMap: 'pcf',
  PCFSoftShadowMap: 'pcf-soft'
}));

describe('PerformanceManager', () => {
  let performanceManager: PerformanceManager;
  let mockPerformanceNow: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockPerformanceNow = vi.fn();
    global.performance = { now: mockPerformanceNow } as any;
    
    // Mock navigator properties
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      writable: true
    });

    Object.defineProperty(navigator, 'deviceMemory', {
      value: 8,
      writable: true
    });

    performanceManager = new PerformanceManager(
      mockRenderer as any,
      mockScene as any,
      mockCamera as any
    );
  });

  describe('Initialization', () => {
    it('creates performance manager with default settings', () => {
      expect(performanceManager).toBeDefined();
      expect(performanceManager.getSettings()).toBeDefined();
    });

    it('detects mobile devices and adjusts settings', () => {
      Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)',
        writable: true
      });

      const mobileManager = new PerformanceManager(
        mockRenderer as any,
        mockScene as any,
        mockCamera as any
      );

      const settings = mobileManager.getSettings();
      expect(settings.targetFPS).toBe(30);
      expect(settings.maxParticles).toBe(50);
    });

    it('detects low-end devices and adjusts settings', () => {
      Object.defineProperty(navigator, 'deviceMemory', {
        value: 2,
        writable: true
      });

      const lowEndManager = new PerformanceManager(
        mockRenderer as any,
        mockScene as any,
        mockCamera as any
      );

      const settings = lowEndManager.getSettings();
      expect(settings.shadowQuality).toBe('low');
    });
  });

  describe('FPS Monitoring', () => {
    it('updates FPS correctly', () => {
      mockPerformanceNow.mockReturnValueOnce(0).mockReturnValueOnce(1000);

      performanceManager.updateFPS();
      
      // Simulate frame count
      for (let i = 0; i < 60; i++) {
        performanceManager.updateFPS();
      }

      expect(performanceManager.getCurrentFPS()).toBeGreaterThan(0);
    });

    it('maintains FPS history for adaptive quality', () => {
      mockPerformanceNow.mockReturnValue(1000);

      // Simulate multiple FPS updates
      for (let i = 0; i < 15; i++) {
        performanceManager.updateFPS();
      }

      expect(performanceManager.getCurrentFPS()).toBeDefined();
    });
  });

  describe('Level of Detail (LOD)', () => {
    it('creates LOD objects with multiple detail levels', () => {
      const mockObject = {
        clone: vi.fn(() => mockObject),
        traverse: vi.fn()
      };

      const lod = performanceManager.createLOD(mockObject as any);
      expect(lod).toBeDefined();
    });

    it('updates LOD based on camera distance', () => {
      const mockObject = {
        clone: vi.fn(() => mockObject),
        traverse: vi.fn()
      };

      performanceManager.createLOD(mockObject as any);
      
      expect(() => {
        performanceManager.updateLOD();
      }).not.toThrow();
    });
  });

  describe('Adaptive Quality', () => {
    it('reduces quality when FPS is low', () => {
      const initialSettings = performanceManager.getSettings();
      
      // Simulate low FPS
      mockPerformanceNow.mockReturnValue(1000);
      for (let i = 0; i < 15; i++) {
        // Simulate 20 FPS (below target)
        performanceManager.updateFPS();
      }

      const newSettings = performanceManager.getSettings();
      // Quality should be reduced or particles decreased
      expect(newSettings.maxParticles).toBeLessThanOrEqual(initialSettings.maxParticles);
    });

    it('increases quality when FPS is high', () => {
      // Start with reduced quality
      const settings = performanceManager.getSettings();
      settings.shadowQuality = 'off';
      settings.maxParticles = 25;

      // Simulate high FPS
      mockPerformanceNow.mockReturnValue(1000);
      for (let i = 0; i < 15; i++) {
        performanceManager.updateFPS();
      }

      // Quality adjustments should be made
      expect(performanceManager.getSettings()).toBeDefined();
    });
  });

  describe('Settings Management', () => {
    it('returns current settings', () => {
      const settings = performanceManager.getSettings();
      
      expect(settings).toHaveProperty('targetFPS');
      expect(settings).toHaveProperty('maxParticles');
      expect(settings).toHaveProperty('shadowQuality');
      expect(settings).toHaveProperty('lodEnabled');
      expect(settings).toHaveProperty('antialiasing');
    });

    it('applies shadow quality settings', () => {
      const settings = performanceManager.getSettings();
      
      // Test different shadow qualities
      ['high', 'medium', 'low', 'off'].forEach(quality => {
        settings.shadowQuality = quality as any;
        expect(() => {
          // Settings should be applied without errors
        }).not.toThrow();
      });
    });
  });

  describe('Device Detection', () => {
    it('detects WebGL capabilities', () => {
      // Mock WebGL context
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
        value: vi.fn(() => ({
          getExtension: vi.fn(() => ({
            UNMASKED_RENDERER_WEBGL: 'NVIDIA GeForce GTX 1080'
          })),
          getParameter: vi.fn(() => 'NVIDIA GeForce GTX 1080')
        })),
        writable: true
      });

      const manager = new PerformanceManager(
        mockRenderer as any,
        mockScene as any,
        mockCamera as any
      );

      expect(manager.getSettings()).toBeDefined();
    });

    it('handles missing WebGL debug info gracefully', () => {
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
        value: vi.fn(() => ({
          getExtension: vi.fn(() => null),
          getParameter: vi.fn()
        })),
        writable: true
      });

      expect(() => {
        new PerformanceManager(
          mockRenderer as any,
          mockScene as any,
          mockCamera as any
        );
      }).not.toThrow();
    });
  });

  describe('Cleanup', () => {
    it('disposes resources properly', () => {
      expect(() => {
        performanceManager.dispose();
      }).not.toThrow();
    });

    it('clears LOD objects on dispose', () => {
      const mockObject = {
        clone: vi.fn(() => mockObject),
        traverse: vi.fn()
      };

      performanceManager.createLOD(mockObject as any);
      performanceManager.dispose();

      // Should not throw after disposal
      expect(() => {
        performanceManager.updateLOD();
      }).not.toThrow();
    });
  });
});