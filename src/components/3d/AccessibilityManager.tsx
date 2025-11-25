import * as THREE from 'three';

export interface AccessibilitySettings {
  keyboardNavigation: boolean;
  screenReaderSupport: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  focusIndicators: boolean;
}

export class AccessibilityManager {
  private camera: THREE.Camera;
  private scene: THREE.Scene;
  private domElement: HTMLElement;
  private settings: AccessibilitySettings;
  private focusedObject: THREE.Object3D | null = null;
  private focusIndicator: THREE.Mesh | null = null;
  private ariaLiveRegion: HTMLElement | null = null;

  // Keyboard navigation state
  private keys: { [key: string]: boolean } = {};
  private keyboardSpeed = 0.5;

  constructor(camera: THREE.Camera, scene: THREE.Scene, domElement: HTMLElement) {
    this.camera = camera;
    this.scene = scene;
    this.domElement = domElement;
    
    // Detect user preferences
    this.settings = this.detectAccessibilityPreferences();
    
    this.setupAccessibilityFeatures();
  }

  private detectAccessibilityPreferences(): AccessibilitySettings {
    return {
      keyboardNavigation: true,
      screenReaderSupport: true,
      highContrast: window.matchMedia('(prefers-contrast: high)').matches,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      focusIndicators: true
    };
  }

  private setupAccessibilityFeatures() {
    this.setupKeyboardNavigation();
    this.setupScreenReaderSupport();
    this.setupFocusIndicator();
    this.setupAriaLiveRegion();
  }

  private setupKeyboardNavigation() {
    if (!this.settings.keyboardNavigation) return;

    // Make the canvas focusable
    this.domElement.setAttribute('tabindex', '0');
    this.domElement.setAttribute('role', 'application');
    this.domElement.setAttribute('aria-label', '3D Campus Map - Use arrow keys to navigate, Enter to select sensors');

    const handleKeyDown = (event: KeyboardEvent) => {
      this.keys[event.code] = true;
      
      switch (event.code) {
        case 'Enter':
        case 'Space':
          event.preventDefault();
          this.selectFocusedObject();
          break;
        case 'Tab':
          event.preventDefault();
          this.focusNextSensor(event.shiftKey ? -1 : 1);
          break;
        case 'Escape':
          event.preventDefault();
          this.clearFocus();
          break;
        case 'KeyH':
          if (event.ctrlKey) {
            event.preventDefault();
            this.announceHelp();
          }
          break;
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      this.keys[event.code] = false;
    };

    this.domElement.addEventListener('keydown', handleKeyDown);
    this.domElement.addEventListener('keyup', handleKeyUp);

    // Store cleanup functions
    (this.domElement as any).keyboardCleanup = () => {
      this.domElement.removeEventListener('keydown', handleKeyDown);
      this.domElement.removeEventListener('keyup', handleKeyUp);
    };
  }

  private setupScreenReaderSupport() {
    if (!this.settings.screenReaderSupport) return;

    // Add screen reader instructions
    const instructions = document.createElement('div');
    instructions.className = 'sr-only';
    instructions.innerHTML = `
      <h2>3D Campus Map Navigation Instructions</h2>
      <p>This is an interactive 3D map of Don Bosco Institute of Technology campus.</p>
      <ul>
        <li>Use Tab to navigate between sensors</li>
        <li>Use Enter or Space to select a sensor</li>
        <li>Use arrow keys to move the camera view</li>
        <li>Use + and - keys to zoom in and out</li>
        <li>Press Ctrl+H for help</li>
        <li>Press Escape to clear selection</li>
      </ul>
    `;
    
    this.domElement.parentElement?.insertBefore(instructions, this.domElement);
  }

  private setupFocusIndicator() {
    if (!this.settings.focusIndicators) return;

    // Create focus indicator ring
    const geometry = new THREE.RingGeometry(3, 3.5, 16);
    const material = new THREE.MeshBasicMaterial({
      color: this.settings.highContrast ? 0xFFFF00 : 0x00AAFF,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide
    });
    
    this.focusIndicator = new THREE.Mesh(geometry, material);
    this.focusIndicator.visible = false;
    this.scene.add(this.focusIndicator);
  }

  private setupAriaLiveRegion() {
    // Create ARIA live region for announcements
    this.ariaLiveRegion = document.createElement('div');
    this.ariaLiveRegion.setAttribute('aria-live', 'polite');
    this.ariaLiveRegion.setAttribute('aria-atomic', 'true');
    this.ariaLiveRegion.className = 'sr-only';
    document.body.appendChild(this.ariaLiveRegion);
  }

  public updateKeyboardNavigation() {
    if (!this.settings.keyboardNavigation) return;

    const camera = this.camera as THREE.PerspectiveCamera;
    const speed = this.keyboardSpeed * (this.settings.reducedMotion ? 0.5 : 1);

    // Camera movement
    if (this.keys['ArrowUp'] || this.keys['KeyW']) {
      camera.position.z -= speed;
    }
    if (this.keys['ArrowDown'] || this.keys['KeyS']) {
      camera.position.z += speed;
    }
    if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
      camera.position.x -= speed;
    }
    if (this.keys['ArrowRight'] || this.keys['KeyD']) {
      camera.position.x += speed;
    }

    // Zoom
    if (this.keys['Equal'] || this.keys['NumpadAdd']) {
      camera.position.y = Math.max(20, camera.position.y - speed);
    }
    if (this.keys['Minus'] || this.keys['NumpadSubtract']) {
      camera.position.y = Math.min(200, camera.position.y + speed);
    }

    // Update camera look-at
    camera.lookAt(0, 0, 0);
  }

