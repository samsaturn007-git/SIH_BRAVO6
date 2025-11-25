import * as THREE from 'three';

export interface PerformanceSettings {
  targetFPS: number;
  maxParticles: number;
  shadowQuality: 'high' | 'medium' | 'low' | 'off';
  lodEnabled: boolean;
  antialiasing: boolean;
}

export class PerformanceManager {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.Camera;
  private settings: PerformanceSettings;
  private frameCount = 0;
  private lastTime = 0;
  private currentFPS = 60;
  private fpsHistory: number[] = [];
  private lodObjects: Map<THREE.Object3D, THREE.LOD> = new Map();

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    
    // Detect device capabilities and set initial settings
    this.settings = this.detectOptimalSettings();
    this.applySettings();
  }

  private detectOptimalSettings(): PerformanceSettings {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isLowEnd = this.isLowEndDevice();

    if (isMobile || isLowEnd) {
      return {
        targetFPS: 30,
        maxParticles: 50,
        shadowQuality: 'low',
        lodEnabled: true,
        antialiasing: false
      };
    } else {
      return {
        targetFPS: 60,
        maxParticles: 100,
        shadowQuality: 'high',
        lodEnabled: true,
        antialiasing: true
      };
    }
  }

  private isLowEndDevice(): boolean {
    // Simple heuristic to detect low-end devices
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    if (!gl) return true;

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
      // Check for integrated graphics or older GPUs
      if (renderer.includes('Intel') || renderer.includes('Mali') || renderer.includes('Adreno')) {
        return true;
      }
    }

    // Check memory (rough estimate)
    const memory = (navigator as any).deviceMemory;
    if (memory && memory < 4) return true;

    return false;
  }

  private applySettings() {
    // Apply shadow settings
    switch (this.settings.shadowQuality) {
      case 'high':
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        break;
      case 'medium':
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFShadowMap;
        break;
      case 'low':
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.BasicShadowMap;
        break;
      case 'off':
        this.renderer.shadowMap.enabled = false;
        break;
    }

    // Apply pixel ratio based on performance
    const pixelRatio = this.settings.antialiasing 
      ? Math.min(window.devicePixelRatio, 2)
      : Math.min(window.devicePixelRatio, 1.5);
    
    this.renderer.setPixelRatio(pixelRatio);
  }

  public createLOD(object: THREE.Object3D, distances: number[] = [0, 50, 100]): THREE.LOD {
    const lod = new THREE.LOD();
    
    // High detail (close)
    lod.addLevel(object, distances[0]);
    
    // Medium detail
    const mediumDetail = object.clone();
    this.reduceMeshDetail(mediumDetail, 0.5);
    lod.addLevel(mediumDetail, distances[1]);
    
    // Low detail (far)
    const lowDetail = object.clone();
    this.reduceMeshDetail(lowDetail, 0.25);
    lod.addLevel(lowDetail, distances[2]);
    
    this.lodObjects.set(object, lod);
    return lod;
  }

  private reduceMeshDetail(object: THREE.Object3D, factor: number) {
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        // Simplify geometry (basic approach)
        if (child.geometry instanceof THREE.BoxGeometry) {
          const geo = child.geometry;
          const newGeo = new THREE.BoxGeometry(
            geo.parameters.width,
            geo.parameters.height,
            geo.parameters.depth,
            Math.max(1, Math.floor(geo.parameters.widthSegments * factor)),
            Math.max(1, Math.floor(geo.parameters.heightSegments * factor)),
            Math.max(1, Math.floor(geo.parameters.depthSegments * factor))
          );
          child.geometry = newGeo;
        }
        
        // Reduce material quality
        if (child.material instanceof THREE.MeshLambertMaterial) {
          const material = child.material.clone();
          material.transparent = true;
          material.opacity *= 0.8;
          child.material = material;
        }
      }
    });
  }

  public updateFPS() {
    this.frameCount++;
    const now = performance.now();
    
    if (now - this.lastTime >= 1000) {
      this.currentFPS = this.frameCount;
      this.frameCount = 0;
      this.lastTime = now;
      
      // Keep FPS history for adaptive quality
      this.fpsHistory.push(this.currentFPS);
      if (this.fpsHistory.length > 10) {
        this.fpsHistory.shift();
      }
      
      // Adaptive quality adjustment
      this.adaptQuality();
    }
  }

  private adaptQuality() {
    const avgFPS = this.fpsHistory.reduce((a, b) => a + b, 0) / this.fpsHistory.length;
    
    if (avgFPS < this.settings.targetFPS * 0.8) {
      // Performance is poor, reduce quality
      this.reduceQuality();
    } else if (avgFPS > this.settings.targetFPS * 1.1) {
      // Performance is good, can increase quality
      this.increaseQuality();
    }
  }

  private reduceQuality() {
    if (this.settings.shadowQuality === 'high') {
      this.settings.shadowQuality = 'medium';
      this.applySettings();
    } else if (this.settings.shadowQuality === 'medium') {
      this.settings.shadowQuality = 'low';
      this.applySettings();
    } else if (this.settings.shadowQuality === 'low') {
      this.settings.shadowQuality = 'off';
      this.applySettings();
    }

    if (this.settings.maxParticles > 25) {
      this.settings.maxParticles = Math.max(25, this.settings.maxParticles - 25);
    }
  }

  private increaseQuality() {
    if (this.settings.shadowQuality === 'off') {
      this.settings.shadowQuality = 'low';
      this.applySettings();
    } else if (this.settings.shadowQuality === 'low') {
      this.settings.shadowQuality = 'medium';
      this.applySettings();
    }

    if (this.settings.maxParticles < 100) {
      this.settings.maxParticles = Math.min(100, this.settings.maxParticles + 10);
    }
  }

  public getCurrentFPS(): number {
    return this.currentFPS;
  }

  public getSettings(): PerformanceSettings {
    return { ...this.settings };
  }

  public updateLOD() {
    if (!this.settings.lodEnabled) return;

    this.lodObjects.forEach((lod) => {
      lod.update(this.camera);
    });
  }

  public dispose() {
    this.lodObjects.clear();
  }
}