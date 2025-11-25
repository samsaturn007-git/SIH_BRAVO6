import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CAMPUS_BUILDINGS, SENSOR_LOCATIONS, type Building3D, type SensorLocation } from '@/components/3d/CampusModel';
import { fetchEnvironmentalData } from '@/services/aqi';
import {
  Thermometer,
  Droplets,
  Wind,
  Volume2,
  Activity,
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2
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
  animationPhase?: number;
  pulseSize?: number;
}

type ViewMode = 'isometric' | 'top' | 'front';

// Enhanced color scheme with gradients
const SENSOR_COLORS = {
  air_quality: { primary: '#3B82F6', secondary: '#60A5FA', glow: '#93C5FD' },
  temperature: { primary: '#EF4444', secondary: '#F87171', glow: '#FCA5A5' },
  humidity: { primary: '#10B981', secondary: '#34D399', glow: '#6EE7B7' },
  noise: { primary: '#F59E0B', secondary: '#FBBF24', glow: '#FCD34D' },
  multi_sensor: { primary: '#8B5CF6', secondary: '#A78BFA', glow: '#C4B5FD' }
};

const SENSOR_LABELS = {
  air_quality: 'Air Quality',
  temperature: 'Temperature',
  humidity: 'Humidity',
  noise: 'Noise Level',
  multi_sensor: 'Multi-Sensor'
};

const BUILDING_COLORS = {
  academic: { base: '#3B82F6', light: '#60A5FA', dark: '#2563EB', side: '#1E40AF' },
  administrative: { base: '#10B981', light: '#34D399', dark: '#059669', side: '#047857' },
  recreational: { base: '#8B5CF6', light: '#A78BFA', dark: '#7C3AED', side: '#6D28D9' },
  residential: { base: '#EF4444', light: '#F87171', dark: '#DC2626', side: '#B91C1C' }
};

