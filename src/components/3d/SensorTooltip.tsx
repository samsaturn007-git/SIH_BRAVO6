import * as THREE from 'three';
import { SensorLocation } from './CampusModel';

export interface SensorReading {
  value: number;
  unit: string;
  timestamp: string;
}

export interface SensorStats {
  min: number;
  avg: number;
  max: number;
}

export interface SensorDataExtended extends SensorLocation {
  lastReading?: SensorReading;
  stats?: SensorStats;
}

/**
 * Enhanced Sensor Tooltip - Rich data visualization overlay
 */
export class SensorTooltip {
  private element: HTMLDivElement;
  private isVisible: boolean = false;

  constructor() {
    this.element = document.createElement('div');
    this.element.className = 'sensor-tooltip-3d';
    this.applyStyles();
    document.body.appendChild(this.element);
  }

  private applyStyles() {
    this.element.style.cssText = `
      position: fixed;
      background: linear-gradient(135deg, rgba(17, 24, 39, 0.98) 0%, rgba(31, 41, 55, 0.95) 100%);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(99, 102, 241, 0.4);
      border-radius: 16px;
      padding: 20px;
      color: white;
      pointer-events: none;
      z-index: 10000;
      min-width: 320px;
      max-width: 400px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5), 
                  0 0 0 1px rgba(99, 102, 241, 0.1) inset,
                  0 0 30px rgba(99, 102, 241, 0.15);
      transform: translateY(-50%);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      opacity: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
    `;
  }

  public show(sensor: SensorDataExtended, screenPosition: { x: number; y: number }) {
    const statusColor = this.getStatusColor(sensor.status);
    const typeIcon = this.getSensorTypeIcon(sensor.type);
    
    this.element.innerHTML = `
      <!-- Header -->
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px solid rgba(255, 255, 255, 0.1);">
        <div style="width: 12px; height: 12px; border-radius: 50%; background: ${statusColor}; box-shadow: 0 0 12px ${statusColor}; animation: pulse-glow 2s infinite;"></div>
        <div style="flex: 1;">
          <h3 style="font-size: 18px; font-weight: 700; margin: 0; color: white; line-height: 1.2;">
            ${sensor.name}
          </h3>
          <p style="font-size: 12px; color: rgba(156, 163, 175, 1); margin: 4px 0 0 0;">
            ${typeIcon} ${this.formatType(sensor.type)}
          </p>
        </div>
      </div>

      <!-- Status Row -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
        <div style="background: rgba(99, 102, 241, 0.1); padding: 12px; border-radius: 8px; border: 1px solid rgba(99, 102, 241, 0.2);">
          <div style="font-size: 11px; color: rgba(156, 163, 175, 1); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">
            Status
          </div>
          <div style="font-size: 14px; font-weight: 600; color: ${statusColor};">
            ${sensor.status.toUpperCase()}
          </div>
        </div>
        <div style="background: rgba(99, 102, 241, 0.1); padding: 12px; border-radius: 8px; border: 1px solid rgba(99, 102, 241, 0.2);">
          <div style="font-size: 11px; color: rgba(156, 163, 175, 1); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">
            Location
          </div>
          <div style="font-size: 14px; font-weight: 600; color: white;">
            ${this.formatPosition(sensor.position)}
          </div>
        </div>
      </div>

      ${sensor.lastReading ? `
        <!-- Latest Reading -->
        <div style="background: linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.1) 100%); 
                    padding: 16px; border-radius: 12px; margin-bottom: 16px; 
                    border: 1px solid rgba(99, 102, 241, 0.3);">
          <div style="font-size: 12px; color: rgba(156, 163, 175, 1); margin-bottom: 8px; font-weight: 500;">
            Latest Reading
          </div>
          <div style="display: flex; align-items: baseline; gap: 8px;">
            <div style="font-size: 36px; font-weight: 700; color: white; line-height: 1;">
              ${sensor.lastReading.value}
            </div>
            <div style="font-size: 18px; font-weight: 500; color: rgba(156, 163, 175, 1);">
              ${sensor.lastReading.unit}
            </div>
          </div>
          <div style="font-size: 11px; color: rgba(107, 114, 128, 1); margin-top: 8px;">
            📅 ${sensor.lastReading.timestamp}
          </div>
        </div>
      ` : `
        <!-- No Data Available -->
        <div style="background: rgba(107, 114, 128, 0.1); padding: 16px; border-radius: 12px; margin-bottom: 16px; text-align: center; border: 1px solid rgba(107, 114, 128, 0.2);">
          <div style="font-size: 14px; color: rgba(156, 163, 175, 1);">
            ⚠️ No data available
          </div>
        </div>
      `}

      ${sensor.stats ? `
        <!-- Statistics -->
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 16px;">
          <div style="text-align: center; padding: 12px; background: rgba(239, 68, 68, 0.1); border-radius: 8px; border: 1px solid rgba(239, 68, 68, 0.2);">
            <div style="font-size: 10px; color: rgba(252, 165, 165, 1); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">
              Min
            </div>
            <div style="font-size: 18px; font-weight: 700; color: rgb(239, 68, 68);">
              ${sensor.stats.min}
            </div>
          </div>
          <div style="text-align: center; padding: 12px; background: rgba(16, 185, 129, 0.1); border-radius: 8px; border: 1px solid rgba(16, 185, 129, 0.2);">
            <div style="font-size: 10px; color: rgba(134, 239, 172, 1); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">
              Avg
            </div>
            <div style="font-size: 18px; font-weight: 700; color: rgb(16, 185, 129);">
              ${sensor.stats.avg}
            </div>
          </div>
          <div style="text-align: center; padding: 12px; background: rgba(59, 130, 246, 0.1); border-radius: 8px; border: 1px solid rgba(59, 130, 246, 0.2);">
            <div style="font-size: 10px; color: rgba(147, 197, 253, 1); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">
              Max
            </div>
            <div style="font-size: 18px; font-weight: 700; color: rgb(59, 130, 246);">
              ${sensor.stats.max}
            </div>
          </div>
        </div>
      ` : ''}

      <!-- Footer -->
      <div style="padding-top: 12px; border-top: 1px solid rgba(255, 255, 255, 0.1); 
                  display: flex; align-items: center; justify-content: space-between;">
        <div style="font-size: 11px; color: rgba(107, 114, 128, 1); display: flex; align-items: center; gap: 6px;">
          <span style="display: inline-block; width: 6px; height: 6px; background: rgba(99, 102, 241, 0.6); border-radius: 50%; animation: pulse-subtle 2s infinite;"></span>
          Click for detailed analytics
        </div>
        <div style="font-size: 18px;">→</div>
      </div>

      <style>
        @keyframes pulse-glow {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }
        @keyframes pulse-subtle {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      </style>
    `;

    // Position tooltip
    const tooltipWidth = 320;
    const margin = 20;
    
    let left = screenPosition.x + margin;
    let top = screenPosition.y;

    // Keep tooltip on screen
    if (left + tooltipWidth > window.innerWidth) {
      left = screenPosition.x - tooltipWidth - margin;
    }

    if (top < margin) {
      top = margin;
    } else if (top > window.innerHeight - 200) {
      top = window.innerHeight - 200;
    }

    this.element.style.left = `${left}px`;
    this.element.style.top = `${top}px`;
    this.element.style.opacity = '1';
    this.element.style.transform = 'translateY(-50%) scale(1)';
    this.isVisible = true;
  }

