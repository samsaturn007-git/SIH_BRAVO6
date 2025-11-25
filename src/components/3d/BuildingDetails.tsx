import * as THREE from 'three';
import { Building3D } from './CampusModel';

/**
 * BuildingDetails - Adds realistic architectural details to buildings
 * Includes windows, doors, roofs, and other structural elements
 */
export class BuildingDetails {
  private scene: THREE.Scene;
  private windowMaterials: THREE.MeshPhongMaterial[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  /**
   * Creates a detailed building with windows, doors, and roof
   */
  public createDetailedBuilding(building: Building3D, baseMaterial: THREE.Material): THREE.Group {
    const buildingGroup = new THREE.Group();

    // Main building body
    const bodyGeometry = new THREE.BoxGeometry(...building.dimensions);
    const body = new THREE.Mesh(bodyGeometry, baseMaterial);
    body.castShadow = true;
    body.receiveShadow = true;
    buildingGroup.add(body);

    // Add architectural details
    this.addWindows(buildingGroup, building);
    this.addEntrance(buildingGroup, building);
    this.addRoof(buildingGroup, building);
    this.addBuildingAccents(buildingGroup, building);

    buildingGroup.position.set(...building.position);
    buildingGroup.userData = building;

    return buildingGroup;
  }

  /**
   * Adds windows to all four sides of the building
   */
  private addWindows(group: THREE.Group, building: Building3D) {
    const [width, height, depth] = building.dimensions;
    
    // Calculate window grid
    const windowWidth = 1.5;
    const windowHeight = 2;
    const windowSpacingX = 4;
    const windowSpacingY = 3.5;
    const floorOffset = 2; // Start first floor above ground

    const floors = Math.floor((height - floorOffset) / windowSpacingY);
    const windowsPerSideFront = Math.floor(width / windowSpacingX);
    const windowsPerSideDepth = Math.floor(depth / windowSpacingX);

    // Window material with glass-like appearance
    const windowGeometry = new THREE.PlaneGeometry(windowWidth, windowHeight);
    const windowMaterial = new THREE.MeshPhongMaterial({
      color: 0x87CEEB,
      emissive: 0x4A90E2,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
      shininess: 100
    });
    this.windowMaterials.push(windowMaterial);

    // Window frame material
    const frameMaterial = new THREE.MeshPhongMaterial({
      color: 0x2C2C2C,
      shininess: 30
    });

    // Front and back faces
    for (let floor = 0; floor < floors; floor++) {
      for (let win = 0; win < windowsPerSideFront; win++) {
        const x = -width / 2 + windowSpacingX / 2 + win * windowSpacingX;
        const y = -height / 2 + floorOffset + floor * windowSpacingY;

        // Front windows
        const frontWindow = new THREE.Mesh(windowGeometry, windowMaterial);
        const frontFrame = this.createWindowFrame(windowWidth, windowHeight, frameMaterial);
        frontWindow.position.set(x, y, depth / 2 + 0.1);
        frontFrame.position.set(x, y, depth / 2 + 0.12);
        group.add(frontWindow);
        group.add(frontFrame);

        // Back windows
        const backWindow = new THREE.Mesh(windowGeometry, windowMaterial);
        const backFrame = this.createWindowFrame(windowWidth, windowHeight, frameMaterial);
        backWindow.position.set(x, y, -depth / 2 - 0.1);
        backWindow.rotation.y = Math.PI;
        backFrame.position.set(x, y, -depth / 2 - 0.12);
        backFrame.rotation.y = Math.PI;
        group.add(backWindow);
        group.add(backFrame);
      }
    }

    // Left and right faces
    for (let floor = 0; floor < floors; floor++) {
      for (let win = 0; win < windowsPerSideDepth; win++) {
        const z = -depth / 2 + windowSpacingX / 2 + win * windowSpacingX;
        const y = -height / 2 + floorOffset + floor * windowSpacingY;

        // Left windows
        const leftWindow = new THREE.Mesh(windowGeometry, windowMaterial);
        const leftFrame = this.createWindowFrame(windowWidth, windowHeight, frameMaterial);
        leftWindow.position.set(-width / 2 - 0.1, y, z);
        leftWindow.rotation.y = Math.PI / 2;
        leftFrame.position.set(-width / 2 - 0.12, y, z);
        leftFrame.rotation.y = Math.PI / 2;
        group.add(leftWindow);
        group.add(leftFrame);

        // Right windows
        const rightWindow = new THREE.Mesh(windowGeometry, windowMaterial);
        const rightFrame = this.createWindowFrame(windowWidth, windowHeight, frameMaterial);
        rightWindow.position.set(width / 2 + 0.1, y, z);
        rightWindow.rotation.y = -Math.PI / 2;
        rightFrame.position.set(width / 2 + 0.12, y, z);
        rightFrame.rotation.y = -Math.PI / 2;
        group.add(rightWindow);
        group.add(rightFrame);
      }
    }
  }

  /**
   * Creates a window frame (border)
   */
  private createWindowFrame(width: number, height: number, material: THREE.Material): THREE.Group {
    const frameGroup = new THREE.Group();
    const frameThickness = 0.1;
    const frameDepth = 0.05;

    // Top, bottom, left, right frame pieces
    const topFrame = new THREE.Mesh(
      new THREE.BoxGeometry(width + frameThickness * 2, frameThickness, frameDepth),
      material
    );
    topFrame.position.y = height / 2;
    frameGroup.add(topFrame);

    const bottomFrame = new THREE.Mesh(
      new THREE.BoxGeometry(width + frameThickness * 2, frameThickness, frameDepth),
      material
    );
    bottomFrame.position.y = -height / 2;
    frameGroup.add(bottomFrame);

    const leftFrame = new THREE.Mesh(
      new THREE.BoxGeometry(frameThickness, height, frameDepth),
      material
    );
    leftFrame.position.x = -width / 2;
    frameGroup.add(leftFrame);

    const rightFrame = new THREE.Mesh(
      new THREE.BoxGeometry(frameThickness, height, frameDepth),
      material
    );
    rightFrame.position.x = width / 2;
    frameGroup.add(rightFrame);

    return frameGroup;
  }

  /**
   * Adds main entrance with door and canopy
   */
  private addEntrance(group: THREE.Group, building: Building3D) {
    const [width, height, depth] = building.dimensions;

    // Main door
    const doorGeometry = new THREE.BoxGeometry(3, 4, 0.3);
    const doorMaterial = new THREE.MeshPhongMaterial({
      color: 0x8B4513,
      shininess: 50,
      specular: 0x654321
    });
    const door = new THREE.Mesh(doorGeometry, doorMaterial);
    door.position.set(0, -height / 2 + 2, depth / 2 + 0.2);
    door.castShadow = true;
    group.add(door);

    // Door frame
    const frameGeometry = new THREE.BoxGeometry(3.5, 4.5, 0.4);
    const frameMaterial = new THREE.MeshPhongMaterial({
      color: 0x2C2C2C,
      shininess: 40
    });
    const doorFrame = new THREE.Mesh(frameGeometry, frameMaterial);
    doorFrame.position.set(0, -height / 2 + 2, depth / 2 + 0.15);
    group.add(doorFrame);

    // Entrance canopy
    const canopyGeometry = new THREE.BoxGeometry(6, 0.3, 3.5);
    const canopyMaterial = new THREE.MeshPhongMaterial({
      color: 0x404040,
      transparent: true,
      opacity: 0.9,
      shininess: 60
    });
    const canopy = new THREE.Mesh(canopyGeometry, canopyMaterial);
    canopy.position.set(0, -height / 2 + 5.5, depth / 2 + 1.8);
    canopy.castShadow = true;
    group.add(canopy);

    // Canopy support pillars
    const pillarGeometry = new THREE.CylinderGeometry(0.2, 0.2, 3);
    const pillarMaterial = new THREE.MeshPhongMaterial({
      color: 0x2C2C2C,
      shininess: 40
    });

    [-2.5, 2.5].forEach(x => {
      const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
      pillar.position.set(x, -height / 2 + 4, depth / 2 + 3);
      pillar.castShadow = true;
      group.add(pillar);
    });

    // Entrance lighting
    const entranceLight = new THREE.PointLight(0xFFE4B5, 0.8, 12);
    entranceLight.position.set(0, -height / 2 + 5.5, depth / 2 + 2.5);
    entranceLight.castShadow = true;
    group.add(entranceLight);

    // Building name sign
    this.addBuildingSign(group, building, depth, height);
  }

  /**
   * Adds a building name sign above the entrance
   */
  private addBuildingSign(group: THREE.Group, building: Building3D, depth: number, height: number) {
    // Sign board
    const signGeometry = new THREE.BoxGeometry(8, 1, 0.2);
    const signMaterial = new THREE.MeshPhongMaterial({
      color: 0x1E3A8A,
      emissive: 0x1E3A8A,
      emissiveIntensity: 0.3,
      shininess: 80
    });
    const sign = new THREE.Mesh(signGeometry, signMaterial);
    sign.position.set(0, -height / 2 + 7, depth / 2 + 0.5);
    group.add(sign);
  }

  /**
   * Adds roof structure with details
   */
  private addRoof(group: THREE.Group, building: Building3D) {
    const [width, height, depth] = building.dimensions;

    // Main roof surface
    const roofGeometry = new THREE.BoxGeometry(width + 1, 0.5, depth + 1);
    const roofMaterial = new THREE.MeshPhongMaterial({
      color: 0x2C2C2C,
      shininess: 20,
      specular: 0x111111
    });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.y = height / 2 + 0.25;
    roof.castShadow = true;
    roof.receiveShadow = true;
    group.add(roof);

    // Roof parapet (edge barrier)
    const parapetHeight = 1;
    const parapetThickness = 0.3;
    const parapetMaterial = new THREE.MeshPhongMaterial({
      color: 0x3C3C3C,
      shininess: 30
    });

    // Front parapet
    const frontParapet = new THREE.Mesh(
      new THREE.BoxGeometry(width + 1, parapetHeight, parapetThickness),
      parapetMaterial
    );
    frontParapet.position.set(0, height / 2 + parapetHeight / 2 + 0.5, depth / 2 + 0.5);
    frontParapet.castShadow = true;
    group.add(frontParapet);

    // Back parapet
    const backParapet = new THREE.Mesh(
      new THREE.BoxGeometry(width + 1, parapetHeight, parapetThickness),
      parapetMaterial
    );
    backParapet.position.set(0, height / 2 + parapetHeight / 2 + 0.5, -depth / 2 - 0.5);
    backParapet.castShadow = true;
    group.add(backParapet);

    // Left parapet
    const leftParapet = new THREE.Mesh(
      new THREE.BoxGeometry(parapetThickness, parapetHeight, depth + 1),
      parapetMaterial
    );
    leftParapet.position.set(-width / 2 - 0.5, height / 2 + parapetHeight / 2 + 0.5, 0);
    leftParapet.castShadow = true;
    group.add(leftParapet);

    // Right parapet
    const rightParapet = new THREE.Mesh(
      new THREE.BoxGeometry(parapetThickness, parapetHeight, depth + 1),
      parapetMaterial
    );
    rightParapet.position.set(width / 2 + 0.5, height / 2 + parapetHeight / 2 + 0.5, 0);
    rightParapet.castShadow = true;
    group.add(rightParapet);

    // Roof equipment (AC units, antennas)
    this.addRoofEquipment(group, building);
  }

  /**
   * Adds roof equipment like AC units and antennas
   */
  private addRoofEquipment(group: THREE.Group, building: Building3D) {
    const [width, height, depth] = building.dimensions;
    const roofY = height / 2 + 0.5;

    // AC units
    const acMaterial = new THREE.MeshPhongMaterial({
      color: 0x808080,
      shininess: 50
    });

    const numACUnits = Math.min(Math.floor(width / 15), 4);
    for (let i = 0; i < numACUnits; i++) {
      const acGeometry = new THREE.BoxGeometry(2, 1.5, 2);
      const acUnit = new THREE.Mesh(acGeometry, acMaterial);
      acUnit.position.set(
        -width / 3 + (i * width) / (numACUnits + 1),
        roofY + 1.5,
        -depth / 4
      );
      acUnit.castShadow = true;
      group.add(acUnit);

      // AC fan grill (simple representation)
      const grillGeometry = new THREE.CylinderGeometry(0.8, 0.8, 0.2, 16);
      const grillMaterial = new THREE.MeshPhongMaterial({
        color: 0x404040,
        shininess: 70
      });
      const grill = new THREE.Mesh(grillGeometry, grillMaterial);
      grill.rotation.x = Math.PI / 2;
      grill.position.set(
        -width / 3 + (i * width) / (numACUnits + 1),
        roofY + 2.3,
        -depth / 4
      );
      group.add(grill);
    }

    // Communication antenna (for some buildings)
    if (building.type === 'academic' || building.type === 'administrative') {
      const antennaGeometry = new THREE.CylinderGeometry(0.1, 0.1, 8);
      const antennaMaterial = new THREE.MeshPhongMaterial({
        color: 0x696969,
        shininess: 80,
        specular: 0x888888
      });
      const antenna = new THREE.Mesh(antennaGeometry, antennaMaterial);
      antenna.position.set(width / 3, roofY + 5, depth / 3);
      antenna.castShadow = true;
      group.add(antenna);

      // Antenna top sphere
      const topSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.3),
        antennaMaterial
      );
      topSphere.position.set(width / 3, roofY + 9, depth / 3);
      group.add(topSphere);
    }

