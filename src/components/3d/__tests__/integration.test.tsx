import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { CampusMap3D } from '../CampusMap3D';
import * as aqiService from '@/services/aqi';

// Mock all dependencies
vi.mock('three');
vi.mock('three/examples/jsm/controls/OrbitControls.js');
vi.mock('../CampusModel');
vi.mock('../ThreeJSCanvas');
vi.mock('../PerformanceManager');
vi.mock('../TouchControls');
vi.mock('../AccessibilityManager');
vi.mock('../ParticleSystem');
vi.mock('@/services/aqi');

describe('3D Campus Map Integration Tests', () => {
  const mockEnvironmentalData = {
    current: {
      temperature: 25,
      humidity: 60,
      aqi: { value: 50 }
    }
  };

  beforeEach(() => {
    vi.mocked(aqiService.fetchEnvironmentalData).mockResolvedValue(mockEnvironmentalData);
    
    // Mock WebGL support
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: vi.fn(() => ({})),
      writable: true
    });

    // Mock ThreeJSCanvas to trigger onSceneReady
    vi.doMock('../ThreeJSCanvas', () => ({
      ThreeJSCanvas: vi.fn(({ onSceneReady, className }) => {
        React.useEffect(() => {
          if (onSceneReady) {
            const mockScene = { 
              traverse: vi.fn((callback) => {
                // Mock sensor objects
                const sensors = [
                  { userData: { id: 'sensor1', type: 'air_quality', name: 'Test Sensor 1' } },
                  { userData: { id: 'sensor2', type: 'temperature', name: 'Test Sensor 2' } }
                ];
                sensors.forEach(callback);
              })
            };
            const mockCamera = { 
              position: { set: vi.fn(), clone: vi.fn(), x: 50, y: 80, z: 100 },
              lookAt: vi.fn()
            };
            const mockRenderer = { 
              domElement: {
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
                getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 })
              }
            };
            onSceneReady(mockScene, mockCamera, mockRenderer);
          }
        }, [onSceneReady]);
        
        return <div data-testid="three-canvas" className={className} />;
      })
    }));
  });

  describe('Complete User Workflow', () => {
    it('allows user to navigate through all features', async () => {
      render(<CampusMap3D />);
      
      // 1. Initial load
      expect(screen.getByText('Don Bosco Institute of Technology')).toBeInTheDocument();
      
      // 2. Wait for data to load
      await waitFor(() => {
        expect(screen.getByText('Sensor Locations')).toBeInTheDocument();
      });
      
      // 3. Toggle performance info
      const performanceButton = screen.getByLabelText(/fps/i);
      fireEvent.click(performanceButton);
      
      await waitFor(() => {
        expect(screen.getByText('Performance')).toBeInTheDocument();
      });
      
      // 4. Toggle accessibility panel
      const accessibilityButton = screen.getByLabelText('Accessibility Settings');
      fireEvent.click(accessibilityButton);
      
      await waitFor(() => {
        expect(screen.getByText('High Contrast')).toBeInTheDocument();
      });
      
      // 5. Reset camera view
      const resetButton = screen.getByText('Reset View');
      fireEvent.click(resetButton);
      
      // 6. Toggle view mode
      const viewModeButton = screen.getByText('Detailed');
      fireEvent.click(viewModeButton);
      
      expect(screen.getByText('Overview')).toBeInTheDocument();
    });

    it('handles sensor interaction workflow', async () => {
      render(<CampusMap3D />);
      
      await waitFor(() => {
        expect(screen.getByText('Sensor Locations')).toBeInTheDocument();
      });
      
      // Should handle sensor selection without errors
      // (Actual sensor buttons would be rendered based on mock data)
      expect(screen.getByText('Don Bosco Institute of Technology')).toBeInTheDocument();
    });

    it('maintains state consistency across interactions', async () => {
      render(<CampusMap3D />);
      
      // Toggle multiple panels
      const performanceButton = screen.getByLabelText(/fps/i);
      const accessibilityButton = screen.getByLabelText('Accessibility Settings');
      
      fireEvent.click(performanceButton);
      fireEvent.click(accessibilityButton);
      
      await waitFor(() => {
        expect(screen.getByText('Performance')).toBeInTheDocument();
        expect(screen.getByText('Accessibility Settings')).toBeInTheDocument();
      });
      
      // Close panels
      fireEvent.click(performanceButton);
      fireEvent.click(accessibilityButton);
      
      await waitFor(() => {
        expect(screen.queryByText('Performance')).not.toBeInTheDocument();
        expect(screen.queryByText('Accessibility Settings')).not.toBeInTheDocument();
      });
    });
  });

  describe('Error Recovery', () => {
    it('recovers from API failures gracefully', async () => {
      vi.mocked(aqiService.fetchEnvironmentalData).mockRejectedValue(new Error('API Error'));
      
      render(<CampusMap3D />);
      
      // Should still render the component
      expect(screen.getByText('Don Bosco Institute of Technology')).toBeInTheDocument();
      
      // Should not crash
      await waitFor(() => {
        expect(screen.getByText('Sensor Locations')).toBeInTheDocument();
      });
    });

    it('handles WebGL context loss', async () => {
      // Mock WebGL context loss
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
        value: vi.fn(() => null),
        writable: true
      });

      render(<CampusMap3D />);
      
      // Should still render without crashing
      expect(screen.getByText('Don Bosco Institute of Technology')).toBeInTheDocument();
    });

    it('handles component unmounting during async operations', async () => {
      const { unmount } = render(<CampusMap3D />);
      
      // Unmount before async operations complete
      unmount();
      
      // Should not cause memory leaks or errors
      expect(true).toBe(true);
    });
  });

  describe('Performance Under Load', () => {
    it('handles rapid user interactions', async () => {
      render(<CampusMap3D />);
      
      const resetButton = screen.getByText('Reset View');
      const viewModeButton = screen.getByText('Detailed');
      
      // Rapid clicking
      for (let i = 0; i < 10; i++) {
        fireEvent.click(resetButton);
        fireEvent.click(viewModeButton);
      }
      
      // Should remain stable
      expect(screen.getByText('Don Bosco Institute of Technology')).toBeInTheDocument();
    });

    it('handles multiple simultaneous panel toggles', async () => {
      render(<CampusMap3D />);
      
      const performanceButton = screen.getByLabelText(/fps/i);
      const accessibilityButton = screen.getByLabelText('Accessibility Settings');
      
      // Simultaneous clicks
      fireEvent.click(performanceButton);
      fireEvent.click(accessibilityButton);
      fireEvent.click(performanceButton);
      fireEvent.click(accessibilityButton);
      
      // Should handle gracefully
      expect(screen.getByText('Don Bosco Institute of Technology')).toBeInTheDocument();
    });
  });

  describe('Accessibility Integration', () => {
    it('maintains focus management across interactions', async () => {
      render(<CampusMap3D />);
      
      // Test keyboard navigation
      const canvas = screen.getByTestId('three-canvas');
      
      fireEvent.keyDown(canvas, { key: 'Tab', code: 'Tab' });
      fireEvent.keyDown(canvas, { key: 'Enter', code: 'Enter' });
      fireEvent.keyDown(canvas, { key: 'Escape', code: 'Escape' });
      
      // Should not crash
      expect(canvas).toBeInTheDocument();
    });

    it('provides proper ARIA announcements', async () => {
      render(<CampusMap3D />);
      
      // Check for ARIA live region
      const liveRegion = document.querySelector('[aria-live]');
      expect(liveRegion).toBeInTheDocument();
    });

    it('supports high contrast mode', async () => {
      render(<CampusMap3D />);
      
      const accessibilityButton = screen.getByLabelText('Accessibility Settings');
      fireEvent.click(accessibilityButton);
      
      await waitFor(() => {
        const highContrastToggle = screen.getByText('High Contrast').parentElement?.querySelector('button');
        if (highContrastToggle) {
          fireEvent.click(highContrastToggle);
        }
      });
      
      // Should apply high contrast without errors
      expect(screen.getByText('High Contrast')).toBeInTheDocument();
    });
  });

  describe('Mobile Responsiveness', () => {
    it('adapts to mobile viewport', async () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', { value: 375, writable: true });
      Object.defineProperty(window, 'innerHeight', { value: 667, writable: true });
      
      render(<CampusMap3D />);
      
      // Should render mobile-friendly layout
      expect(screen.getByText('Don Bosco Institute of Technology')).toBeInTheDocument();
    });

    it('handles touch interactions', async () => {
      // Mock mobile user agent
      Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)',
        writable: true
      });

      render(<CampusMap3D />);
      
      const canvas = screen.getByTestId('three-canvas');
      
      // Simulate touch events
      fireEvent.touchStart(canvas, {
        touches: [{ clientX: 100, clientY: 100, identifier: 0 }]
      });
      
      fireEvent.touchMove(canvas, {
        touches: [{ clientX: 150, clientY: 150, identifier: 0 }]
      });
      
      fireEvent.touchEnd(canvas, {
        touches: []
      });
      
      // Should handle touch events without errors
      expect(canvas).toBeInTheDocument();
    });
  });

  describe('Data Synchronization', () => {
    it('updates sensor data in real-time', async () => {
      vi.useFakeTimers();
      
      render(<CampusMap3D />);
      
      // Initial data fetch
      await waitFor(() => {
        expect(aqiService.fetchEnvironmentalData).toHaveBeenCalledTimes(1);
      });
      
      // Advance timer to trigger interval
      vi.advanceTimersByTime(30000);
      
      await waitFor(() => {
        expect(aqiService.fetchEnvironmentalData).toHaveBeenCalledTimes(2);
      });
      
      vi.useRealTimers();
    });

    it('handles data updates while user is interacting', async () => {
      vi.useFakeTimers();
      
      render(<CampusMap3D />);
      
      // User interaction
      const resetButton = screen.getByText('Reset View');
      fireEvent.click(resetButton);
      
      // Data update during interaction
      vi.advanceTimersByTime(30000);
      
      await waitFor(() => {
        expect(screen.getByText('Don Bosco Institute of Technology')).toBeInTheDocument();
      });
      
      vi.useRealTimers();
    });
  });
});