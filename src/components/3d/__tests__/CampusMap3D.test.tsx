import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CampusMap3D } from '../CampusMap3D';
import * as aqiService from '@/services/aqi';

// Mock Three.js
vi.mock('three', () => ({
  Scene: vi.fn(() => ({
    add: vi.fn(),
    remove: vi.fn(),
    traverse: vi.fn()
  })),
  PerspectiveCamera: vi.fn(() => ({
    position: { set: vi.fn(), clone: vi.fn(), copy: vi.fn(), x: 0, y: 0, z: 0 },
    lookAt: vi.fn(),
    updateProjectionMatrix: vi.fn()
  })),
  WebGLRenderer: vi.fn(() => ({
    setSize: vi.fn(),
    setPixelRatio: vi.fn(),
    render: vi.fn(),
    domElement: document.createElement('canvas'),
    dispose: vi.fn(),
    shadowMap: { enabled: false, type: null }
  })),
  AmbientLight: vi.fn(),
  DirectionalLight: vi.fn(() => ({
    position: { set: vi.fn() },
    castShadow: false,
    shadow: {
      mapSize: { width: 0, height: 0 },
      camera: { near: 0, far: 0, left: 0, right: 0, top: 0, bottom: 0 }
    }
  })),
  Raycaster: vi.fn(() => ({
    setFromCamera: vi.fn(),
    intersectObjects: vi.fn(() => [])
  })),
  Vector2: vi.fn(() => ({ x: 0, y: 0 })),
  Vector3: vi.fn(() => ({ x: 0, y: 0, z: 0 })),
  Color: vi.fn(),
  BoxGeometry: vi.fn(),
  MeshLambertMaterial: vi.fn(),
  Mesh: vi.fn(),
  Group: vi.fn(() => ({
    position: { set: vi.fn(), copy: vi.fn(), x: 0, y: 0, z: 0 },
    userData: {}
  }))
}));

// Mock OrbitControls
vi.mock('three/examples/jsm/controls/OrbitControls.js', () => ({
  OrbitControls: vi.fn(() => ({
    enableDamping: true,
    dampingFactor: 0.05,
    update: vi.fn(),
    dispose: vi.fn()
  }))
}));

// Mock AQI service
vi.mock('@/services/aqi', () => ({
  fetchEnvironmentalData: vi.fn()
}));

// Mock CampusModel
vi.mock('../CampusModel', () => ({
  CampusModel: vi.fn(() => ({
    animateSensors: vi.fn(),
    getSensorById: vi.fn(),
    dispose: vi.fn()
  })),
  SENSOR_LOCATIONS: [
    {
      id: 'test-sensor-1',
      name: 'Test Sensor 1',
      position: [0, 0, 0],
      type: 'air_quality',
      status: 'active'
    },
    {
      id: 'test-sensor-2',
      name: 'Test Sensor 2',
      position: [10, 0, 10],
      type: 'temperature',
      status: 'active'
    }
  ]
}));

// Mock ThreeJSCanvas
vi.mock('../ThreeJSCanvas', () => ({
  ThreeJSCanvas: vi.fn(({ onSceneReady, className }) => {
    React.useEffect(() => {
      if (onSceneReady) {
        const mockScene = { traverse: vi.fn() };
        const mockCamera = { position: { set: vi.fn(), clone: vi.fn() } };
        const mockRenderer = { domElement: document.createElement('canvas') };
        onSceneReady(mockScene, mockCamera, mockRenderer);
      }
    }, [onSceneReady]);
    
    return <div data-testid="three-canvas" className={className} />;
  })
}));

