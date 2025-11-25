import React, { useState, useCallback, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ThreeJSCanvas } from './ThreeJSCanvas';
import { CampusModel, SENSOR_LOCATIONS, type SensorLocation } from './CampusModel';
import { SensorDetailModal } from './SensorDetailModal';
import { fetchEnvironmentalData } from '@/services/aqi';
import { 
  Home, 
  Maximize2,
  Thermometer,
  Droplets,
  Wind,
  Volume2,
  Activity,
  Accessibility,
  Eye,
  Keyboard,
  Layers,
  Scan
} from 'lucide-react';


interface SensorReading {
  temperature?: number;
  humidity?: number;
  aqi?: number;
  noise?: number;
  timestamp: Date;
}

interface SensorData extends SensorLocation {
  readings?: SensorReading;
}

export function CampusMap3D() {
  const [selectedSensor, setSelectedSensor] = useState<string | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [sensorData, setSensorData] = useState<SensorData[]>(SENSOR_LOCATIONS);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'overview' | 'detailed'>('overview');
  const [currentFPS, setCurrentFPS] = useState(60);
  const [showPerformanceInfo, setShowPerformanceInfo] = useState(false);
  const [showAccessibilityPanel, setShowAccessibilityPanel] = useState(false);
  const [buildingTransparency, setBuildingTransparency] = useState(false);
  const [xRayMode, setXRayMode] = useState(false);
  const [accessibilitySettings, setAccessibilitySettings] = useState({
    highContrast: false,
    reducedMotion: false,
    keyboardNavigation: true,
    screenReaderMode: false
  });
  
  const campusModelRef = useRef<CampusModel>();
  const sceneRef = useRef<THREE.Scene>();
  const cameraRef = useRef<THREE.Camera>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());

  // Fetch real environmental data
  useEffect(() => {
    const fetchSensorData = async () => {
      try {
        const envData = await fetchEnvironmentalData('thane'); // Don Bosco is in Thane area
        
        // Simulate sensor readings based on real environmental data
        const updatedSensorData = SENSOR_LOCATIONS.map(sensor => ({
          ...sensor,
          readings: {
            temperature: envData.current.temperature + (Math.random() * 4 - 2), // ±2°C variation
            humidity: envData.current.humidity + (Math.random() * 10 - 5), // ±5% variation
            aqi: envData.current.aqi.value + (Math.random() * 20 - 10), // ±10 AQI variation
            noise: 45 + Math.random() * 30, // 45-75 dB range
            timestamp: new Date()
          }
        }));
        
        setSensorData(updatedSensorData);
      } catch (error) {
        console.error('Failed to fetch sensor data:', error);
        // Use mock data if API fails
        const mockSensorData = SENSOR_LOCATIONS.map(sensor => ({
          ...sensor,
          readings: {
            temperature: 25 + Math.random() * 10,
            humidity: 60 + Math.random() * 20,
            aqi: 50 + Math.random() * 50,
            noise: 45 + Math.random() * 30,
            timestamp: new Date()
          }
        }));
        setSensorData(mockSensorData);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSensorData();
    const interval = setInterval(fetchSensorData, 30000); // Update every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const handleSceneReady = useCallback((scene: THREE.Scene, camera: THREE.Camera, renderer: THREE.WebGLRenderer) => {
    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
    
    // Create campus model with performance considerations
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const maxParticles = isMobile ? 50 : 100;
    campusModelRef.current = new CampusModel(scene, maxParticles);
    
    // Add click and hover interactions
    let hoveredSensor: THREE.Group | null = null;
    
    const updateMousePosition = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handleClick = (event: MouseEvent) => {
      if (!camera || !scene) return;
      
      updateMousePosition(event);
      raycasterRef.current.setFromCamera(mouseRef.current, camera as THREE.PerspectiveCamera);
      
      // Check for sensor intersections
      const sensorMeshes: THREE.Object3D[] = [];
      scene.traverse((object) => {
        if (object.userData.id && object.userData.type) {
          sensorMeshes.push(object);
        }
      });
      
      const intersects = raycasterRef.current.intersectObjects(sensorMeshes, true);
      
      if (intersects.length > 0) {
        const clickedObject = intersects[0].object;
        let sensorGroup = clickedObject;
        
        // Find the sensor group (parent with userData)
        while (sensorGroup && !sensorGroup.userData.id) {
          sensorGroup = sensorGroup.parent!;
        }
        
        if (sensorGroup && sensorGroup.userData.id) {
          const sensorId = sensorGroup.userData.id;
          setSelectedSensor(sensorId);
          setViewMode('detailed');
          
          // Zoom in on the sensor
          focusOnSensor(sensorId);
          
          // Show detailed modal after a brief delay
          setTimeout(() => {
            setShowDetailModal(true);
          }, 600);
        }
      } else {
        setSelectedSensor(null);
        setViewMode('overview');
        setShowDetailModal(false);
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!camera || !scene) return;
      
      updateMousePosition(event);
      raycasterRef.current.setFromCamera(mouseRef.current, camera as THREE.PerspectiveCamera);
      
      // Check for sensor intersections
      const sensorMeshes: THREE.Object3D[] = [];
      scene.traverse((object) => {
        if (object.userData.id && object.userData.type) {
          sensorMeshes.push(object);
        }
      });
      
      const intersects = raycasterRef.current.intersectObjects(sensorMeshes, true);
      
      // Reset previous hover state
      if (hoveredSensor && hoveredSensor !== (intersects.length > 0 ? intersects[0].object.parent : null)) {
        campusModelRef.current?.resetSensorHover(hoveredSensor.userData.id);
        renderer.domElement.style.cursor = 'default';
        hoveredSensor = null;
      }
      
      // Set new hover state
      if (intersects.length > 0) {
        const hoveredObject = intersects[0].object;
        let sensorGroup = hoveredObject;
        
        // Find the sensor group (parent with userData)
        while (sensorGroup && !sensorGroup.userData.id) {
          sensorGroup = sensorGroup.parent!;
        }
        
        if (sensorGroup && sensorGroup.userData.id && sensorGroup !== hoveredSensor) {
          hoveredSensor = sensorGroup as THREE.Group;
          campusModelRef.current?.setSensorHover(sensorGroup.userData.id, true);
          renderer.domElement.style.cursor = 'pointer';
        }
      }
    };
    
    renderer.domElement.addEventListener('click', handleClick);
    renderer.domElement.addEventListener('mousemove', handleMouseMove);

    // Cleanup function for event listeners
    const cleanup = () => {
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.domElement.removeEventListener('mousemove', handleMouseMove);
    };

    // Store cleanup function for later use
    (renderer.domElement as any).cleanup = cleanup;

    // Listen for accessibility events
    const handleSensorSelected = (event: CustomEvent) => {
      const sensorId = event.detail.sensorId;
      setSelectedSensor(sensorId);
      setViewMode('detailed');
    };

    renderer.domElement.addEventListener('sensorSelected', handleSensorSelected as EventListener);
    
    // Animation loop for sensor animations and performance monitoring
    const animate = () => {
      if (campusModelRef.current) {
        campusModelRef.current.animateSensors();
      }
      
      // Update FPS display periodically
      if (Math.random() < 0.1) { // Update 10% of frames to avoid performance impact
        const performanceManager = (renderer as any).performanceManager;
        if (performanceManager) {
          setCurrentFPS(performanceManager.getCurrentFPS());
        }
      }
      
      requestAnimationFrame(animate);
    };
    animate();
    
    setIsLoading(false);
  }, []);

  const toggleBuildingTransparency = () => {
    if (!campusModelRef.current) return;
    
    const newState = !buildingTransparency;
    setBuildingTransparency(newState);
    campusModelRef.current.toggleBuildingTransparency(newState);
  };

  const toggleXRayMode = () => {
    if (!campusModelRef.current) return;
    
    const newState = !xRayMode;
    setXRayMode(newState);
    campusModelRef.current.setXRayMode(newState);
  };

  const resetCamera = () => {
    if (!cameraRef.current) return;
    
    const camera = cameraRef.current as THREE.PerspectiveCamera;
    
    // Smooth camera animation back to overview
    const startPosition = camera.position.clone();
    const startTarget = new THREE.Vector3(0, 0, 0);
    const endPosition = new THREE.Vector3(50, 80, 100);
    const endTarget = new THREE.Vector3(0, 0, 0);
    
    const duration = 1200; // 1.2 seconds
    const startTime = Date.now();
    
    const animateCamera = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Smooth easing function
      const easeInOut = progress < 0.5 
        ? 2 * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      
      // Interpolate camera position
      camera.position.lerpVectors(startPosition, endPosition, easeInOut);
      camera.lookAt(
        startTarget.x + (endTarget.x - startTarget.x) * easeInOut,
        startTarget.y + (endTarget.y - startTarget.y) * easeInOut,
        startTarget.z + (endTarget.z - startTarget.z) * easeInOut
      );
      
      if (progress < 1) {
        requestAnimationFrame(animateCamera);
      }
    };
    
    animateCamera();
    setViewMode('overview');
    setSelectedSensor(null);
  };

  const focusOnSensor = (sensorId: string) => {
    if (!cameraRef.current || !campusModelRef.current) return;
    
    const sensor = campusModelRef.current.getSensorById(sensorId);
    if (!sensor) return;
    
    const camera = cameraRef.current as THREE.PerspectiveCamera;
    const sensorPosition = sensor.position;
    
    // Calculate camera position - closer zoom for detail view
    const startPosition = camera.position.clone();
    const endPosition = new THREE.Vector3(
      sensorPosition.x + 10,
      sensorPosition.y + 15,
      sensorPosition.z + 10
    );
    const endTarget = new THREE.Vector3(
      sensorPosition.x, 
      sensorPosition.y, 
      sensorPosition.z
    );
    
    const duration = 1200; // 1.2 seconds for smooth zoom
    const startTime = Date.now();
    
    const animateCamera = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Smooth easing function (ease-in-out cubic)
      const easeInOut = progress < 0.5 
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      
      // Interpolate camera position
      camera.position.lerpVectors(startPosition, endPosition, easeInOut);
      camera.lookAt(endTarget);
      
      if (progress < 1) {
        requestAnimationFrame(animateCamera);
      }
    };
    
    animateCamera();
    setSelectedSensor(sensorId);
    setViewMode('detailed');
  };

  const getSensorIcon = (type: string) => {
    switch (type) {
      case 'temperature': return <Thermometer className="w-4 h-4" />;
      case 'humidity': return <Droplets className="w-4 h-4" />;
      case 'air_quality': return <Wind className="w-4 h-4" />;
      case 'noise': return <Volume2 className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getSensorStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'inactive': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'error': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const selectedSensorData = selectedSensor 
    ? sensorData.find(s => s.id === selectedSensor)
    : null;

  const handleCloseModal = () => {
    setShowDetailModal(false);
    setSelectedSensor(null);
    setViewMode('overview');
    resetCamera();
  };

  return (
    <div className="space-y-6">
      {/* Sensor Detail Modal */}
      {showDetailModal && selectedSensorData && (
        <SensorDetailModal 
          sensor={selectedSensorData} 
          onClose={handleCloseModal}
        />
      )}
      
      {/* Skip Link for Screen Readers */}
      <a 
        href="#sensor-list"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-indigo-600 text-white px-4 py-2 rounded-lg z-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        Skip to sensor list
      </a>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Don Bosco Institute of Technology
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            3D Campus Environmental Monitoring
          </p>
        </div>
        
        {/* View Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={resetCamera}
            className="group flex items-center gap-2 px-3 py-2 bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm border border-white/30 dark:border-gray-700/30 rounded-lg hover:bg-white/30 dark:hover:bg-gray-700/30 hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
            title="Reset camera to overview"
          >
            <Home className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
            <span className="hidden sm:inline">Reset View</span>
          </button>
          
          <button
            onClick={toggleBuildingTransparency}
            className={`group flex items-center gap-2 px-3 py-2 backdrop-blur-sm border rounded-lg hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl ${
              buildingTransparency
                ? 'bg-blue-500/30 border-blue-400/50 text-blue-100'
                : 'bg-white/20 dark:bg-gray-800/20 border-white/30 dark:border-gray-700/30'
            }`}
            title="Toggle building transparency to see sensors inside"
          >
            <Layers className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
            <span className="hidden sm:inline text-xs">
              {buildingTransparency ? 'Solid' : 'See-Through'}
            </span>
          </button>
          
          <button
            onClick={toggleXRayMode}
            className={`group flex items-center gap-2 px-3 py-2 backdrop-blur-sm border rounded-lg hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl ${
              xRayMode
                ? 'bg-purple-500/30 border-purple-400/50 text-purple-100'
                : 'bg-white/20 dark:bg-gray-800/20 border-white/30 dark:border-gray-700/30'
            }`}
            title="X-Ray mode: sensors glow through walls"
          >
            <Scan className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
            <span className="hidden sm:inline text-xs">
              {xRayMode ? 'X-Ray ON' : 'X-Ray'}
            </span>
          </button>
          
          <button
            onClick={() => setViewMode(viewMode === 'overview' ? 'detailed' : 'overview')}
            className="group flex items-center gap-2 px-3 py-2 bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm border border-white/30 dark:border-gray-700/30 rounded-lg hover:bg-white/30 dark:hover:bg-gray-700/30 hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <Maximize2 className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
            <span className="hidden sm:inline">
              {viewMode === 'overview' ? 'Detailed' : 'Overview'}
            </span>
          </button>
          
          <button
            onClick={() => setShowPerformanceInfo(!showPerformanceInfo)}
            className="group flex items-center gap-2 px-3 py-2 bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm border border-white/30 dark:border-gray-700/30 rounded-lg hover:bg-white/30 dark:hover:bg-gray-700/30 hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <Activity className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
            <span className="hidden sm:inline text-xs">
              {currentFPS}fps
            </span>
          </button>

          <button
            onClick={() => setShowAccessibilityPanel(!showAccessibilityPanel)}
            className="group flex items-center gap-2 px-3 py-2 bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm border border-white/30 dark:border-gray-700/30 rounded-lg hover:bg-white/30 dark:hover:bg-gray-700/30 hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
            aria-label="Accessibility Settings"
          >
            <Accessibility className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
            <span className="hidden sm:inline text-xs">A11y</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* 3D Campus View */}
        <div className="xl:col-span-3 lg:col-span-2">
          <Card className="relative overflow-hidden transition-all duration-500 hover:shadow-2xl bg-gradient-to-br from-white/15 via-white/10 to-white/5 dark:from-gray-800/15 dark:via-gray-800/10 dark:to-gray-800/5 backdrop-blur-xl backdrop-filter border border-white/30 dark:border-gray-700/30 shadow-2xl">
            {/* Enhanced Liquid Glass Background */}
            <div className="absolute inset-0 opacity-30">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/40 via-purple-600/30 to-cyan-500/40" />
              <div className="absolute top-0 right-0 w-60 h-60 bg-gradient-radial from-blue-400/30 to-transparent rounded-full blur-3xl animate-pulse" />
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-radial from-purple-400/20 to-transparent rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }} />
              <div className="absolute top-1/2 left-1/2 w-32 h-32 bg-gradient-radial from-cyan-400/25 to-transparent rounded-full blur-xl animate-pulse" style={{ animationDelay: '2s' }} />
            </div>
            
            <div className="relative z-10 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Campus 3D View
                </h3>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <div className="absolute inset-0 w-2 h-2 bg-green-400 rounded-full animate-ping opacity-75"></div>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400 animate-pulse">Live</span>
                </div>
              </div>
              
              <ThreeJSCanvas
                onSceneReady={handleSceneReady}
                className="h-[350px] sm:h-[450px] md:h-[500px] lg:h-[550px] xl:h-[650px] rounded-xl overflow-hidden shadow-2xl border border-white/10"
              />
              
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-lg">
                  <div className="text-center">
                    <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading 3D Campus Model...</p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Sensor Information Panel */}
        <aside 
          className="space-y-4 animate-in slide-in-from-right duration-700"
          aria-label="Sensor Information Panel"
        >
          {/* Sensor Legend */}
          <Card 
            className="p-4 bg-white/10 dark:bg-gray-800/10 backdrop-blur-xl backdrop-filter border border-white/20 dark:border-gray-700/20 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02]"
            role="region"
            aria-labelledby="sensor-legend-title"
          >
            <h4 id="sensor-legend-title" className="font-semibold text-gray-900 dark:text-white mb-3">Sensor Types</h4>
            <div className="space-y-2">
              {[
                { type: 'multi_sensor', label: 'Multi-Sensor', color: 'bg-blue-500' },
                { type: 'air_quality', label: 'Air Quality', color: 'bg-purple-500' },
                { type: 'temperature', label: 'Temperature', color: 'bg-orange-500' },
                { type: 'humidity', label: 'Humidity', color: 'bg-cyan-500' },
                { type: 'noise', label: 'Noise Level', color: 'bg-yellow-500' }
              ].map(({ type, label, color }) => (
                <div key={type} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${color}`}></div>
                  <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Sensor List */}
          <Card 
            className="p-4 bg-white/10 dark:bg-gray-800/10 backdrop-blur-xl backdrop-filter border border-white/20 dark:border-gray-700/20 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02]"
            role="region"
            aria-labelledby="sensor-list-title"
          >
            <h4 id="sensor-list-title" className="font-semibold text-gray-900 dark:text-white mb-3">Sensor Locations</h4>
            <div 
              id="sensor-list"
              className="space-y-2 max-h-48 sm:max-h-64 overflow-y-auto"
              role="list"
              aria-label="Available sensors on campus"
            >
              {sensorData.map(sensor => (
                <div key={sensor.id} role="listitem">
                <button
                  key={sensor.id}
                  onClick={() => {
                    focusOnSensor(sensor.id);
                    // Show modal after zoom animation
                    setTimeout(() => {
                      setShowDetailModal(true);
                    }, 800);
                  }}
                  className={`group w-full text-left p-2 rounded-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                    selectedSensor === sensor.id
                      ? 'bg-indigo-100 dark:bg-indigo-900/30 border border-indigo-300 dark:border-indigo-700 shadow-lg scale-[1.02]'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700/30'
                  }`}
                  aria-label={`Select ${sensor.name} sensor, status: ${sensor.status}`}
                  aria-pressed={selectedSensor === sensor.id}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="group-hover:scale-110 transition-transform duration-300">
                        {getSensorIcon(sensor.type)}
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-300">
                        {sensor.name}
                      </span>
                    </div>
                    <Badge className={`text-xs transition-all duration-300 group-hover:scale-105 ${getSensorStatusColor(sensor.status)}`}>
                      {sensor.status}
                    </Badge>
                  </div>
                </button>
                </div>
              ))}
            </div>
          </Card>

          {/* Accessibility Panel */}
          {showAccessibilityPanel && (
            <Card className="p-4 bg-white/10 dark:bg-gray-800/10 backdrop-blur-xl backdrop-filter border border-white/20 dark:border-gray-700/20 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] animate-in slide-in-from-bottom duration-500">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Accessibility className="w-4 h-4" />
                Accessibility Settings
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">High Contrast</span>
                  </div>
                  <button
                    onClick={() => {
                      const newValue = !accessibilitySettings.highContrast;
                      setAccessibilitySettings(prev => ({ ...prev, highContrast: newValue }));
                      // Apply to accessibility manager if available
                    }}
                    className={`w-10 h-6 rounded-full transition-colors duration-200 ${
                      accessibilitySettings.highContrast ? 'bg-indigo-600' : 'bg-gray-300'
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-200 ${
                      accessibilitySettings.highContrast ? 'translate-x-5' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Reduced Motion</span>
                  </div>
                  <button
                    onClick={() => {
                      const newValue = !accessibilitySettings.reducedMotion;
                      setAccessibilitySettings(prev => ({ ...prev, reducedMotion: newValue }));
                    }}
                    className={`w-10 h-6 rounded-full transition-colors duration-200 ${
                      accessibilitySettings.reducedMotion ? 'bg-indigo-600' : 'bg-gray-300'
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-200 ${
                      accessibilitySettings.reducedMotion ? 'translate-x-5' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Keyboard className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Keyboard Navigation</span>
                  </div>
                  <button
                    onClick={() => {
                      const newValue = !accessibilitySettings.keyboardNavigation;
                      setAccessibilitySettings(prev => ({ ...prev, keyboardNavigation: newValue }));
                    }}
                    className={`w-10 h-6 rounded-full transition-colors duration-200 ${
                      accessibilitySettings.keyboardNavigation ? 'bg-indigo-600' : 'bg-gray-300'
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-200 ${
                      accessibilitySettings.keyboardNavigation ? 'translate-x-5' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                  <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                    <p><strong>Keyboard Shortcuts:</strong></p>
                    <p>• Tab: Navigate sensors</p>
                    <p>• Enter/Space: Select sensor</p>
                    <p>• Arrow keys: Move camera</p>
                    <p>• +/-: Zoom in/out</p>
                    <p>• Ctrl+H: Help</p>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Performance Info */}
          {showPerformanceInfo && (
            <Card className="p-4 bg-white/10 dark:bg-gray-800/10 backdrop-blur-xl backdrop-filter border border-white/20 dark:border-gray-700/20 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] animate-in slide-in-from-bottom duration-500">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Performance</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 dark:text-gray-300">FPS</span>
                  <span className={`font-medium ${currentFPS >= 50 ? 'text-green-600' : currentFPS >= 30 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {currentFPS}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 dark:text-gray-300">Device</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 dark:text-gray-300">Quality</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {currentFPS >= 50 ? 'High' : currentFPS >= 30 ? 'Medium' : 'Low'}
                  </span>
                </div>
              </div>
            </Card>
          )}

          {/* Selected Sensor Details */}
          {selectedSensorData && (
            <Card className="p-4 bg-white/10 dark:bg-gray-800/10 backdrop-blur-xl backdrop-filter border border-white/20 dark:border-gray-700/20 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] animate-in slide-in-from-bottom duration-500">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                {selectedSensorData.name}
              </h4>
              
              {selectedSensorData.readings && (
                <div className="space-y-3">
                  {selectedSensorData.readings.temperature && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Thermometer className="w-4 h-4 text-orange-500" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Temperature</span>
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedSensorData.readings.temperature.toFixed(1)}°C
                      </span>
                    </div>
                  )}
                  
                  {selectedSensorData.readings.humidity && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Droplets className="w-4 h-4 text-cyan-500" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Humidity</span>
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedSensorData.readings.humidity.toFixed(1)}%
                      </span>
                    </div>
                  )}
                  
                  {selectedSensorData.readings.aqi && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Wind className="w-4 h-4 text-purple-500" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Air Quality</span>
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {Math.round(selectedSensorData.readings.aqi)} AQI
                      </span>
                    </div>
                  )}
                  
                  {selectedSensorData.readings.noise && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Volume2 className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Noise Level</span>
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {Math.round(selectedSensorData.readings.noise)} dB
                      </span>
                    </div>
                  )}
                  
                  <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Last updated: {selectedSensorData.readings.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              )}
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}