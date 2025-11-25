import * as THREE from 'three';

export class ParticleSystem {
  private scene: THREE.Scene;
  private particles: THREE.Points | null = null;
  private particleCount: number;
  private maxParticles: number;
  private dataStreams: THREE.Points[] = [];

  constructor(scene: THREE.Scene, maxParticles: number = 100) {
    this.scene = scene;
    this.maxParticles = maxParticles;
    this.particleCount = maxParticles;
    this.createParticles();
    this.createDataStreams();
  }

  private createParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.particleCount * 3);
    const colors = new Float32Array(this.particleCount * 3);
    const sizes = new Float32Array(this.particleCount);
    const velocities = new Float32Array(this.particleCount * 3);

    // Create particle positions and properties
    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;
      
      // Distribute particles around campus with realistic bounds
      positions[i3] = (Math.random() - 0.5) * 300; // x
      positions[i3 + 1] = Math.random() * 80 + 15; // y (above ground)
      positions[i3 + 2] = (Math.random() - 0.5) * 280; // z

      // Beautiful gradient colors (aurora-like)
      const color = new THREE.Color();
      const hue = 0.5 + Math.random() * 0.3; // Blue to cyan to purple
      const saturation = 0.6 + Math.random() * 0.4;
      const lightness = 0.7 + Math.random() * 0.3;
      color.setHSL(hue, saturation, lightness);
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;

      // Varied particle sizes
      sizes[i] = Math.random() * 3 + 1;

      // Gentle floating velocities
      velocities[i3] = (Math.random() - 0.5) * 0.02; // x velocity
      velocities[i3 + 1] = Math.random() * 0.01 + 0.005; // y velocity (upward)
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.02; // z velocity
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));

    // Enhanced particle material with glow effect
    const material = new THREE.PointsMaterial({
      size: 2,
      transparent: true,
      opacity: 0.6,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      alphaTest: 0.1
    });

    // Create particle system
    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  private createDataStreams() {
    // Create flowing data streams between sensors
    const streamCount = 5;
    
    for (let s = 0; s < streamCount; s++) {
      const streamGeometry = new THREE.BufferGeometry();
      const streamParticleCount = 20;
      const streamPositions = new Float32Array(streamParticleCount * 3);
      const streamColors = new Float32Array(streamParticleCount * 3);
      const streamSizes = new Float32Array(streamParticleCount);

      for (let i = 0; i < streamParticleCount; i++) {
        const i3 = i * 3;
        const t = i / streamParticleCount;
        
        // Create curved paths between random points
        const startX = (Math.random() - 0.5) * 200;
        const startZ = (Math.random() - 0.5) * 200;
        const endX = (Math.random() - 0.5) * 200;
        const endZ = (Math.random() - 0.5) * 200;
        
        streamPositions[i3] = startX + (endX - startX) * t;
        streamPositions[i3 + 1] = 5 + Math.sin(t * Math.PI) * 10;
        streamPositions[i3 + 2] = startZ + (endZ - startZ) * t;

        // Bright data stream colors
        const streamColor = new THREE.Color();
        streamColor.setHSL(0.15 + s * 0.1, 0.8, 0.6 + t * 0.4);
        streamColors[i3] = streamColor.r;
        streamColors[i3 + 1] = streamColor.g;
        streamColors[i3 + 2] = streamColor.b;

        streamSizes[i] = (1 - t) * 2 + 0.5;
      }

      streamGeometry.setAttribute('position', new THREE.BufferAttribute(streamPositions, 3));
      streamGeometry.setAttribute('color', new THREE.BufferAttribute(streamColors, 3));
      streamGeometry.setAttribute('size', new THREE.BufferAttribute(streamSizes, 1));

      const streamMaterial = new THREE.PointsMaterial({
        size: 1.5,
        transparent: true,
        opacity: 0.8,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
      });

      const stream = new THREE.Points(streamGeometry, streamMaterial);
      this.dataStreams.push(stream);
      this.scene.add(stream);
    }
  }

  public animate() {
    if (!this.particles) return;

    const time = Date.now() * 0.0008;
    
    // Gentle rotation for atmospheric effect
    this.particles.rotation.y = time * 0.05;
    
    // Update particle positions with realistic physics
    const positions = this.particles.geometry.attributes.position.array as Float32Array;
    const velocities = this.particles.geometry.attributes.velocity?.array as Float32Array;
    const colors = this.particles.geometry.attributes.color.array as Float32Array;
    
    for (let i = 0; i < this.particleCount; i++) {
      const i3 = i * 3;
      
      if (velocities) {
        // Apply velocity-based movement
        positions[i3] += velocities[i3];
        positions[i3 + 1] += velocities[i3 + 1];
        positions[i3 + 2] += velocities[i3 + 2];
        
        // Add wind effect
        positions[i3] += Math.sin(time + i * 0.01) * 0.01;
        positions[i3 + 2] += Math.cos(time + i * 0.01) * 0.01;
      }
      
      // Boundary wrapping with fade effect
      if (positions[i3 + 1] > 100) {
        positions[i3 + 1] = 15;
        positions[i3] = (Math.random() - 0.5) * 300;
        positions[i3 + 2] = (Math.random() - 0.5) * 280;
      }
      
      // Dynamic color shifting for aurora effect
      const colorShift = Math.sin(time * 2 + i * 0.1) * 0.1;
      colors[i3] = Math.max(0, Math.min(1, colors[i3] + colorShift));
      colors[i3 + 1] = Math.max(0, Math.min(1, colors[i3 + 1] + colorShift * 0.5));
      colors[i3 + 2] = Math.max(0, Math.min(1, colors[i3 + 2] + colorShift * 1.5));
    }
    
    this.particles.geometry.attributes.position.needsUpdate = true;
    this.particles.geometry.attributes.color.needsUpdate = true;
    
    // Animate data streams
    this.animateDataStreams(time);
  }

  private animateDataStreams(time: number) {
    this.dataStreams.forEach((stream, index) => {
      const positions = stream.geometry.attributes.position.array as Float32Array;
      const colors = stream.geometry.attributes.color.array as Float32Array;
      
      // Flow animation
      for (let i = 0; i < positions.length; i += 3) {
        const particleIndex = i / 3;
        const flow = (time * 2 + index + particleIndex * 0.1) % (Math.PI * 2);
        
        // Pulsing brightness
        const brightness = 0.5 + Math.sin(flow) * 0.5;
        colors[i] *= brightness;
        colors[i + 1] *= brightness;
        colors[i + 2] *= brightness;
      }
      
      stream.geometry.attributes.color.needsUpdate = true;
      
      // Rotate streams for dynamic effect
      stream.rotation.y = time * (0.1 + index * 0.05);
    });
  }

  public updateParticleCount(newCount: number) {
    if (newCount === this.particleCount) return;
    
    this.particleCount = Math.min(newCount, this.maxParticles);
    
    // Recreate particles with new count
    this.dispose();
    this.createParticles();
  }

  public dispose() {
    if (this.particles) {
      this.particles.geometry.dispose();
      (this.particles.material as THREE.Material).dispose();
      this.scene.remove(this.particles);
    }
    
    // Dispose data streams
    this.dataStreams.forEach(stream => {
      stream.geometry.dispose();
      (stream.material as THREE.Material).dispose();
      this.scene.remove(stream);
    });
    this.dataStreams = [];
  }
}