    // Satellite dish (for main buildings)
    if (building.id === 'main_academic_block') {
      const dishGeometry = new THREE.CylinderGeometry(1.5, 1.5, 0.3, 32);
      const dishMaterial = new THREE.MeshPhongMaterial({
        color: 0xFFFFFF,
        shininess: 90,
        specular: 0xCCCCCC
      });
      const dish = new THREE.Mesh(dishGeometry, dishMaterial);
      dish.rotation.x = Math.PI / 4;
      dish.position.set(-width / 4, roofY + 2, depth / 4);
      dish.castShadow = true;
      group.add(dish);
    }
  }

  /**
   * Adds decorative building accents (corners, bands)
   */
  private addBuildingAccents(group: THREE.Group, building: Building3D) {
    const [width, height, depth] = building.dimensions;
    
    const accentMaterial = new THREE.MeshPhongMaterial({
      color: 0x1F2937,
      shininess: 60,
      specular: 0x444444
    });

    // Vertical corner accents
    const cornerGeometry = new THREE.BoxGeometry(0.8, height, 0.8);
    
    const corners = [
      [-width / 2 - 0.4, 0, depth / 2 + 0.4],
      [width / 2 + 0.4, 0, depth / 2 + 0.4],
      [-width / 2 - 0.4, 0, -depth / 2 - 0.4],
      [width / 2 + 0.4, 0, -depth / 2 - 0.4]
    ];

    corners.forEach(pos => {
      const corner = new THREE.Mesh(cornerGeometry, accentMaterial);
      corner.position.set(pos[0], pos[1], pos[2]);
      corner.castShadow = true;
      group.add(corner);
    });

    // Horizontal bands (every few floors)
    const bandHeight = 0.4;
    const bandDepth = 0.2;
    const floors = Math.floor(height / 3.5);
    
    for (let i = 1; i < floors; i++) {
      const y = -height / 2 + i * 3.5;
      
      // Front and back bands
      const bandFront = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.2, bandHeight, bandDepth),
        accentMaterial
      );
      bandFront.position.set(0, y, depth / 2 + 0.1);
      group.add(bandFront);

      const bandBack = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.2, bandHeight, bandDepth),
        accentMaterial
      );
      bandBack.position.set(0, y, -depth / 2 - 0.1);
      group.add(bandBack);
    }
  }

  /**
   * Animates windows based on time of day
   */
  public animateWindows(timeOfDay: number) {
    // timeOfDay: 0 = midnight, 0.5 = noon, 1 = midnight
    const isNight = timeOfDay < 0.25 || timeOfDay > 0.75;
    
    this.windowMaterials.forEach((material, index) => {
      // Random flicker for realism
      const randomFlicker = Math.random() > 0.98 ? 0.7 : 1.0;
      
      if (isNight) {
        // Windows glow more at night
        material.emissiveIntensity = 0.6 * randomFlicker;
        material.opacity = 0.9;
        material.color.setHex(0xFFE4B5); // Warm white at night
      } else {
        // Dimmer during day (reflecting sky)
        material.emissiveIntensity = 0.1;
        material.opacity = 0.6;
        material.color.setHex(0x87CEEB); // Sky blue
      }
    });
  }

  /**
   * Disposes of all resources
   */
  public dispose() {
    this.windowMaterials.forEach(material => material.dispose());
    this.windowMaterials = [];
  }
}
