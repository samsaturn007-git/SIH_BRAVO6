import * as THREE from 'three';

export class TouchControls {
  private camera: THREE.Camera;
  private domElement: HTMLElement;
  private enabled = true;
  
  
  private touches: { [key: number]: Touch } = {};
  private prevTouches: { [key: number]: Touch } = {};
  
  
  private spherical = new THREE.Spherical();
  private sphericalDelta = new THREE.Spherical();
  private target = new THREE.Vector3();
  private targetEnd = new THREE.Vector3();
  
  
  private minDistance = 20;
  private maxDistance = 200;
  private minPolarAngle = 0;
  private maxPolarAngle = Math.PI / 2.2;
  private rotateSpeed = 1.0;
  private zoomSpeed = 1.0;
  private panSpeed = 1.0;
  private dampingFactor = 0.05;
  
  
  private isRotating = false;
  private isZooming = false;
  private isPanning = false;

  constructor(camera: THREE.Camera, domElement: HTMLElement) {
    this.camera = camera;
    this.domElement = domElement;
    
    this.setupEventListeners();
    this.update();
  }

  private setupEventListeners() {
    this.domElement.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: false });
    this.domElement.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false });
    this.domElement.addEventListener('touchend', this.onTouchEnd.bind(this), { passive: false });
    
    
    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private onTouchStart(event: TouchEvent) {
    if (!this.enabled) return;
    
    event.preventDefault();
    
    
    for (let i = 0; i < event.touches.length; i++) {
      this.touches[event.touches[i].identifier] = event.touches[i];
    }
    
    const touchCount = Object.keys(this.touches).length;
    
    if (touchCount === 1) {
      
      this.isRotating = true;
    } else if (touchCount === 2) {
      
      this.isZooming = true;
      this.isPanning = true;
    }
    
    
    this.prevTouches = { ...this.touches };
  }

  private onTouchMove(event: TouchEvent) {
    if (!this.enabled) return;
    
    event.preventDefault();
    
    
    const newTouches: { [key: number]: Touch } = {};
    for (let i = 0; i < event.touches.length; i++) {
      newTouches[event.touches[i].identifier] = event.touches[i];
    }
    
    const touchCount = Object.keys(newTouches).length;
    
    if (touchCount === 1 && this.isRotating) {
      this.handleRotation(newTouches, this.prevTouches);
    } else if (touchCount === 2 && (this.isZooming || this.isPanning)) {
      this.handleZoomAndPan(newTouches, this.prevTouches);
    }
    
    this.prevTouches = { ...newTouches };
    this.touches = newTouches;
  }

  private onTouchEnd(event: TouchEvent) {
    if (!this.enabled) return;
    
    event.preventDefault();
    
    
    const activeTouchIds = Array.from(event.touches).map(t => t.identifier);
    Object.keys(this.touches).forEach(id => {
      if (!activeTouchIds.includes(parseInt(id))) {
        delete this.touches[parseInt(id)];
        delete this.prevTouches[parseInt(id)];
      }
    });
    
    const touchCount = Object.keys(this.touches).length;
    
    if (touchCount === 0) {
      this.isRotating = false;
      this.isZooming = false;
      this.isPanning = false;
    } else if (touchCount === 1) {
      this.isZooming = false;
      this.isPanning = false;
      this.isRotating = true;
    }
  }

  private handleRotation(currentTouches: { [key: number]: Touch }, prevTouches: { [key: number]: Touch }) {
    const touchIds = Object.keys(currentTouches);
    if (touchIds.length !== 1) return;
    
    const touchId = parseInt(touchIds[0]);
    const current = currentTouches[touchId];
    const prev = prevTouches[touchId];
    
    if (!prev) return;
    
    const deltaX = current.clientX - prev.clientX;
    const deltaY = current.clientY - prev.clientY;
    
    const rect = this.domElement.getBoundingClientRect();
    const rotateLeft = 2 * Math.PI * deltaX / rect.width * this.rotateSpeed;
    const rotateUp = 2 * Math.PI * deltaY / rect.height * this.rotateSpeed;
    
    this.sphericalDelta.theta -= rotateLeft;
    this.sphericalDelta.phi -= rotateUp;
  }

  private handleZoomAndPan(currentTouches: { [key: number]: Touch }, prevTouches: { [key: number]: Touch }) {
    const touchIds = Object.keys(currentTouches);
    if (touchIds.length !== 2) return;
    
    const touch1Id = parseInt(touchIds[0]);
    const touch2Id = parseInt(touchIds[1]);
    
    const current1 = currentTouches[touch1Id];
    const current2 = currentTouches[touch2Id];
    const prev1 = prevTouches[touch1Id];
    const prev2 = prevTouches[touch2Id];
    
    if (!prev1 || !prev2) return;
    
    
    const currentDistance = Math.sqrt(
      Math.pow(current2.clientX - current1.clientX, 2) +
      Math.pow(current2.clientY - current1.clientY, 2)
    );
    
    const prevDistance = Math.sqrt(
      Math.pow(prev2.clientX - prev1.clientX, 2) +
      Math.pow(prev2.clientY - prev1.clientY, 2)
    );
    
    if (prevDistance > 0) {
      const zoomDelta = (currentDistance - prevDistance) * this.zoomSpeed * 0.01;
      this.spherical.radius = Math.max(this.minDistance, 
        Math.min(this.maxDistance, this.spherical.radius - zoomDelta));
    }
    
    
    const currentCenterX = (current1.clientX + current2.clientX) / 2;
    const currentCenterY = (current1.clientY + current2.clientY) / 2;
    const prevCenterX = (prev1.clientX + prev2.clientX) / 2;
    const prevCenterY = (prev1.clientY + prev2.clientY) / 2;
    
    const panDeltaX = (currentCenterX - prevCenterX) * this.panSpeed * 0.01;
    const panDeltaY = (currentCenterY - prevCenterY) * this.panSpeed * 0.01;
    
    
    const camera = this.camera as THREE.PerspectiveCamera;
    const cameraRight = new THREE.Vector3();
    const cameraUp = new THREE.Vector3();
    
    cameraRight.setFromMatrixColumn(camera.matrix, 0);
    cameraUp.setFromMatrixColumn(camera.matrix, 1);
    
    cameraRight.multiplyScalar(-panDeltaX);
    cameraUp.multiplyScalar(panDeltaY);
    
    this.targetEnd.add(cameraRight).add(cameraUp);
  }

  public update(): boolean {
    if (!this.enabled) return false;
    
    const camera = this.camera as THREE.PerspectiveCamera;
    const position = camera.position;
    
    
    this.spherical.setFromVector3(position.clone().sub(this.target));
    
    
    this.spherical.theta += this.sphericalDelta.theta;
    this.spherical.phi += this.sphericalDelta.phi;
    
    
    this.spherical.phi = Math.max(this.minPolarAngle, 
      Math.min(this.maxPolarAngle, this.spherical.phi));
    
    
    this.spherical.radius = Math.max(this.minDistance, 
      Math.min(this.maxDistance, this.spherical.radius));
    
    
    this.sphericalDelta.theta *= (1 - this.dampingFactor);
    this.sphericalDelta.phi *= (1 - this.dampingFactor);
    
    
    this.target.lerp(this.targetEnd, this.dampingFactor);
    
    
    position.setFromSpherical(this.spherical).add(this.target);
    camera.lookAt(this.target);
    
    
    const needsUpdate = Math.abs(this.sphericalDelta.theta) > 0.001 ||
                       Math.abs(this.sphericalDelta.phi) > 0.001 ||
                       this.target.distanceToSquared(this.targetEnd) > 0.001;
    
    return needsUpdate;
  }

  public setTarget(target: THREE.Vector3) {
    this.target.copy(target);
    this.targetEnd.copy(target);
  }

  public getTarget(): THREE.Vector3 {
    return this.target.clone();
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public dispose() {
    this.domElement.removeEventListener('touchstart', this.onTouchStart.bind(this));
    this.domElement.removeEventListener('touchmove', this.onTouchMove.bind(this));
    this.domElement.removeEventListener('touchend', this.onTouchEnd.bind(this));
  }
}