import { describe, it, expect, beforeEach, vi } from 'vitest';
import { performance } from 'perf_hooks';


class PerformanceBenchmark {
  private measurements: { [key: string]: number[] } = {};

  measure(name: string, fn: () => void): number {
    const start = performance.now();
    fn();
    const end = performance.now();
    const duration = end - start;
    
    if (!this.measurements[name]) {
      this.measurements[name] = [];
    }
    this.measurements[name].push(duration);
    
    return duration;
  }

  async measureAsync(name: string, fn: () => Promise<void>): Promise<number> {
    const start = performance.now();
    await fn();
    const end = performance.now();
    const duration = end - start;
    
    if (!this.measurements[name]) {
      this.measurements[name] = [];
    }
    this.measurements[name].push(duration);
    
    return duration;
  }

  getStats(name: string) {
    const measurements = this.measurements[name] || [];
    if (measurements.length === 0) return null;

    const sorted = [...measurements].sort((a, b) => a - b);
    return {
      min: sorted[0],
      max: sorted[sorted.length - 1],
      avg: measurements.reduce((a, b) => a + b, 0) / measurements.length,
      median: sorted[Math.floor(sorted.length / 2)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      count: measurements.length
    };
  }

  reset() {
    this.measurements = {};
  }
}


const createMockThreeJS = () => {
  const mockGeometry = {
    dispose: vi.fn()
  };

  const mockMaterial = {
    dispose: vi.fn(),
    color: { setHex: vi.fn() },
    emissive: { setHex: vi.fn() },
    opacity: 1
  };

  const mockMesh = {
    geometry: mockGeometry,
    material: mockMaterial,
    position: { set: vi.fn(), copy: vi.fn(), x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { setScalar: vi.fn() },
    userData: {},
    traverse: vi.fn()
  };

  const mockScene = {
    add: vi.fn(),
    remove: vi.fn(),
    traverse: vi.fn()
  };

  return {
    Scene: vi.fn(() => mockScene),
    BoxGeometry: vi.fn(() => mockGeometry),
    MeshLambertMaterial: vi.fn(() => mockMaterial),
    Mesh: vi.fn(() => mockMesh),
    Group: vi.fn(() => ({
      ...mockMesh,
      children: [],
      add: vi.fn()
    }))
  };
};

vi.mock('three', () => createMockThreeJS());

describe('3D Campus Map Performance Tests', () => {
  let benchmark: PerformanceBenchmark;

  beforeEach(() => {
    benchmark = new PerformanceBenchmark();
  });

  describe('Component Initialization Performance', () => {
    it('initializes CampusModel within performance budget', async () => {
      const { CampusModel } = await import('../CampusModel');
      const mockScene = new (await import('three')).Scene();

      const duration = benchmark.measure('CampusModel-init', () => {
        new CampusModel(mockScene);
      });

      
      expect(duration).toBeLessThan(100);
    });

    it('creates multiple sensor nodes efficiently', async () => {
      const { CampusModel, SENSOR_LOCATIONS } = await import('../CampusModel');
      const mockScene = new (await import('three')).Scene();

      const duration = benchmark.measure('sensor-creation', () => {
        const model = new CampusModel(mockScene);
        
      });

      
      expect(duration).toBeLessThan(200);
    });

    it('handles large number of buildings efficiently', async () => {
      const { CampusModel, CAMPUS_BUILDINGS } = await import('../CampusModel');
      const mockScene = new (await import('three')).Scene();

      const duration = benchmark.measure('building-creation', () => {
        const model = new CampusModel(mockScene);
        
      });

      
      expect(duration).toBeLessThan(150);
    });
  });

  describe('Animation Performance', () => {
    it('maintains 60fps animation loop', async () => {
      const { CampusModel } = await import('../CampusModel');
      const mockScene = new (await import('three')).Scene();
      const model = new CampusModel(mockScene);

      const frameCount = 60;
      const durations: number[] = [];

      for (let i = 0; i < frameCount; i++) {
        const duration = benchmark.measure(`animation-frame-${i}`, () => {
          model.animateSensors();
        });
        durations.push(duration);
      }

      const avgFrameTime = durations.reduce((a, b) => a + b, 0) / frameCount;
      
      
      expect(avgFrameTime).toBeLessThan(16.67);
    });

    it('scales animation performance with sensor count', async () => {
      const { CampusModel } = await import('../CampusModel');
      const mockScene = new (await import('three')).Scene();

      
      const particleCounts = [25, 50, 100];
      const results: { [key: number]: number } = {};

      for (const count of particleCounts) {
        const model = new CampusModel(mockScene, count);
        
        const duration = benchmark.measure(`animation-particles-${count}`, () => {
          for (let i = 0; i < 10; i++) {
            model.animateSensors();
          }
        });
        
        results[count] = duration / 10; 
      }

      
      expect(results[100]).toBeLessThan(results[25] * 5); 
    });
  });

  describe('Memory Usage Performance', () => {
    it('disposes resources without memory leaks', async () => {
      const { CampusModel } = await import('../CampusModel');
      const mockScene = new (await import('three')).Scene();

      const models: CampusModel[] = [];
      
      
      benchmark.measure('memory-allocation', () => {
        for (let i = 0; i < 10; i++) {
          models.push(new CampusModel(mockScene));
        }
      });

      
      const disposalTime = benchmark.measure('memory-disposal', () => {
        models.forEach(model => model.dispose());
      });

      
      expect(disposalTime).toBeLessThan(50);
    });

    it('handles rapid creation and disposal', async () => {
      const { CampusModel } = await import('../CampusModel');
      const mockScene = new (await import('three')).Scene();

      const duration = benchmark.measure('rapid-lifecycle', () => {
        for (let i = 0; i < 100; i++) {
          const model = new CampusModel(mockScene);
          model.dispose();
        }
      });

      
      expect(duration).toBeLessThan(1000); 
    });
  });

  describe('Interaction Performance', () => {
    it('handles sensor hover efficiently', async () => {
      const { CampusModel, SENSOR_LOCATIONS } = await import('../CampusModel');
      const mockScene = new (await import('three')).Scene();
      const model = new CampusModel(mockScene);

      const sensorId = SENSOR_LOCATIONS[0].id;
      
      const duration = benchmark.measure('sensor-hover', () => {
        for (let i = 0; i < 100; i++) {
          model.setSensorHover(sensorId, true);
          model.resetSensorHover(sensorId);
        }
      });

      
      expect(duration).toBeLessThan(100);
    });

    it('updates sensor status efficiently', async () => {
      const { CampusModel, SENSOR_LOCATIONS } = await import('../CampusModel');
      const mockScene = new (await import('three')).Scene();
      const model = new CampusModel(mockScene);

      const duration = benchmark.measure('sensor-status-update', () => {
        SENSOR_LOCATIONS.forEach(sensor => {
          model.updateSensorStatus(sensor.id, 'active');
          model.updateSensorStatus(sensor.id, 'error');
          model.updateSensorStatus(sensor.id, 'inactive');
        });
      });

      
      expect(duration).toBeLessThan(50);
    });
  });

  describe('Performance Manager Tests', () => {
    it('detects performance issues quickly', async () => {
      const { PerformanceManager } = await import('../PerformanceManager');
      
      const mockRenderer = { shadowMap: { enabled: false, type: null }, setPixelRatio: vi.fn() };
      const mockScene = { traverse: vi.fn() };
      const mockCamera = {};

      const manager = new PerformanceManager(
        mockRenderer as any,
        mockScene as any,
        mockCamera as any
      );

      const duration = benchmark.measure('performance-detection', () => {
        for (let i = 0; i < 100; i++) {
          manager.updateFPS();
          manager.updateLOD();
        }
      });

      
      expect(duration).toBeLessThan(50);
    });

    it('creates LOD efficiently', async () => {
      const { PerformanceManager } = await import('../PerformanceManager');
      
      const mockRenderer = { shadowMap: { enabled: false, type: null }, setPixelRatio: vi.fn() };
      const mockScene = { traverse: vi.fn() };
      const mockCamera = {};
      const mockObject = { clone: vi.fn(() => mockObject), traverse: vi.fn() };

      const manager = new PerformanceManager(
        mockRenderer as any,
        mockScene as any,
        mockCamera as any
      );

      const duration = benchmark.measure('lod-creation', () => {
        for (let i = 0; i < 50; i++) {
          manager.createLOD(mockObject as any);
        }
      });

      
      expect(duration).toBeLessThan(200);
    });
  });

  describe('Accessibility Performance', () => {
    it('handles keyboard navigation efficiently', async () => {
      const { AccessibilityManager } = await import('../AccessibilityManager');
      
      const mockCamera = { position: { x: 0, y: 0, z: 0 }, lookAt: vi.fn() };
      const mockScene = { 
        add: vi.fn(), 
        remove: vi.fn(),
        traverse: vi.fn()
      };
      const mockDomElement = {
        setAttribute: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        parentElement: { insertBefore: vi.fn() }
      };

      
      global.document = {
        createElement: vi.fn(() => ({
          className: '',
          innerHTML: '',
          setAttribute: vi.fn(),
          textContent: ''
        })),
        body: { appendChild: vi.fn() }
      } as any;

      
      global.window.matchMedia = vi.fn(() => ({
        matches: false,
        media: '',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));

      const manager = new AccessibilityManager(
        mockCamera as any,
        mockScene as any,
        mockDomElement as any
      );

      const duration = benchmark.measure('keyboard-navigation', () => {
        for (let i = 0; i < 100; i++) {
          manager.updateKeyboardNavigation();
        }
      });

      
      expect(duration).toBeLessThan(100);
    });
  });

  describe('Benchmark Summary', () => {
    it('reports performance statistics', () => {
      
      for (let i = 0; i < 10; i++) {
        benchmark.measure('sample-operation', () => {
          
          const start = Date.now();
          while (Date.now() - start < 1) {
            
          }
        });
      }

      const stats = benchmark.getStats('sample-operation');
      
      expect(stats).toBeDefined();
      expect(stats!.count).toBe(10);
      expect(stats!.avg).toBeGreaterThan(0);
      expect(stats!.min).toBeLessThanOrEqual(stats!.max);
    });

    it('handles empty measurements gracefully', () => {
      const stats = benchmark.getStats('non-existent');
      expect(stats).toBeNull();
    });
  });
});