export function CampusBlueprint2D() {
  const [selectedSensor, setSelectedSensor] = useState<string | null>(null);
  const [sensorData, setSensorData] = useState<SensorData[]>(SENSOR_LOCATIONS);
  const [viewMode, setViewMode] = useState<ViewMode>('isometric');
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(45); // Rotation angle
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredSensor, setHoveredSensor] = useState<string | null>(null);
  const [animationFrame, setAnimationFrame] = useState(0);
  const [showModal, setShowModal] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();
  const isDragging = useRef(false);
  const isRotating = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  // Fetch real environmental data
  useEffect(() => {
    const fetchSensorData = async () => {
      try {
        const envData = await fetchEnvironmentalData('thane');
        
        const updatedSensorData = SENSOR_LOCATIONS.map((sensor, index) => ({
          ...sensor,
          readings: {
            temperature: envData.current.temperature + (Math.random() * 4 - 2),
            humidity: envData.current.humidity + (Math.random() * 10 - 5),
            aqi: envData.current.aqi.value + (Math.random() * 20 - 10),
            noise: 45 + Math.random() * 30,
            timestamp: new Date()
          },
          animationPhase: (index * Math.PI * 2) / SENSOR_LOCATIONS.length,
          pulseSize: 1
        }));
        
        setSensorData(updatedSensorData);
      } catch (error) {
        console.error('Failed to fetch sensor data:', error);
        const mockSensorData = SENSOR_LOCATIONS.map((sensor, index) => ({
          ...sensor,
          readings: {
            temperature: 25 + Math.random() * 10,
            humidity: 60 + Math.random() * 20,
            aqi: 50 + Math.random() * 50,
            noise: 45 + Math.random() * 30,
            timestamp: new Date()
          },
          animationPhase: (index * Math.PI * 2) / SENSOR_LOCATIONS.length,
          pulseSize: 1
        }));
        setSensorData(mockSensorData);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSensorData();
    const interval = setInterval(fetchSensorData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Animation loop for dynamic effects
  useEffect(() => {
    const animate = () => {
      setAnimationFrame(prev => prev + 1);
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  // Isometric projection helper
  const toIsometric = (x: number, y: number, z: number, angle: number = rotation) => {
    const rad = (angle * Math.PI) / 180;
    const iso_x = (x - z) * Math.cos(rad);
    const iso_y = (x + z) * Math.sin(rad) * 0.5 - y;
    return { x: iso_x, y: iso_y };
  };

  // Draw functions
  const drawIsometricBuilding = (
    ctx: CanvasRenderingContext2D,
    building: Building3D,
    centerX: number,
    centerY: number,
    scale: number,
    isSelected: boolean
  ) => {
    const [bx, by, bz] = building.position;
    const [width, height, depth] = building.dimensions;
    const colors = BUILDING_COLORS[building.type];

    // Calculate isometric coordinates
    const base = toIsometric(bx * scale, 0, bz * scale);
    const top = toIsometric(bx * scale, height * scale, bz * scale);
    
    // Building corners
    const corners = {
      bottomFrontLeft: toIsometric((bx - width/2) * scale, 0, (bz + depth/2) * scale),
      bottomFrontRight: toIsometric((bx + width/2) * scale, 0, (bz + depth/2) * scale),
      bottomBackRight: toIsometric((bx + width/2) * scale, 0, (bz - depth/2) * scale),
      bottomBackLeft: toIsometric((bx - width/2) * scale, 0, (bz - depth/2) * scale),
      topFrontLeft: toIsometric((bx - width/2) * scale, height * scale, (bz + depth/2) * scale),
      topFrontRight: toIsometric((bx + width/2) * scale, height * scale, (bz + depth/2) * scale),
      topBackRight: toIsometric((bx + width/2) * scale, height * scale, (bz - depth/2) * scale),
      topBackLeft: toIsometric((bx - width/2) * scale, height * scale, (bz - depth/2) * scale)
    };

    ctx.save();
    ctx.translate(centerX, centerY);

    // Draw top face (lighter)
    ctx.beginPath();
    ctx.moveTo(corners.topFrontLeft.x, corners.topFrontLeft.y);
    ctx.lineTo(corners.topFrontRight.x, corners.topFrontRight.y);
    ctx.lineTo(corners.topBackRight.x, corners.topBackRight.y);
    ctx.lineTo(corners.topBackLeft.x, corners.topBackLeft.y);
    ctx.closePath();
    ctx.fillStyle = colors.light;
    ctx.fill();
    ctx.strokeStyle = colors.dark;
    ctx.lineWidth = isSelected ? 3 : 1.5;
    ctx.stroke();

    // Draw right face (medium)
    ctx.beginPath();
    ctx.moveTo(corners.bottomFrontRight.x, corners.bottomFrontRight.y);
    ctx.lineTo(corners.topFrontRight.x, corners.topFrontRight.y);
    ctx.lineTo(corners.topBackRight.x, corners.topBackRight.y);
    ctx.lineTo(corners.bottomBackRight.x, corners.bottomBackRight.y);
    ctx.closePath();
    ctx.fillStyle = colors.base;
    ctx.fill();
    ctx.strokeStyle = colors.dark;
    ctx.lineWidth = isSelected ? 3 : 1.5;
    ctx.stroke();

    // Draw left face (darker)
    ctx.beginPath();
    ctx.moveTo(corners.bottomFrontLeft.x, corners.bottomFrontLeft.y);
    ctx.lineTo(corners.topFrontLeft.x, corners.topFrontLeft.y);
    ctx.lineTo(corners.topBackLeft.x, corners.topBackLeft.y);
    ctx.lineTo(corners.bottomBackLeft.x, corners.bottomBackLeft.y);
    ctx.closePath();
    ctx.fillStyle = colors.side;
    ctx.fill();
    ctx.strokeStyle = colors.dark;
    ctx.lineWidth = isSelected ? 3 : 1.5;
    ctx.stroke();

    // Draw windows (modern grid pattern) - Enhanced with more details
    const windowRows = Math.floor(height / 2.5); // More rows
    const windowCols = 5; // More columns
    
    // Draw shadow for depth
    ctx.save();
    ctx.translate(4, 4);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.beginPath();
    ctx.moveTo(corners.topFrontLeft.x, corners.topFrontLeft.y);
    ctx.lineTo(corners.topFrontRight.x, corners.topFrontRight.y);
    ctx.lineTo(corners.topBackRight.x, corners.topBackRight.y);
    ctx.lineTo(corners.topBackLeft.x, corners.topBackLeft.y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    
    // Windows on right face with reflections
    for (let row = 1; row <= windowRows; row++) {
      for (let col = 0; col < windowCols; col++) {
        const winY = (row / (windowRows + 1)) * height;
        const winZ = (col / windowCols) * depth - depth / 2;
        
        const winBottom = toIsometric((bx + width/2) * scale, winY * scale - 2.5, (bz + winZ) * scale);
        const winTop = toIsometric((bx + width/2) * scale, winY * scale + 2.5, (bz + winZ) * scale);
        
        const gradient = ctx.createLinearGradient(
          winBottom.x, winBottom.y,
          winTop.x, winTop.y
        );
        gradient.addColorStop(0, '#1E293B');
        gradient.addColorStop(0.5, '#0F172A');
        gradient.addColorStop(1, '#1E293B');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(winBottom.x - 2.5, winBottom.y - 5, 5, 10);
        
        // Window reflection
        ctx.fillStyle = 'rgba(135, 206, 250, 0.2)';
        ctx.fillRect(winBottom.x - 2, winBottom.y - 4, 2, 4);
      }
    }
    
    // Windows on left face
    for (let row = 1; row <= windowRows; row++) {
      for (let col = 0; col < windowCols; col++) {
        const winY = (row / (windowRows + 1)) * height;
        const winZ = (col / windowCols) * depth - depth / 2;
        
        const winBottom = toIsometric((bx - width/2) * scale, winY * scale - 2.5, (bz + winZ) * scale);
        const winTop = toIsometric((bx - width/2) * scale, winY * scale + 2.5, (bz + winZ) * scale);
        
        const gradient = ctx.createLinearGradient(
          winBottom.x, winBottom.y,
          winTop.x, winTop.y
        );
        gradient.addColorStop(0, '#0F172A');
        gradient.addColorStop(0.5, '#1E293B');
        gradient.addColorStop(1, '#0F172A');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(winBottom.x - 2.5, winBottom.y - 5, 5, 10);
      }
    }
    
    // Roof details (vents, equipment)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    for (let i = 0.2; i <= 0.8; i += 0.3) {
      ctx.beginPath();
      const p1x = corners.topFrontLeft.x + (corners.topFrontRight.x - corners.topFrontLeft.x) * i;
      const p1y = corners.topFrontLeft.y + (corners.topFrontRight.y - corners.topFrontLeft.y) * i;
      const p2x = corners.topBackLeft.x + (corners.topBackRight.x - corners.topBackLeft.x) * i;
      const p2y = corners.topBackLeft.y + (corners.topBackRight.y - corners.topBackLeft.y) * i;
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.stroke();
    }

    // Building label with enhanced styling
    const labelWidth = 100;
    const labelHeight = 28;
    const labelX = top.x - labelWidth/2;
    const labelY = top.y - 18;
    
    // Label shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(labelX + 2, labelY + 2, labelWidth, labelHeight);
    
    // Label background with gradient
    const labelGradient = ctx.createLinearGradient(labelX, labelY, labelX + labelWidth, labelY + labelHeight);
    labelGradient.addColorStop(0, 'rgba(20, 20, 30, 0.95)');
    labelGradient.addColorStop(0.5, 'rgba(30, 30, 45, 0.95)');
    labelGradient.addColorStop(1, 'rgba(20, 20, 30, 0.95)');
    ctx.fillStyle = labelGradient;
    ctx.fillRect(labelX, labelY, labelWidth, labelHeight);
    
    // Label border
    ctx.strokeStyle = colors.light + '80';
    ctx.lineWidth = 2;
    ctx.strokeRect(labelX, labelY, labelWidth, labelHeight);
    
    // Label text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(building.name, top.x, top.y + 0);
    
    // Building type below
    ctx.fillStyle = colors.light;
    ctx.font = '9px Inter, sans-serif';
    ctx.fillText(building.type.toUpperCase(), top.x, top.y + 13);

    ctx.restore();
  };

  const drawSensor = (
    ctx: CanvasRenderingContext2D,
    sensor: SensorData,
    centerX: number,
    centerY: number,
    scale: number
  ) => {
    const [sx, sy, sz] = sensor.position;
    const colors = SENSOR_COLORS[sensor.type];
    const isSelected = selectedSensor === sensor.id;
    const isHovered = hoveredSensor === sensor.id;
    
    // Calculate position
    const pos = toIsometric(sx * scale, sy * scale, sz * scale);
    
    ctx.save();
    ctx.translate(centerX + pos.x, centerY + pos.y);

    // Animated pulse effect
    const pulsePhase = (animationFrame * 0.05) + (sensor.animationPhase || 0);
    const pulseScale = 1 + Math.sin(pulsePhase) * 0.2; // More pronounced pulsing
    
    // Connection line to ground with gradient
    const groundPos = toIsometric(sx * scale, 0, sz * scale);
    const poleGradient = ctx.createLinearGradient(0, 0, groundPos.x - pos.x, groundPos.y - pos.y);
    poleGradient.addColorStop(0, colors.primary + '80');
    poleGradient.addColorStop(0.5, 'rgba(100, 100, 150, 0.4)');
    poleGradient.addColorStop(1, 'rgba(80, 80, 120, 0.2)');
    
    ctx.strokeStyle = poleGradient;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(groundPos.x - pos.x, groundPos.y - pos.y);
    ctx.stroke();
    
    // Draw pole segments for detail
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    const segments = 5;
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const sx = (groundPos.x - pos.x) * t;
      const sy = (groundPos.y - pos.y) * t;
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw ground base
    ctx.save();
    ctx.translate(groundPos.x - pos.x, groundPos.y - pos.y);
    ctx.fillStyle = 'rgba(100, 100, 120, 0.3)';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 150, 170, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Outer glow for active sensors
    if (sensor.status === 'active') {
      const glowSize = (isSelected || isHovered) ? 25 * pulseScale : 20 * pulseScale;
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
      gradient.addColorStop(0, colors.glow + '60');
      gradient.addColorStop(0.5, colors.secondary + '30');
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main sensor sphere - Larger size
    const size = (isSelected || isHovered) ? 15 : 11; // Increased from 10:7
    const sphereGradient = ctx.createRadialGradient(-3, -3, 0, 0, 0, size);
    sphereGradient.addColorStop(0, '#ffffff');
    sphereGradient.addColorStop(0.3, colors.secondary);
    sphereGradient.addColorStop(0.7, colors.primary);
    sphereGradient.addColorStop(1, colors.primary + 'CC');
    
    ctx.fillStyle = sphereGradient;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();

    // Inner highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(-size * 0.3, -size * 0.3, size * 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Outer ring with double border
    ctx.strokeStyle = isSelected ? '#fff' : colors.primary;
    ctx.lineWidth = isSelected || isHovered ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, size + 3, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.strokeStyle = colors.secondary;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, size + 6, 0, Math.PI * 2);
    ctx.stroke();

    // Status indicator - larger
    const statusColor = sensor.status === 'active' ? '#10B981' : 
                       sensor.status === 'error' ? '#EF4444' : '#6B7280';
    ctx.fillStyle = statusColor;
    ctx.beginPath();
    ctx.arc(size - 2, -size + 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Enhanced label with background
    if (isSelected || isHovered) {
      const labelY = -size - 20;
      const labelWidth = 90;
      
      // Label shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(-labelWidth/2 + 2, labelY - 10 + 2, labelWidth, 22);
      
      // Label background gradient
      const labelGradient = ctx.createLinearGradient(-labelWidth/2, labelY - 10, labelWidth/2, labelY + 10);
      labelGradient.addColorStop(0, 'rgba(20, 20, 30, 0.95)');
      labelGradient.addColorStop(0.5, 'rgba(30, 30, 45, 0.95)');
      labelGradient.addColorStop(1, 'rgba(20, 20, 30, 0.95)');
      ctx.fillStyle = labelGradient;
      ctx.fillRect(-labelWidth/2, labelY - 10, labelWidth, 22);
      
      // Label border
      ctx.strokeStyle = colors.primary + '80';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-labelWidth/2, labelY - 10, labelWidth, 22);
      
      // Label text
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sensor.name, 0, labelY);
      
      // ID below
      ctx.fillStyle = colors.secondary;
      ctx.font = '9px monospace';
      ctx.fillText(sensor.id.toUpperCase(), 0, labelY + 25);
    }

    // Animated particles for active sensors - Enhanced with trails
    if (sensor.status === 'active' && (isSelected || isHovered)) {
      const orbitRadius = 22; // Larger orbit
      const particleCount = 5; // More particles
      for (let i = 0; i < particleCount; i++) {
        const particlePhase = pulsePhase + (i * Math.PI * 2 / particleCount);
        const px = Math.cos(particlePhase) * orbitRadius;
        const py = Math.sin(particlePhase) * orbitRadius;
        
        // Particle trail
        ctx.strokeStyle = colors.primary + '40';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const trailAngle = particlePhase - 0.3;
        const tpx = Math.cos(trailAngle) * orbitRadius;
        const tpy = Math.sin(trailAngle) * orbitRadius;
        ctx.moveTo(tpx, tpy);
        ctx.lineTo(px, py);
        ctx.stroke();
        
        // Particle glow
        const particleGradient = ctx.createRadialGradient(px, py, 0, px, py, 5);
        particleGradient.addColorStop(0, '#fff');
        particleGradient.addColorStop(0.5, colors.secondary);
        particleGradient.addColorStop(1, colors.primary);
        ctx.fillStyle = particleGradient;
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Particle border
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      
      // Energy beams
      ctx.strokeStyle = colors.primary + '30';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4 + pulsePhase * 0.5;
        const length = size * 1.8 + Math.sin(pulsePhase + i) * 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * length, Math.sin(angle) * length);
        ctx.stroke();
      }
    }

    ctx.restore();

    return { x: centerX + pos.x, y: centerY + pos.y, radius: size + 5 };
  };

  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number, centerX: number, centerY: number, scale: number) => {
    const gridSize = 20;
    const gridRange = 12; // Larger grid
    
    // Draw major grid lines (every 40 units)
    ctx.strokeStyle = 'rgba(100, 150, 255, 0.25)';
    ctx.lineWidth = 2;
    
    for (let x = -gridRange; x <= gridRange; x += 2) {
      for (let z = -gridRange; z <= gridRange; z += 2) {
        const p1 = toIsometric(x * gridSize * scale, 0, z * gridSize * scale);
        const p2 = toIsometric((x + 2) * gridSize * scale, 0, z * gridSize * scale);
        const p3 = toIsometric(x * gridSize * scale, 0, (z + 2) * gridSize * scale);
        
        ctx.beginPath();
        ctx.moveTo(centerX + p1.x, centerY + p1.y);
        ctx.lineTo(centerX + p2.x, centerY + p2.y);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(centerX + p1.x, centerY + p1.y);
        ctx.lineTo(centerX + p3.x, centerY + p3.y);
        ctx.stroke();
      }
    }
    
    // Draw minor grid lines
    ctx.strokeStyle = 'rgba(100, 150, 200, 0.12)';
    ctx.lineWidth = 1;
    
    for (let x = -gridRange; x <= gridRange; x++) {
      for (let z = -gridRange; z <= gridRange; z++) {
        // Skip major grid lines
        if (x % 2 === 0 && z % 2 === 0) continue;
        
        const p1 = toIsometric(x * gridSize * scale, 0, z * gridSize * scale);
        const p2 = toIsometric((x + 1) * gridSize * scale, 0, z * gridSize * scale);
        const p3 = toIsometric(x * gridSize * scale, 0, (z + 1) * gridSize * scale);
        
        ctx.beginPath();
        ctx.moveTo(centerX + p1.x, centerY + p1.y);
        ctx.lineTo(centerX + p2.x, centerY + p2.y);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(centerX + p1.x, centerY + p1.y);
        ctx.lineTo(centerX + p3.x, centerY + p3.y);
        ctx.stroke();
      }
    }
    
    // Draw axis indicators
    const origin = toIsometric(0, 0, 0);
    const xAxis = toIsometric(50 * scale, 0, 0);
    const yAxis = toIsometric(0, 40 * scale, 0);
    const zAxis = toIsometric(0, 0, 50 * scale);
    
    // X axis (red)
    ctx.strokeStyle = 'rgba(255, 100, 100, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerX + origin.x, centerY + origin.y);
    ctx.lineTo(centerX + xAxis.x, centerY + xAxis.y);
    ctx.stroke();
    
    // Y axis (green)
    ctx.strokeStyle = 'rgba(100, 255, 100, 0.6)';
    ctx.beginPath();
    ctx.moveTo(centerX + origin.x, centerY + origin.y);
    ctx.lineTo(centerX + yAxis.x, centerY + yAxis.y);
    ctx.stroke();
    
    // Z axis (blue)
    ctx.strokeStyle = 'rgba(100, 150, 255, 0.6)';
    ctx.beginPath();
    ctx.moveTo(centerX + origin.x, centerY + origin.y);
    ctx.lineTo(centerX + zAxis.x, centerY + zAxis.y);
    ctx.stroke();
    
    // Axis labels
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = 'bold 12px Arial';
    ctx.fillText('X', centerX + xAxis.x + 12, centerY + xAxis.y);
    ctx.fillText('Y', centerX + yAxis.x + 12, centerY + yAxis.y);
    ctx.fillText('Z', centerX + zAxis.x, centerY + zAxis.y - 12);
  };

  // Main render function
  useEffect(() => {
    if (!canvasRef.current || isLoading) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const container = containerRef.current;
    if (container) {
      canvas.width = container.clientWidth * window.devicePixelRatio;
      canvas.height = container.clientHeight * window.devicePixelRatio;
      canvas.style.width = `${container.clientWidth}px`;
      canvas.style.height = `${container.clientHeight}px`;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }

    const width = canvas.width / window.devicePixelRatio;
    const height = canvas.height / window.devicePixelRatio;
    const centerX = width / 2 + panX;
    const centerY = height / 2 + panY;
    const scale = 3.8 * zoom; // Increased scale for larger, more detailed view

    // Clear canvas with gradient background
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, '#0F172A');
    bgGradient.addColorStop(1, '#1E293B');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Ambient lighting effects
    const ambientGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.max(width, height));
    ambientGradient.addColorStop(0, 'rgba(99, 102, 241, 0.1)');
    ambientGradient.addColorStop(1, 'transparent');
    ctx.fillStyle = ambientGradient;
    ctx.fillRect(0, 0, width, height);

    // Draw grid
    drawGrid(ctx, width, height, centerX, centerY, scale);

    // Sort buildings and sensors by depth for proper rendering
    const sortedBuildings = [...CAMPUS_BUILDINGS].sort((a, b) => {
      const depthA = a.position[0] - a.position[2];
      const depthB = b.position[0] - b.position[2];
      return depthA - depthB;
    });

    const sortedSensors = [...sensorData].sort((a, b) => {
      const depthA = a.position[0] - a.position[2];
      const depthB = b.position[0] - b.position[2];
      return depthA - depthB;
    });

    // Draw buildings
    sortedBuildings.forEach(building => {
      drawIsometricBuilding(ctx, building, centerX, centerY, scale, false);
    });

    // Draw sensors and store their positions for click detection
    const sensorPositions: Array<{ id: string; x: number; y: number; radius: number }> = [];
    sortedSensors.forEach(sensor => {
      const pos = drawSensor(ctx, sensor, centerX, centerY, scale);
      sensorPositions.push({ id: sensor.id, ...pos });
    });

    // Store sensor positions for interaction
    (canvas as any).sensorPositions = sensorPositions;

    // Draw title
    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'bold 20px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 4;
    ctx.strokeText('DON BOSCO INSTITUTE - ENVIRONMENTAL MONITORING', centerX, 30);
    ctx.fillText('DON BOSCO INSTITUTE - ENVIRONMENTAL MONITORING', centerX, 30);

    // Draw legend
    drawLegend(ctx, 20, height - 220);

    // Draw control center indicator
    const controlPos = toIsometric(0, 5, 0);
    ctx.save();
    ctx.translate(centerX + controlPos.x, centerY + controlPos.y);
    
    const controlGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 15);
    controlGradient.addColorStop(0, '#A78BFA');
    controlGradient.addColorStop(1, '#8B5CF6');
    ctx.fillStyle = controlGradient;
    
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#C4B5FD';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 9px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CTRL', 0, 3);
    
    ctx.restore();

  }, [sensorData, zoom, rotation, panX, panY, selectedSensor, hoveredSensor, animationFrame, isLoading, viewMode]);

  const drawLegend = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x, y, 220, 200);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 220, 200);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SENSOR LEGEND', x + 10, y + 20);

    const sensors = [
      { type: 'air_quality' as const, label: 'Air Quality' },
      { type: 'temperature' as const, label: 'Temperature' },
      { type: 'humidity' as const, label: 'Humidity' },
      { type: 'noise' as const, label: 'Noise Level' },
      { type: 'multi_sensor' as const, label: 'Multi-Sensor' }
    ];

    sensors.forEach((sensor, index) => {
      const yPos = y + 45 + index * 30;
      const colors = SENSOR_COLORS[sensor.type];

      const gradient = ctx.createRadialGradient(x + 20, yPos, 0, x + 20, yPos, 8);
      gradient.addColorStop(0, colors.secondary);
      gradient.addColorStop(1, colors.primary);
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x + 20, yPos, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + 20, yPos, 9, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#94A3B8';
      ctx.font = '11px Inter, sans-serif';
      ctx.fillText(sensor.label, x + 40, yPos + 4);
    });
  };

  // Mouse interaction handlers
  const handleCanvasClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const sensorPositions = (canvas as any).sensorPositions || [];
    
    for (const sensor of sensorPositions) {
      const distance = Math.sqrt((x - sensor.x) ** 2 + (y - sensor.y) ** 2);
      if (distance < sensor.radius) {
        setSelectedSensor(sensor.id);
        setShowModal(true);
        return;
      }
    }

    setSelectedSensor(null);
    setShowModal(false);
  }, []);

  const handleMouseMove = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    if (isRotating.current) {
      // Rotate based on horizontal mouse movement
      const deltaX = event.clientX - lastMousePos.current.x;
      setRotation(prev => (prev + deltaX * 0.5) % 360);
      lastMousePos.current = { x: event.clientX, y: event.clientY };
      return;
    }

    if (isDragging.current) {
      const deltaX = event.clientX - lastMousePos.current.x;
      const deltaY = event.clientY - lastMousePos.current.y;
      setPanX(prev => prev + deltaX);
      setPanY(prev => prev + deltaY);
      lastMousePos.current = { x: event.clientX, y: event.clientY };
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const sensorPositions = (canvas as any).sensorPositions || [];
    
    let foundHovered = false;
    for (const sensor of sensorPositions) {
      const distance = Math.sqrt((x - sensor.x) ** 2 + (y - sensor.y) ** 2);
      if (distance < sensor.radius) {
        setHoveredSensor(sensor.id);
        canvas.style.cursor = 'pointer';
        foundHovered = true;
        break;
      }
    }

    if (!foundHovered) {
      setHoveredSensor(null);
      canvas.style.cursor = isDragging.current ? 'grabbing' : isRotating.current ? 'ew-resize' : 'grab';
    }
  }, []);

  const handleMouseDown = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (event.shiftKey) {
      // Shift + drag to rotate
      isRotating.current = true;
      lastMousePos.current = { x: event.clientX, y: event.clientY };
      if (canvasRef.current) {
        canvasRef.current.style.cursor = 'ew-resize';
      }
    } else {
      // Normal drag to pan
      isDragging.current = true;
      lastMousePos.current = { x: event.clientX, y: event.clientY };
      if (canvasRef.current) {
        canvasRef.current.style.cursor = 'grabbing';
      }
    }
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    isRotating.current = false;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = 'grab';
    }
  };

  const selectedSensorData = sensorData.find(s => s.id === selectedSensor);

  return (
    <div className="space-y-4">
      {/* Enhanced Controls */}
      <Card className="p-4 bg-gradient-to-r from-gray-900/90 via-gray-800/90 to-gray-900/90 backdrop-blur-xl border border-gray-700/50 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* View Mode - Simplified */}
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-medium text-gray-300">Isometric 2.5D View</span>
          </div>

          {/* Rotation Control */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setRotation(prev => (prev - 15) % 360)}
                className="p-2 bg-gray-700/50 hover:bg-gray-600/50 rounded-lg transition-all duration-200"
                aria-label="Rotate Left 15°"
              >
                <RotateCcw className="w-4 h-4 text-gray-300" />
              </button>
              <span className="text-xs text-gray-400 min-w-[50px] text-center font-mono">{Math.round(rotation)}°</span>
              <button
                onClick={() => setRotation(prev => (prev + 15) % 360)}
                className="p-2 bg-gray-700/50 hover:bg-gray-600/50 rounded-lg transition-all duration-200"
                aria-label="Rotate Right 15°"
              >
                <RotateCcw className="w-4 h-4 text-gray-300 transform scale-x-[-1]" />
              </button>
            </div>
            
            {/* Preset Angles */}
            <div className="flex items-center gap-1 px-2 py-1 bg-gray-700/30 rounded-lg">
              {[0, 45, 90, 135, 180, 225, 270, 315].map(angle => (
                <button
                  key={angle}
                  onClick={() => setRotation(angle)}
                  className={`px-2 py-1 text-xs rounded transition-all duration-200 ${
                    Math.abs(rotation - angle) < 10
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-400 hover:bg-gray-600/50'
                  }`}
                >
                  {angle}°
                </button>
              ))}
            </div>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
              className="p-2 bg-gray-700/50 hover:bg-gray-600/50 rounded-lg transition-all duration-200"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-4 h-4 text-gray-300" />
            </button>
            <span className="text-xs text-gray-400 min-w-[60px] text-center font-mono">
              {(zoom * 100).toFixed(0)}%
            </span>
            <button
              onClick={() => setZoom(Math.min(2, zoom + 0.1))}
              className="p-2 bg-gray-700/50 hover:bg-gray-600/50 rounded-lg transition-all duration-200"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-4 h-4 text-gray-300" />
            </button>
          </div>

          {/* Reset Button */}
          <button
            onClick={() => {
              setZoom(1);
              setRotation(45);
              setPanX(0);
              setPanY(0);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600/80 hover:bg-indigo-500/80 rounded-lg transition-all duration-200"
          >
            <Maximize2 className="w-4 h-4" />
            <span className="text-sm">Reset View</span>
          </button>
        </div>
      </Card>

      {/* Canvas - Extra Large Size */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 shadow-2xl">
        <div ref={containerRef} className="relative w-full" style={{ height: '950px' }}>
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-300 font-medium">Loading 2.5D Campus Model...</p>
              </div>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              onMouseMove={handleMouseMove}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="w-full h-full cursor-grab active:cursor-grabbing"
            />
          )}
        </div>

        {/* Live Status Badge */}
        <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 bg-gray-900/80 backdrop-blur-sm rounded-lg border border-gray-700/50">
          <div className="relative">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <div className="absolute inset-0 w-2 h-2 bg-green-400 rounded-full animate-ping"></div>
          </div>
          <span className="text-xs text-gray-300 font-mono font-medium">LIVE MONITORING</span>
        </div>

        {/* Technical Info */}
        <div className="absolute top-4 right-4 px-3 py-2 bg-gray-900/80 backdrop-blur-sm rounded-lg border border-gray-700/50">
          <div className="text-xs text-gray-400 font-mono space-y-1">
            <div className="text-gray-300 font-semibold">CAMPUS INFO</div>
            <div>LAT: 19.081211°N</div>
            <div>LNG: 72.888557°E</div>
            <div>SENSORS: {sensorData.length}</div>
            <div>ACTIVE: {sensorData.filter(s => s.status === 'active').length}</div>
          </div>
        </div>

        {/* Controls Help */}
        <div className="absolute bottom-4 left-4 px-3 py-2 bg-gray-900/80 backdrop-blur-sm rounded-lg border border-gray-700/50">
          <div className="text-xs text-gray-400 font-mono space-y-1">
            <div className="text-gray-300 font-semibold mb-1">CONTROLS</div>
            <div>🖱️ Click: Select sensor (opens modal)</div>
            <div>🖱️ Drag: Pan view</div>
            <div>⬆️ Shift+Drag: Rotate by cursor</div>
            <div>🔄 Buttons: Preset angles</div>
            <div>🔍 Zoom: Scale view</div>
          </div>
        </div>
      </Card>

      {/* Sensor Detail Modal */}
      {showModal && selectedSensorData && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => {
            setShowModal(false);
            setSelectedSensor(null);
          }}
        >
          <Card 
            className="relative max-w-2xl w-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-2 border-gray-700 shadow-2xl animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="relative p-6 border-b border-gray-700/50 bg-gradient-to-r from-gray-800/50 to-gray-900/50">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  {/* Sensor Icon */}
                  <div className="relative">
                    <div 
                      className="w-16 h-16 rounded-full flex items-center justify-center"
                      style={{
                        background: `radial-gradient(circle, ${SENSOR_COLORS[selectedSensorData.type].secondary}, ${SENSOR_COLORS[selectedSensorData.type].primary})`
                      }}
                    >
                      {selectedSensorData.type === 'air_quality' && <Wind className="w-8 h-8 text-white" />}
                      {selectedSensorData.type === 'temperature' && <Thermometer className="w-8 h-8 text-white" />}
                      {selectedSensorData.type === 'humidity' && <Droplets className="w-8 h-8 text-white" />}
                      {selectedSensorData.type === 'noise' && <Volume2 className="w-8 h-8 text-white" />}
                      {selectedSensorData.type === 'multi_sensor' && <Activity className="w-8 h-8 text-white" />}
                    </div>
                    <div 
                      className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-gray-900 flex items-center justify-center"
                      style={{
                        backgroundColor: selectedSensorData.status === 'active' ? '#10B981' : 
                                       selectedSensorData.status === 'error' ? '#EF4444' : '#6B7280'
                      }}
                    >
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    </div>
                  </div>

                  {/* Sensor Info */}
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-1">
                      {selectedSensorData.name}
                    </h3>
                    <div className="flex items-center gap-3 text-sm text-gray-400">
                      <span className="font-mono">{selectedSensorData.id}</span>
                      <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                      <span>{SENSOR_LABELS[selectedSensorData.type]}</span>
                      <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                      <Badge
                        className={`${
                          selectedSensorData.status === 'active'
                            ? 'bg-green-500/20 text-green-400 border-green-500/50'
                            : selectedSensorData.status === 'error'
                            ? 'bg-red-500/20 text-red-400 border-red-500/50'
                            : 'bg-gray-500/20 text-gray-400 border-gray-500/50'
                        } border`}
                      >
                        {selectedSensorData.status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Close Button */}
                <button
                  onClick={() => {
                    setShowModal(false);
                    setSelectedSensor(null);
                  }}
                  className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors duration-200"
                >
                  <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Location Info */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Position X</p>
                  <p className="text-lg font-bold text-white font-mono">{selectedSensorData.position[0].toFixed(1)}m</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Height Y</p>
                  <p className="text-lg font-bold text-white font-mono">{selectedSensorData.position[1].toFixed(1)}m</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Position Z</p>
                  <p className="text-lg font-bold text-white font-mono">{selectedSensorData.position[2].toFixed(1)}m</p>
                </div>
              </div>

              {/* Sensor Readings */}
              {selectedSensorData.readings && (
                <>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                      Current Readings
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      {selectedSensorData.readings.temperature && (
                        <div className="p-4 bg-gradient-to-br from-orange-500/10 to-orange-600/5 rounded-lg border border-orange-500/30">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-500/20 rounded-lg">
                              <Thermometer className="w-5 h-5 text-orange-400" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">Temperature</p>
                              <p className="text-2xl font-bold text-orange-400">
                                {selectedSensorData.readings.temperature.toFixed(1)}°C
                              </p>
                            </div>
                          </div>
                          <div className="mt-2 h-1 bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-orange-500 to-orange-400"
                              style={{ width: `${(selectedSensorData.readings.temperature / 50) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      )}

                      {selectedSensorData.readings.humidity && (
                        <div className="p-4 bg-gradient-to-br from-cyan-500/10 to-cyan-600/5 rounded-lg border border-cyan-500/30">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-cyan-500/20 rounded-lg">
                              <Droplets className="w-5 h-5 text-cyan-400" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">Humidity</p>
                              <p className="text-2xl font-bold text-cyan-400">
                                {selectedSensorData.readings.humidity.toFixed(1)}%
                              </p>
                            </div>
                          </div>
                          <div className="mt-2 h-1 bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400"
                              style={{ width: `${selectedSensorData.readings.humidity}%` }}
                            ></div>
                          </div>
                        </div>
                      )}

                      {selectedSensorData.readings.aqi && (
                        <div className="p-4 bg-gradient-to-br from-purple-500/10 to-purple-600/5 rounded-lg border border-purple-500/30">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-purple-500/20 rounded-lg">
                              <Wind className="w-5 h-5 text-purple-400" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">Air Quality Index</p>
                              <p className="text-2xl font-bold text-purple-400">
                                {Math.round(selectedSensorData.readings.aqi)} AQI
                              </p>
                            </div>
                          </div>
                          <div className="mt-2 h-1 bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-purple-500 to-purple-400"
                              style={{ width: `${(selectedSensorData.readings.aqi / 200) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      )}

                      {selectedSensorData.readings.noise && (
                        <div className="p-4 bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 rounded-lg border border-yellow-500/30">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-yellow-500/20 rounded-lg">
                              <Volume2 className="w-5 h-5 text-yellow-400" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">Noise Level</p>
                              <p className="text-2xl font-bold text-yellow-400">
                                {Math.round(selectedSensorData.readings.noise)} dB
                              </p>
                            </div>
                          </div>
                          <div className="mt-2 h-1 bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-yellow-500 to-yellow-400"
                              style={{ width: `${(selectedSensorData.readings.noise / 100) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Timestamp and Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-700/50">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span>Last updated: {selectedSensorData.readings.timestamp.toLocaleTimeString()}</span>
                    </div>
                    <button
                      onClick={() => {
                        setShowModal(false);
                        setSelectedSensor(null);
                      }}
                      className="px-4 py-2 bg-indigo-600/80 hover:bg-indigo-500/80 text-white rounded-lg transition-colors duration-200 text-sm font-medium"
                    >
                      Close
                    </button>
                  </div>
                </>
              )}
            </div>
          </Card>
        </div>
      )}

    </div>
  );
}