  public hide() {
    this.element.style.opacity = '0';
    this.element.style.transform = 'translateY(-50%) scale(0.95)';
    this.isVisible = false;
  }

  private getStatusColor(status: string): string {
    switch (status) {
      case 'active':
        return '#10B981';
      case 'inactive':
        return '#6B7280';
      case 'error':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  }

  private getSensorTypeIcon(type: string): string {
    switch (type) {
      case 'air_quality':
        return '💨';
      case 'temperature':
        return '🌡️';
      case 'humidity':
        return '💧';
      case 'noise':
        return '🔊';
      case 'multi_sensor':
        return '📡';
      default:
        return '📊';
    }
  }

  private formatType(type: string): string {
    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  private formatPosition(position: [number, number, number]): string {
    return `${Math.round(position[0])}, ${Math.round(position[2])}`;
  }

  public isCurrentlyVisible(): boolean {
    return this.isVisible;
  }

  public dispose() {
    if (this.element.parentNode) {
      document.body.removeChild(this.element);
    }
  }
}

/**
 * World to screen coordinate converter for 3D tooltips
 */
export class WorldToScreen {
  public static convert(
    position: THREE.Vector3,
    camera: THREE.Camera,
    renderer: THREE.WebGLRenderer
  ): { x: number; y: number } {
    const vector = position.clone();
    vector.project(camera);

    const canvas = renderer.domElement;
    const widthHalf = canvas.clientWidth / 2;
    const heightHalf = canvas.clientHeight / 2;

    return {
      x: vector.x * widthHalf + widthHalf,
      y: -(vector.y * heightHalf) + heightHalf
    };
  }

  public static isInView(
    position: THREE.Vector3,
    camera: THREE.Camera
  ): boolean {
    const vector = position.clone();
    vector.project(camera);

    return (
      vector.x >= -1 &&
      vector.x <= 1 &&
      vector.y >= -1 &&
      vector.y <= 1 &&
      vector.z >= -1 &&
      vector.z <= 1
    );
  }
}
