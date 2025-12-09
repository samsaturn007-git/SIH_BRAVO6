import * as THREE from 'three';


export class DayNightCycle {
  private scene: THREE.Scene;
  private sun: THREE.DirectionalLight;
  private moon: THREE.DirectionalLight;
  private ambientLight: THREE.AmbientLight;
  private skybox: THREE.Mesh | null = null;
  private timeOfDay: number = 0.5; 
  private speed: number = 0.0001; 
  private isPaused: boolean = false;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    
    
    this.sun = new THREE.DirectionalLight(0xFFFFEE, 1);
    this.moon = new THREE.DirectionalLight(0x6688CC, 0.3);
    this.ambientLight = new THREE.AmbientLight(0x404080, 0.4);
    
    this.setupSun();
    this.setupMoon();
    this.scene.add(this.ambientLight);
    this.createDynamicSkybox();
    this.update(); 
  }

  private setupSun() {
    this.sun.castShadow = true;
    this.sun.shadow.camera.near = 0.1;
    this.sun.shadow.camera.far = 500;
    this.sun.shadow.camera.left = -200;
    this.sun.shadow.camera.right = 200;
    this.sun.shadow.camera.top = 200;
    this.sun.shadow.camera.bottom = -200;
    this.sun.shadow.mapSize.width = 2048;
    this.sun.shadow.mapSize.height = 2048;
    this.sun.shadow.bias = -0.0001;
    this.scene.add(this.sun);
  }

  private setupMoon() {
    this.moon.castShadow = true;
    this.moon.shadow.camera.near = 0.1;
    this.moon.shadow.camera.far = 500;
    this.moon.shadow.camera.left = -100;
    this.moon.shadow.camera.right = 100;
    this.moon.shadow.camera.top = 100;
    this.moon.shadow.camera.bottom = -100;
    this.moon.shadow.mapSize.width = 1024;
    this.moon.shadow.mapSize.height = 1024;
    this.scene.add(this.moon);
  }

  private createDynamicSkybox() {
    const skyGeometry = new THREE.SphereGeometry(500, 32, 32);
    const skyMaterial = new THREE.ShaderMaterial({
      uniforms: {
        topColor: { value: new THREE.Color(0x0077FF) },
        bottomColor: { value: new THREE.Color(0xFFFFFF) },
        offset: { value: 33 },
        exponent: { value: 0.6 }
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + offset).y;
          gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
        }
      `,
      side: THREE.BackSide
    });

    this.skybox = new THREE.Mesh(skyGeometry, skyMaterial);
    this.scene.add(this.skybox);
  }

  
  public update() {
    if (!this.isPaused) {
      this.timeOfDay += this.speed;
      if (this.timeOfDay > 1) this.timeOfDay = 0;
    }

    
    const sunAngle = this.timeOfDay * Math.PI * 2 - Math.PI / 2; 
    this.sun.position.set(
      Math.cos(sunAngle) * 200,
      Math.sin(sunAngle) * 200,
      -50
    );

    
    this.moon.position.set(
      -Math.cos(sunAngle) * 200,
      -Math.sin(sunAngle) * 200,
      50
    );

    
    const sunHeight = Math.sin(sunAngle);
    const dayIntensity = Math.max(0, sunHeight);
    const nightIntensity = Math.max(0, -sunHeight);

    
    this.sun.intensity = dayIntensity * 1.5;
    this.sun.visible = dayIntensity > 0.1;

    
    this.moon.intensity = nightIntensity * 0.5;
    this.moon.visible = nightIntensity > 0.1;

    
    this.ambientLight.intensity = 0.3 + dayIntensity * 0.3;
    this.ambientLight.color.setHex(this.getAmbientColor());

    
    this.updateSkyColors();

    
    this.updateFog();
  }

  private updateSkyColors() {
    if (!this.skybox) return;

    const material = this.skybox.material as THREE.ShaderMaterial;
    const sunAngle = this.timeOfDay * Math.PI * 2 - Math.PI / 2;
    const sunHeight = Math.sin(sunAngle);

    if (sunHeight > 0.1) {
      
      const t = sunHeight;
      material.uniforms.topColor.value.copy(this.lerpColor(0x87CEEB, 0x0077FF, t)); 
      material.uniforms.bottomColor.value.copy(this.lerpColor(0xFFE5B4, 0xE0F6FF, t)); 
    } else if (sunHeight > -0.1) {
      
      const t = (sunHeight + 0.1) / 0.2;
      if (this.timeOfDay < 0.5) {
        
        material.uniforms.topColor.value.copy(this.lerpColor(0x000033, 0x87CEEB, t));
        material.uniforms.bottomColor.value.copy(this.lerpColor(0x1A1A2E, 0xFFB347, t));
      } else {
        
        material.uniforms.topColor.value.copy(this.lerpColor(0x87CEEB, 0x000033, 1 - t));
        material.uniforms.bottomColor.value.copy(this.lerpColor(0xFF6B6B, 0x1A1A2E, 1 - t));
      }
    } else {
      
      material.uniforms.topColor.value.setHex(0x000033);
      material.uniforms.bottomColor.value.setHex(0x0A0A1E);
    }
  }

  private getAmbientColor(): number {
    const sunAngle = this.timeOfDay * Math.PI * 2 - Math.PI / 2;
    const sunHeight = Math.sin(sunAngle);

    if (sunHeight > 0) {
      
      return 0x404080;
    } else {
      
      return 0x1A1A3E;
    }
  }

  private updateFog() {
    const sunAngle = this.timeOfDay * Math.PI * 2 - Math.PI / 2;
    const sunHeight = Math.sin(sunAngle);

    
    if (this.scene.fog && this.scene.fog instanceof THREE.FogExp2) {
      if (sunHeight > 0.1) {
        
        this.scene.fog.color.setHex(0xE0F6FF);
        this.scene.fog.density = 0.0015;
      } else if (sunHeight > -0.1) {
        
        this.scene.fog.color.setHex(0xFFB347);
        this.scene.fog.density = 0.002;
      } else {
        
        this.scene.fog.color.setHex(0x0A0A1E);
        this.scene.fog.density = 0.0025;
      }
    }
  }

  private lerpColor(color1: number, color2: number, t: number): THREE.Color {
    const c1 = new THREE.Color(color1);
    const c2 = new THREE.Color(color2);
    return c1.lerp(c2, t);
  }

  
  public getTimeOfDay(): number {
    return this.timeOfDay;
  }

  
  public setTimeOfDay(time: number) {
    this.timeOfDay = Math.max(0, Math.min(1, time));
    this.update();
  }

  
  public getFormattedTime(): string {
    const hours24 = Math.floor(this.timeOfDay * 24);
    const minutes = Math.floor((this.timeOfDay * 24 * 60) % 60);
    const hours12 = hours24 % 12 || 12;
    const ampm = hours24 >= 12 ? 'PM' : 'AM';
    return `${hours12.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  }

  
  public setSpeed(speed: number) {
    this.speed = Math.max(0, speed);
  }

  
  public setPaused(paused: boolean) {
    this.isPaused = paused;
  }

  
  public togglePause() {
    this.isPaused = !this.isPaused;
  }

  
  public isDaytime(): boolean {
    return this.timeOfDay > 0.25 && this.timeOfDay < 0.75;
  }

  
  public isNighttime(): boolean {
    return !this.isDaytime();
  }

  
  public setToSunrise() {
    this.setTimeOfDay(0.25);
  }

  public setToNoon() {
    this.setTimeOfDay(0.5);
  }

  public setToSunset() {
    this.setTimeOfDay(0.75);
  }

  public setToMidnight() {
    this.setTimeOfDay(0);
  }

  
  public getSunDirection(): THREE.Vector3 {
    return this.sun.position.clone().normalize();
  }

  
  public dispose() {
    if (this.skybox) {
      this.scene.remove(this.skybox);
      this.skybox.geometry.dispose();
      (this.skybox.material as THREE.ShaderMaterial).dispose();
    }
    
    this.scene.remove(this.sun);
    this.scene.remove(this.moon);
    this.scene.remove(this.ambientLight);
  }
}


export interface TimeControlOptions {
  onTimeChange?: (time: number) => void;
  initialTime?: number;
  showControls?: boolean;
}

export class TimeControls {
  private cycle: DayNightCycle;
  private element: HTMLDivElement | null = null;

  constructor(cycle: DayNightCycle, options: TimeControlOptions = {}) {
    this.cycle = cycle;

    if (options.initialTime !== undefined) {
      cycle.setTimeOfDay(options.initialTime);
    }

    if (options.showControls !== false) {
      this.createUI(options.onTimeChange);
    }
  }

  private createUI(onTimeChange?: (time: number) => void) {
    this.element = document.createElement('div');
    this.element.className = 'time-controls-3d';
    this.element.innerHTML = `
      <div style="position: absolute; top: 80px; right: 20px; background: rgba(17, 24, 39, 0.95); 
                  backdrop-filter: blur(10px); border: 1px solid rgba(99, 102, 241, 0.5); 
                  border-radius: 12px; padding: 16px; color: white; min-width: 200px; z-index: 1000;
                  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);">
        <h4 style="margin: 0 0 12px 0; font-size: 14px; font-weight: 600; color: rgba(199, 210, 254, 1);">
          ⏰ Time of Day
        </h4>
        <div style="font-size: 20px; font-weight: 700; margin-bottom: 12px; font-family: monospace;">
          <span id="time-display">12:00 PM</span>
        </div>
        <input type="range" id="time-slider" min="0" max="100" value="50" 
               style="width: 100%; margin-bottom: 12px; accent-color: rgb(99, 102, 241);" />
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px;">
          <button id="sunrise-btn" style="padding: 6px; background: rgba(251, 146, 60, 0.2); border: 1px solid rgba(251, 146, 60, 0.4); 
                  border-radius: 6px; color: rgb(251, 146, 60); cursor: pointer; font-size: 12px;">
            Sunrise
          </button>
          <button id="noon-btn" style="padding: 6px; background: rgba(234, 179, 8, 0.2); border: 1px solid rgba(234, 179, 8, 0.4); 
                  border-radius: 6px; color: rgb(234, 179, 8); cursor: pointer; font-size: 12px;">
            Noon
          </button>
          <button id="sunset-btn" style="padding: 6px; background: rgba(239, 68, 68, 0.2); border: 1px solid rgba(239, 68, 68, 0.4); 
                  border-radius: 6px; color: rgb(239, 68, 68); cursor: pointer; font-size: 12px;">
            Sunset
          </button>
          <button id="night-btn" style="padding: 6px; background: rgba(99, 102, 241, 0.2); border: 1px solid rgba(99, 102, 241, 0.4); 
                  border-radius: 6px; color: rgb(99, 102, 241); cursor: pointer; font-size: 12px;">
            Night
          </button>
        </div>
        <button id="pause-btn" style="width: 100%; padding: 8px; background: rgba(16, 185, 129, 0.2); 
                border: 1px solid rgba(16, 185, 129, 0.4); border-radius: 6px; color: rgb(16, 185, 129); 
                cursor: pointer; font-size: 12px; font-weight: 600;">
          Pause
        </button>
      </div>
    `;

    document.body.appendChild(this.element);

    
    const slider = this.element.querySelector('#time-slider') as HTMLInputElement;
    const display = this.element.querySelector('#time-display') as HTMLSpanElement;
    const pauseBtn = this.element.querySelector('#pause-btn') as HTMLButtonElement;

    slider.addEventListener('input', () => {
      const time = parseFloat(slider.value) / 100;
      this.cycle.setTimeOfDay(time);
      display.textContent = this.cycle.getFormattedTime();
      if (onTimeChange) onTimeChange(time);
    });

    this.element.querySelector('#sunrise-btn')?.addEventListener('click', () => {
      this.cycle.setToSunrise();
      slider.value = '25';
      display.textContent = this.cycle.getFormattedTime();
    });

    this.element.querySelector('#noon-btn')?.addEventListener('click', () => {
      this.cycle.setToNoon();
      slider.value = '50';
      display.textContent = this.cycle.getFormattedTime();
    });

    this.element.querySelector('#sunset-btn')?.addEventListener('click', () => {
      this.cycle.setToSunset();
      slider.value = '75';
      display.textContent = this.cycle.getFormattedTime();
    });

    this.element.querySelector('#night-btn')?.addEventListener('click', () => {
      this.cycle.setToMidnight();
      slider.value = '0';
      display.textContent = this.cycle.getFormattedTime();
    });

    pauseBtn.addEventListener('click', () => {
      this.cycle.togglePause();
      pauseBtn.textContent = this.cycle['isPaused'] ? '▶️ Resume' : '⏸️ Pause';
    });

    
    setInterval(() => {
      display.textContent = this.cycle.getFormattedTime();
      if (!this.cycle['isPaused']) {
        slider.value = (this.cycle.getTimeOfDay() * 100).toString();
      }
    }, 100);
  }

  public dispose() {
    if (this.element && this.element.parentNode) {
      document.body.removeChild(this.element);
    }
  }
}
