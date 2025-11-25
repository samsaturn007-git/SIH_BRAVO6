import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PerformanceManager } from './PerformanceManager';
import { TouchControls } from './TouchControls';
import { AccessibilityManager } from './AccessibilityManager';

interface ThreeJSCanvasProps {
  onSceneReady?: (scene: THREE.Scene, camera: THREE.Camera, renderer: THREE.WebGLRenderer) => void;
  className?: string;
}

export function ThreeJSCanvas({ onSceneReady, className = '' }: ThreeJSCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const controlsRef = useRef<OrbitControls>();
  const touchControlsRef = useRef<TouchControls>();
  const performanceManagerRef = useRef<PerformanceManager>();
  const accessibilityManagerRef = useRef<AccessibilityManager>();
  const animationIdRef = useRef<number>();
  const [isWebGLSupported, setIsWebGLSupported] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (!mountRef.current) return;

    // Check device type and WebGL support
    const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    setIsMobile(isMobileDevice);

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setIsWebGLSupported(false);
        setIsLoading(false);
        return;
      }
    } catch (e) {
      setIsWebGLSupported(false);
      setIsLoading(false);
      return;
    }

    const mount = mountRef.current;
    const width = mount.clientWidth;
    const height = mount.clientHeight;

    // Scene setup with modern atmosphere
    const scene = new THREE.Scene();
    
    // Create gradient texture function
    const createGradientTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const context = canvas.getContext('2d')!;
      
      // Create beautiful gradient background
      const gradient = context.createLinearGradient(0, 0, 0, 512);
      gradient.addColorStop(0, '#0f0f23'); // Deep space blue
      gradient.addColorStop(0.3, '#16213e'); // Midnight blue
      gradient.addColorStop(0.6, '#1a365d'); // Steel blue
      gradient.addColorStop(1, '#2d3748'); // Charcoal
      
      context.fillStyle = gradient;
      context.fillRect(0, 0, 512, 512);
      
      // Add subtle stars
      context.fillStyle = 'rgba(255, 255, 255, 0.8)';
      for (let i = 0; i < 100; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const size = Math.random() * 2;
        context.beginPath();
        context.arc(x, y, size, 0, Math.PI * 2);
        context.fill();
      }
      
      const texture = new THREE.CanvasTexture(canvas);
      return texture;
    };
    
    // Dynamic gradient background
    const gradientTexture = createGradientTexture();
    scene.background = gradientTexture;
    
    // Atmospheric fog with depth
    scene.fog = new THREE.FogExp2(0x1a1a2e, 0.0008);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(50, 80, 100);
    camera.lookAt(0, 0, 0);

    // Renderer setup with adaptive settings
    const renderer = new THREE.WebGLRenderer({ 
      antialias: !isMobileDevice, 
      alpha: true,
      powerPreference: isMobileDevice ? 'low-power' : 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobileDevice ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    // Performance manager will handle shadow settings
    const performanceManager = new PerformanceManager(renderer, scene, camera);
    performanceManagerRef.current = performanceManager;

    // Accessibility manager for keyboard navigation and screen reader support
    const accessibilityManager = new AccessibilityManager(camera, scene, renderer.domElement);
    accessibilityManagerRef.current = accessibilityManager;

    // Enhanced lighting setup for modern aesthetics
    const ambientLight = new THREE.AmbientLight(0x404080, 0.4);
    scene.add(ambientLight);

    // Main directional light (sun)
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
    sunLight.position.set(100, 120, 80);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 4096;
    sunLight.shadow.mapSize.height = 4096;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 600;
    sunLight.shadow.camera.left = -150;
    sunLight.shadow.camera.right = 150;
    sunLight.shadow.camera.top = 150;
    sunLight.shadow.camera.bottom = -150;
    sunLight.shadow.bias = -0.0001;
    scene.add(sunLight);

    // Accent lighting for atmosphere
    const accentLight1 = new THREE.DirectionalLight(0x4080ff, 0.3);
    accentLight1.position.set(-80, 60, -100);
    scene.add(accentLight1);

    const accentLight2 = new THREE.DirectionalLight(0xff8040, 0.2);
    accentLight2.position.set(80, 40, 100);
    scene.add(accentLight2);

    // Hemisphere light for natural sky lighting
    const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x362d1d, 0.5);
    scene.add(hemisphereLight);

    // Controls setup - use touch controls for mobile, orbit controls for desktop
    let controls: OrbitControls | undefined;
    let touchControls: TouchControls | undefined;

    if (isMobileDevice) {
      touchControls = new TouchControls(camera, renderer.domElement);
      touchControlsRef.current = touchControls;
    } else {
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.screenSpacePanning = false;
      controls.minDistance = 20;
      controls.maxDistance = 200;
      controls.maxPolarAngle = Math.PI / 2.2; // Prevent going below ground
      controls.autoRotate = false;
      controls.autoRotateSpeed = 0.5;
      controlsRef.current = controls;
    }

    // Store references
    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;

    // Add renderer to DOM
    mount.appendChild(renderer.domElement);

    // Animation loop with performance monitoring
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      
      // Update controls
      if (controls) {
        controls.update();
      } else if (touchControls) {
        touchControls.update();
      }
      
      // Update performance manager
      performanceManager.updateFPS();
      performanceManager.updateLOD();
      
      // Update accessibility manager
      if (accessibilityManager) {
        accessibilityManager.updateKeyboardNavigation();
      }
      
      renderer.render(scene, camera);
    };

    // Handle resize
    const handleResize = () => {
      if (!mount || !camera || !renderer) return;
      
      const newWidth = mount.clientWidth;
      const newHeight = mount.clientHeight;
      
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    // Start animation
    animate();

    // Entrance animation for the camera
    const initialPosition = camera.position.clone();
    camera.position.set(initialPosition.x * 2, initialPosition.y * 1.5, initialPosition.z * 2);
    
    const animateEntrance = () => {
      const duration = 2000; // 2 seconds
      const startTime = Date.now();
      
      const entranceAnimation = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Smooth easing
        const easeOut = 1 - Math.pow(1 - progress, 3);
        
        camera.position.lerp(initialPosition, easeOut);
        
        if (progress < 1) {
          requestAnimationFrame(entranceAnimation);
        } else {
          // Notify parent component that scene is ready after entrance animation
          if (onSceneReady) {
            onSceneReady(scene, camera, renderer);
          }
          setIsLoading(false);
        }
      };
      
      entranceAnimation();
    };

    // Start entrance animation after a brief delay
    setTimeout(animateEntrance, 300);

    // Cleanup
    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      
      window.removeEventListener('resize', handleResize);
      
      if (mount && renderer.domElement) {
        mount.removeChild(renderer.domElement);
      }
      
      // Dispose of Three.js resources
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
      
      renderer.dispose();
      
      if (controls) {
        controls.dispose();
      }
      
      if (touchControls) {
        touchControls.dispose();
      }
      
      if (performanceManager) {
        performanceManager.dispose();
      }
      
      if (accessibilityManager) {
        accessibilityManager.dispose();
      }
    };
  }, [onSceneReady]);

  if (!isWebGLSupported) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 rounded-lg ${className}`}>
        <div className="text-center p-8">
          <div className="text-red-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">WebGL Not Supported</h3>
          <p className="text-gray-600 mb-4">
            Your browser doesn't support WebGL, which is required for 3D visualization.
          </p>
          <p className="text-sm text-gray-500">
            Please try using a modern browser like Chrome, Firefox, or Safari.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <div ref={mountRef} className="w-full h-full" />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading 3D Campus...</p>
          </div>
        </div>
      )}
    </div>
  );
}