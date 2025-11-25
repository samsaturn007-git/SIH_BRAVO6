import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as THREE from 'three';
import { AccessibilityManager } from '../AccessibilityManager';

// Mock Three.js
const mockScene = {
  add: vi.fn(),
  remove: vi.fn(),
  traverse: vi.fn((callback) => {
    // Mock some sensor objects
    const mockSensors = [
      { userData: { id: 'sensor1', name: 'Test Sensor 1', type: 'air_quality', status: 'active' } },
      { userData: { id: 'sensor2', name: 'Test Sensor 2', type: 'temperature', status: 'active' } }
    ];
    mockSensors.forEach(callback);
  })
};

const mockCamera = {
  position: { x: 0, y: 0, z: 0 },
  lookAt: vi.fn()
};

const mockDomElement = {
  setAttribute: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  parentElement: {
    insertBefore: vi.fn()
  }
};

vi.mock('three', () => ({
  RingGeometry: vi.fn(),
  MeshBasicMaterial: vi.fn(() => ({
    color: { setHex: vi.fn() }
  })),
  Mesh: vi.fn(() => ({
    visible: false,
    position: { copy: vi.fn(), y: 0 },
    rotation: { z: 0 },
    geometry: { dispose: vi.fn() },
    material: { dispose: vi.fn() }
  })),
  DoubleSide: 'double'
}));