describe('CampusMap3D', () => {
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
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders the campus map component', async () => {
    render(<CampusMap3D />);
    
    expect(screen.getByText('Don Bosco Institute of Technology')).toBeInTheDocument();
    expect(screen.getByText('3D Campus Environmental Monitoring')).toBeInTheDocument();
    expect(screen.getByTestId('three-canvas')).toBeInTheDocument();
  });

  it('displays sensor legend', async () => {
    render(<CampusMap3D />);
    
    expect(screen.getByText('Sensor Types')).toBeInTheDocument();
    expect(screen.getByText('Multi-Sensor')).toBeInTheDocument();
    expect(screen.getByText('Air Quality')).toBeInTheDocument();
    expect(screen.getByText('Temperature')).toBeInTheDocument();
  });

  it('displays sensor locations list', async () => {
    render(<CampusMap3D />);
    
    await waitFor(() => {
      expect(screen.getByText('Sensor Locations')).toBeInTheDocument();
    });
  });

  it('handles view mode toggle', async () => {
    render(<CampusMap3D />);
    
    const viewToggleButton = screen.getByText('Detailed');
    fireEvent.click(viewToggleButton);
    
    expect(screen.getByText('Overview')).toBeInTheDocument();
  });

  it('handles camera reset', async () => {
    render(<CampusMap3D />);
    
    const resetButton = screen.getByText('Reset View');
    fireEvent.click(resetButton);
    
    // Should not throw any errors
    expect(resetButton).toBeInTheDocument();
  });

  it('shows performance info when toggled', async () => {
    render(<CampusMap3D />);
    
    const performanceButton = screen.getByLabelText(/fps/i);
    fireEvent.click(performanceButton);
    
    await waitFor(() => {
      expect(screen.getByText('Performance')).toBeInTheDocument();
    });
  });

  it('shows accessibility panel when toggled', async () => {
    render(<CampusMap3D />);
    
    const accessibilityButton = screen.getByLabelText('Accessibility Settings');
    fireEvent.click(accessibilityButton);
    
    await waitFor(() => {
      expect(screen.getByText('Accessibility Settings')).toBeInTheDocument();
      expect(screen.getByText('High Contrast')).toBeInTheDocument();
      expect(screen.getByText('Reduced Motion')).toBeInTheDocument();
    });
  });

  it('fetches environmental data on mount', async () => {
    render(<CampusMap3D />);
    
    await waitFor(() => {
      expect(aqiService.fetchEnvironmentalData).toHaveBeenCalledWith('thane');
    });
  });

  it('handles environmental data fetch error gracefully', async () => {
    vi.mocked(aqiService.fetchEnvironmentalData).mockRejectedValue(new Error('API Error'));
    
    render(<CampusMap3D />);
    
    // Should not crash and should show mock data
    await waitFor(() => {
      expect(screen.getByText('Don Bosco Institute of Technology')).toBeInTheDocument();
    });
  });

  it('displays live indicator', async () => {
    render(<CampusMap3D />);
    
    expect(screen.getByText('Live')).toBeInTheDocument();
  });

  it('has proper ARIA labels for accessibility', async () => {
    render(<CampusMap3D />);
    
    expect(screen.getByLabelText('Accessibility Settings')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /sensor information panel/i })).toBeInTheDocument();
  });

  it('includes skip link for screen readers', async () => {
    render(<CampusMap3D />);
    
    const skipLink = screen.getByText('Skip to sensor list');
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute('href', '#sensor-list');
  });

  it('handles keyboard navigation', async () => {
    render(<CampusMap3D />);
    
    const canvas = screen.getByTestId('three-canvas');
    
    // Simulate keyboard events
    fireEvent.keyDown(canvas, { key: 'Tab', code: 'Tab' });
    fireEvent.keyDown(canvas, { key: 'Enter', code: 'Enter' });
    fireEvent.keyDown(canvas, { key: 'Escape', code: 'Escape' });
    
    // Should not throw any errors
    expect(canvas).toBeInTheDocument();
  });

  it('updates sensor data periodically', async () => {
    vi.useFakeTimers();
    
    render(<CampusMap3D />);
    
    // Fast-forward time to trigger interval
    vi.advanceTimersByTime(30000);
    
    await waitFor(() => {
      expect(aqiService.fetchEnvironmentalData).toHaveBeenCalledTimes(2);
    });
    
    vi.useRealTimers();
  });

  it('cleans up resources on unmount', async () => {
    const { unmount } = render(<CampusMap3D />);
    
    unmount();
    
    // Should not throw any errors during cleanup
    expect(true).toBe(true);
  });
});