  private focusNextSensor(direction: number) {
    const sensors = this.getSensorObjects();
    if (sensors.length === 0) return;

    let currentIndex = -1;
    if (this.focusedObject) {
      currentIndex = sensors.findIndex(sensor => sensor.userData.id === this.focusedObject?.userData.id);
    }

    const nextIndex = (currentIndex + direction + sensors.length) % sensors.length;
    this.focusOnSensor(sensors[nextIndex]);
  }

  private focusOnSensor(sensor: THREE.Object3D) {
    this.focusedObject = sensor;
    
    if (this.focusIndicator) {
      this.focusIndicator.position.copy(sensor.position);
      this.focusIndicator.position.y += 8;
      this.focusIndicator.visible = true;
      
      // Animate focus indicator
      const animate = () => {
        if (this.focusIndicator && this.focusIndicator.visible) {
          this.focusIndicator.rotation.z += 0.02;
          requestAnimationFrame(animate);
        }
      };
      animate();
    }

    // Announce sensor information
    this.announceSensorInfo(sensor);
  }

  private selectFocusedObject() {
    if (!this.focusedObject) return;

    // Trigger sensor selection event
    const event = new CustomEvent('sensorSelected', {
      detail: { sensorId: this.focusedObject.userData.id }
    });
    this.domElement.dispatchEvent(event);

    this.announceSensorSelection(this.focusedObject);
  }

  private clearFocus() {
    this.focusedObject = null;
    if (this.focusIndicator) {
      this.focusIndicator.visible = false;
    }
    this.announce('Focus cleared');
  }

  private getSensorObjects(): THREE.Object3D[] {
    const sensors: THREE.Object3D[] = [];
    this.scene.traverse((object) => {
      if (object.userData.id && object.userData.type) {
        sensors.push(object);
      }
    });
    return sensors.sort((a, b) => a.userData.name.localeCompare(b.userData.name));
  }

  private announceSensorInfo(sensor: THREE.Object3D) {
    const sensorType = sensor.userData.type.replace('_', ' ');
    const message = `Focused on ${sensor.userData.name}, ${sensorType} sensor, status: ${sensor.userData.status}. Press Enter to select.`;
    this.announce(message);
  }

  private announceSensorSelection(sensor: THREE.Object3D) {
    const message = `Selected ${sensor.userData.name}. Sensor details are now displayed in the information panel.`;
    this.announce(message);
  }

  private announceHelp() {
    const helpMessage = `
      3D Campus Map Help:
      Tab or Shift+Tab to navigate between sensors.
      Arrow keys or WASD to move camera.
      Plus and minus keys to zoom.
      Enter or Space to select focused sensor.
      Escape to clear selection.
    `;
    this.announce(helpMessage);
  }

  private announce(message: string) {
    if (this.ariaLiveRegion) {
      this.ariaLiveRegion.textContent = message;
    }
  }

  public setHighContrastMode(enabled: boolean) {
    this.settings.highContrast = enabled;
    
    if (this.focusIndicator) {
      const material = this.focusIndicator.material as THREE.MeshBasicMaterial;
      material.color.setHex(enabled ? 0xFFFF00 : 0x00AAFF);
    }

    // Update sensor materials for high contrast
    this.scene.traverse((object) => {
      if (object.userData.id && object instanceof THREE.Group) {
        const indicator = object.children.find(child => 
          child instanceof THREE.Mesh && child.geometry instanceof THREE.SphereGeometry
        ) as THREE.Mesh;
        
        if (indicator && enabled) {
          const material = indicator.material as THREE.MeshBasicMaterial;
          const currentColor = material.color.getHex();
          
          // Increase contrast
          if (currentColor === 0x10B981) { // Active green
            material.color.setHex(0x00FF00);
          } else if (currentColor === 0xEF4444) { // Error red
            material.color.setHex(0xFF0000);
          } else if (currentColor === 0x6B7280) { // Inactive gray
            material.color.setHex(0x000000);
          }
        }
      }
    });
  }

  public setReducedMotion(enabled: boolean) {
    this.settings.reducedMotion = enabled;
    this.keyboardSpeed = enabled ? 0.25 : 0.5;
  }

  public getFocusedSensor(): THREE.Object3D | null {
    return this.focusedObject;
  }

  public focusOnSensorById(sensorId: string) {
    const sensor = this.getSensorObjects().find(s => s.userData.id === sensorId);
    if (sensor) {
      this.focusOnSensor(sensor);
    }
  }

  public dispose() {
    // Clean up keyboard listeners
    if ((this.domElement as any).keyboardCleanup) {
      (this.domElement as any).keyboardCleanup();
    }

    // Clean up focus indicator
    if (this.focusIndicator) {
      this.scene.remove(this.focusIndicator);
      this.focusIndicator.geometry.dispose();
      (this.focusIndicator.material as THREE.Material).dispose();
    }

    // Clean up ARIA live region
    if (this.ariaLiveRegion && this.ariaLiveRegion.parentElement) {
      this.ariaLiveRegion.parentElement.removeChild(this.ariaLiveRegion);
    }
  }
}