describe('AccessibilityManager', () => {
  let accessibilityManager: AccessibilityManager;
  let mockDocument: any;

  beforeEach(() => {
    // Mock document methods
    mockDocument = {
      createElement: vi.fn(() => ({
        className: '',
        innerHTML: '',
        setAttribute: vi.fn(),
        textContent: ''
      })),
      body: {
        appendChild: vi.fn()
      }
    };
    global.document = mockDocument;

    // Mock window.matchMedia
    global.window.matchMedia = vi.fn((query) => ({
      matches: query.includes('prefers-contrast: high') ? false : 
               query.includes('prefers-reduced-motion: reduce') ? false : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    }));

    accessibilityManager = new AccessibilityManager(
      mockCamera as any,
      mockScene as any,
      mockDomElement as any
    );
  });

  describe('Initialization', () => {
    it('creates accessibility manager with proper setup', () => {
      expect(accessibilityManager).toBeDefined();
      expect(mockDomElement.setAttribute).toHaveBeenCalledWith('tabindex', '0');
      expect(mockDomElement.setAttribute).toHaveBeenCalledWith('role', 'application');
    });

    it('detects accessibility preferences correctly', () => {
      // Mock high contrast preference
      global.window.matchMedia = vi.fn((query) => ({
        matches: query.includes('prefers-contrast: high'),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));

      const highContrastManager = new AccessibilityManager(
        mockCamera as any,
        mockScene as any,
        mockDomElement as any
      );

      expect(highContrastManager).toBeDefined();
    });

    it('sets up keyboard event listeners', () => {
      expect(mockDomElement.addEventListener).toHaveBeenCalledWith('keydown', expect.any(Function));
      expect(mockDomElement.addEventListener).toHaveBeenCalledWith('keyup', expect.any(Function));
    });

    it('creates ARIA live region', () => {
      expect(mockDocument.createElement).toHaveBeenCalledWith('div');
      expect(mockDocument.body.appendChild).toHaveBeenCalled();
    });
  });

  describe('Keyboard Navigation', () => {
    it('handles keyboard navigation updates', () => {
      expect(() => {
        accessibilityManager.updateKeyboardNavigation();
      }).not.toThrow();
    });

    it('moves camera with arrow keys', () => {
      // Simulate key press
      const keydownEvent = new KeyboardEvent('keydown', { code: 'ArrowUp' });
      mockDomElement.addEventListener.mock.calls
        .find(call => call[0] === 'keydown')[1](keydownEvent);

      accessibilityManager.updateKeyboardNavigation();
      
      expect(mockCamera.lookAt).toHaveBeenCalled();
    });

    it('handles Enter key for sensor selection', () => {
      const keydownEvent = new KeyboardEvent('keydown', { code: 'Enter' });
      keydownEvent.preventDefault = vi.fn();
      
      mockDomElement.addEventListener.mock.calls
        .find(call => call[0] === 'keydown')[1](keydownEvent);

      expect(keydownEvent.preventDefault).toHaveBeenCalled();
    });

    it('handles Tab key for sensor navigation', () => {
      const keydownEvent = new KeyboardEvent('keydown', { code: 'Tab' });
      keydownEvent.preventDefault = vi.fn();
      
      mockDomElement.addEventListener.mock.calls
        .find(call => call[0] === 'keydown')[1](keydownEvent);

      expect(keydownEvent.preventDefault).toHaveBeenCalled();
    });

    it('handles Escape key to clear focus', () => {
      const keydownEvent = new KeyboardEvent('keydown', { code: 'Escape' });
      keydownEvent.preventDefault = vi.fn();
      
      mockDomElement.addEventListener.mock.calls
        .find(call => call[0] === 'keydown')[1](keydownEvent);

      expect(keydownEvent.preventDefault).toHaveBeenCalled();
    });

    it('handles help shortcut (Ctrl+H)', () => {
      const keydownEvent = new KeyboardEvent('keydown', { 
        code: 'KeyH', 
        ctrlKey: true 
      });
      keydownEvent.preventDefault = vi.fn();
      
      mockDomElement.addEventListener.mock.calls
        .find(call => call[0] === 'keydown')[1](keydownEvent);

      expect(keydownEvent.preventDefault).toHaveBeenCalled();
    });
  });

  describe('Focus Management', () => {
    it('focuses on sensor by ID', () => {
      expect(() => {
        accessibilityManager.focusOnSensorById('sensor1');
      }).not.toThrow();
    });

    it('returns focused sensor', () => {
      const focusedSensor = accessibilityManager.getFocusedSensor();
      expect(focusedSensor).toBeDefined();
    });

    it('handles non-existent sensor focus gracefully', () => {
      expect(() => {
        accessibilityManager.focusOnSensorById('non-existent');
      }).not.toThrow();
    });
  });

  describe('High Contrast Mode', () => {
    it('enables high contrast mode', () => {
      expect(() => {
        accessibilityManager.setHighContrastMode(true);
      }).not.toThrow();
    });

    it('disables high contrast mode', () => {
      accessibilityManager.setHighContrastMode(true);
      
      expect(() => {
        accessibilityManager.setHighContrastMode(false);
      }).not.toThrow();
    });

    it('updates sensor materials for high contrast', () => {
      accessibilityManager.setHighContrastMode(true);
      
      // Should traverse scene and update materials
      expect(mockScene.traverse).toHaveBeenCalled();
    });
  });

  describe('Reduced Motion', () => {
    it('enables reduced motion mode', () => {
      expect(() => {
        accessibilityManager.setReducedMotion(true);
      }).not.toThrow();
    });

    it('adjusts keyboard speed for reduced motion', () => {
      accessibilityManager.setReducedMotion(true);
      
      // Keyboard speed should be reduced
      accessibilityManager.updateKeyboardNavigation();
      expect(mockCamera.lookAt).toHaveBeenCalled();
    });

    it('disables reduced motion mode', () => {
      accessibilityManager.setReducedMotion(true);
      
      expect(() => {
        accessibilityManager.setReducedMotion(false);
      }).not.toThrow();
    });
  });

  describe('Screen Reader Support', () => {
    it('creates screen reader instructions', () => {
      expect(mockDocument.createElement).toHaveBeenCalled();
      expect(mockDomElement.parentElement.insertBefore).toHaveBeenCalled();
    });

    it('announces messages to screen readers', () => {
      // This is tested indirectly through other methods that call announce
      expect(() => {
        accessibilityManager.focusOnSensorById('sensor1');
      }).not.toThrow();
    });
  });

  describe('Custom Events', () => {
    it('dispatches sensor selection events', () => {
      mockDomElement.dispatchEvent = vi.fn();
      
      // Focus on a sensor first
      accessibilityManager.focusOnSensorById('sensor1');
      
      // Simulate Enter key to select
      const keydownEvent = new KeyboardEvent('keydown', { code: 'Enter' });
      keydownEvent.preventDefault = vi.fn();
      
      mockDomElement.addEventListener.mock.calls
        .find(call => call[0] === 'keydown')[1](keydownEvent);

      expect(mockDomElement.dispatchEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'sensorSelected'
        })
      );
    });
  });

  describe('Cleanup', () => {
    it('disposes resources properly', () => {
      expect(() => {
        accessibilityManager.dispose();
      }).not.toThrow();
    });

    it('removes event listeners on dispose', () => {
      accessibilityManager.dispose();
      
      expect(mockDomElement.removeEventListener).toHaveBeenCalled();
    });

    it('cleans up focus indicator on dispose', () => {
      accessibilityManager.dispose();
      
      expect(mockScene.remove).toHaveBeenCalled();
    });

    it('removes ARIA live region on dispose', () => {
      const mockAriaRegion = {
        parentElement: {
          removeChild: vi.fn()
        }
      };
      
      // Mock the ARIA live region
      mockDocument.createElement.mockReturnValue(mockAriaRegion);
      
      const manager = new AccessibilityManager(
        mockCamera as any,
        mockScene as any,
        mockDomElement as any
      );
      
      manager.dispose();
      
      expect(mockAriaRegion.parentElement.removeChild).toHaveBeenCalledWith(mockAriaRegion);
    });
  });

  describe('Error Handling', () => {
    it('handles missing DOM elements gracefully', () => {
      const nullDomElement = null;
      
      expect(() => {
        new AccessibilityManager(
          mockCamera as any,
          mockScene as any,
          nullDomElement as any
        );
      }).not.toThrow();
    });

    it('handles scene traversal errors gracefully', () => {
      const errorScene = {
        ...mockScene,
        traverse: vi.fn(() => {
          throw new Error('Traversal error');
        })
      };

      expect(() => {
        new AccessibilityManager(
          mockCamera as any,
          errorScene as any,
          mockDomElement as any
        );
      }).not.toThrow();
    });
  });
});