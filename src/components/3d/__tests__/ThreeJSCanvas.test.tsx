import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ThreeJSCanvas } from '../ThreeJSCanvas';

// Mock Three.js
const mockRenderer = {
  setSize: vi.fn(),
  setPixelRatio: vi.fn(),
  render: vi.fn(),
  dispose: vi.fn(),
  domElement: document.createElement('canvas'),
  shadowMap: { enabled: false, type: null },
  outputColorSpace: null,
  toneMapping: null,
  toneMappingExposure: 1
};

const mockCamera = {
  position: { set: vi.fn(), clone: vi.fn() },
  lookAt: vi.fn(),
  updateProjectionMatrix: vi.fn(),
  aspect: 1
};

const mockScene = {
  background: null,
  fog: null,
  add: vi.fn(),
  traverse: vi.fn()
};

const mockControls = {
  enableDamping: true,
  dampingFactor: 0.05,
  update: vi.fn(),
  dispose: vi.fn()
};

vi.mock('three', () => ({
  Scene: vi.fn(() => mockScene),
  PerspectiveCamera: vi.fn(() => mockCamera),
  WebGLRenderer: vi.fn(() => mockRenderer),
  AmbientLight: vi.fn(),
  DirectionalLight: vi.fn(() => ({
    position: { set: vi.fn() },
    castShadow: false,
    shadow: {
      mapSize: { width: 0, height: 0 },
      camera: { near: 0, far: 0, left: 0, right: 0, top: 0, bottom: 0 }
    }
  })),
  Color: vi.fn(),
  Fog: vi.fn(),
  SRGBColorSpace: 'srgb',
  ACESFilmicToneMapping: 'aces',
  PCFSoftShadowMap: 'pcf-soft'
}));

vi.mock('three/examples/jsm/controls/OrbitControls.js', () => ({
  OrbitControls: vi.fn(() => mockControls)
}));

// Mock PerformanceManager
vi.mock('../PerformanceManager', () => ({
  PerformanceManager: vi.fn(() => ({
    updateFPS: vi.fn(),
    updateLOD: vi.fn(),
    dispose: vi.fn(),
    getCurrentFPS: vi.fn(() => 60)
  }))
}));

// Mock TouchControls
vi.mock('../TouchControls', () => ({
  TouchControls: vi.fn(() => ({
    update: vi.fn(),
    dispose: vi.fn()
  }))
}));

// Mock AccessibilityManager
vi.mock('../AccessibilityManager', () => ({
  AccessibilityManager: vi.fn(() => ({
    updateKeyboardNavigation: vi.fn(),
    dispose: vi.fn()
  }))
}));

describe('ThreeJSCanvas', () => {
  let mockOnSceneReady: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockOnSceneReady = vi.fn();
    
    // Mock WebGL support
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: vi.fn(() => ({})),
      writable: true
    });

    // Mock requestAnimationFrame
    global.requestAnimationFrame = vi.fn((cb) => {
      setTimeout(cb, 16);
      return 1;
    });

    global.cancelAnimationFrame = vi.fn();

    // Mock window.devicePixelRatio
    Object.defineProperty(window, 'devicePixelRatio', {
      value: 2,
      writable: true
    });

    // Mock navigator.userAgent
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      writable: true
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders canvas container', () => {
    render(<ThreeJSCanvas onSceneReady={mockOnSceneReady} />);
    
    const container = screen.getByRole('application', { hidden: true });
    expect(container).toBeInTheDocument();
  });

  it('calls onSceneReady when scene is initialized', async () => {
    render(<ThreeJSCanvas onSceneReady={mockOnSceneReady} />);
    
    await waitFor(() => {
      expect(mockOnSceneReady).toHaveBeenCalledWith(
        expect.any(Object), // scene
        expect.any(Object), // camera
        expect.any(Object)  // renderer
      );
    });
  });

  it('applies custom className', () => {
    const customClass = 'custom-canvas-class';
    render(<ThreeJSCanvas className={customClass} />);
    
    const container = document.querySelector(`.${customClass}`);
    expect(container).toBeInTheDocument();
  });

  it('shows WebGL not supported message when WebGL is unavailable', () => {
    // Mock WebGL not supported
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: vi.fn(() => null),
      writable: true
    });

    render(<ThreeJSCanvas />);
    
    expect(screen.getByText('WebGL Not Supported')).toBeInTheDocument();
    expect(screen.getByText(/Your browser doesn't support WebGL/)).toBeInTheDocument();
  });

  it('shows loading state initially', () => {
    render(<ThreeJSCanvas />);
    
    expect(screen.getByText('Loading 3D Campus...')).toBeInTheDocument();
  });

  it('hides loading state after initialization', async () => {
    render(<ThreeJSCanvas onSceneReady={mockOnSceneReady} />);
    
    await waitFor(() => {
      expect(screen.queryByText('Loading 3D Campus...')).not.toBeInTheDocument();
    });
  });

  it('detects mobile devices correctly', () => {
    // Mock mobile user agent
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)',
      writable: true
    });

    render(<ThreeJSCanvas onSceneReady={mockOnSceneReady} />);
    
    // Should use TouchControls instead of OrbitControls for mobile
    expect(mockOnSceneReady).toHaveBeenCalled();
  });

  it('handles window resize', async () => {
    render(<ThreeJSCanvas onSceneReady={mockOnSceneReady} />);
    
    // Trigger resize event
    global.dispatchEvent(new Event('resize'));
    
    await waitFor(() => {
      expect(mockCamera.updateProjectionMatrix).toHaveBeenCalled();
      expect(mockRenderer.setSize).toHaveBeenCalled();
    });
  });

  it('cleans up resources on unmount', () => {
    const { unmount } = render(<ThreeJSCanvas onSceneReady={mockOnSceneReady} />);
    
    unmount();
    
    expect(mockRenderer.dispose).toHaveBeenCalled();
    expect(mockControls.dispose).toHaveBeenCalled();
  });

  it('handles animation loop', async () => {
    render(<ThreeJSCanvas onSceneReady={mockOnSceneReady} />);
    
    await waitFor(() => {
      expect(global.requestAnimationFrame).toHaveBeenCalled();
    });
  });

  it('sets up proper lighting', async () => {
    render(<ThreeJSCanvas onSceneReady={mockOnSceneReady} />);
    
    await waitFor(() => {
      expect(mockScene.add).toHaveBeenCalledTimes(2); // Ambient + Directional light
    });
  });

  it('configures renderer settings correctly', async () => {
    render(<ThreeJSCanvas onSceneReady={mockOnSceneReady} />);
    
    await waitFor(() => {
      expect(mockRenderer.setPixelRatio).toHaveBeenCalled();
      expect(mockRenderer.setSize).toHaveBeenCalled();
    });
  });

  it('handles WebGL context loss gracefully', () => {
    // Mock WebGL context loss
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: vi.fn(() => {
        throw new Error('WebGL context lost');
      }),
      writable: true
    });

    render(<ThreeJSCanvas />);
    
    expect(screen.getByText('WebGL Not Supported')).toBeInTheDocument();
  });

  it('applies performance optimizations for mobile', () => {
    // Mock mobile device
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (Android 10; Mobile; rv:81.0)',
      writable: true
    });

    render(<ThreeJSCanvas onSceneReady={mockOnSceneReady} />);
    
    // Should apply mobile-specific optimizations
    expect(mockOnSceneReady).toHaveBeenCalled();
  });
});