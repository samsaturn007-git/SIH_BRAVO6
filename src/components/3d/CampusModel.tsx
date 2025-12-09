import * as THREE from 'three';
import { ParticleSystem } from './ParticleSystem';



export const CAMPUS_CONFIG = {
  center: { lat: 19.081211, lng: 72.888557 },
  bounds: {
    north: 19.082211,
    south: 19.080211,
    east: 72.889557,
    west: 72.887557
  },
  scale: 1000 
};

export interface Building3D {
  id: string;
  name: string;
  position: [number, number, number];
  dimensions: [number, number, number]; 
  color: string;
  type: 'academic' | 'administrative' | 'residential' | 'recreational';
}

export interface SensorLocation {
  id: string;
  name: string;
  position: [number, number, number];
  type: 'air_quality' | 'temperature' | 'humidity' | 'noise' | 'multi_sensor';
  status: 'active' | 'inactive' | 'error';
}



export const CAMPUS_BUILDINGS: Building3D[] = [
  {
    id: 'main_academic_block',
    name: 'Main Academic Building',
    position: [0, 15, 0],
    dimensions: [85, 30, 45],
    color: '#2563EB', 
    type: 'academic'
  },
  {
    id: 'engineering_block_a',
    name: 'Engineering Block A',
    position: [-45, 12, -25],
    dimensions: [40, 24, 35],
    color: '#1E40AF', 
    type: 'academic'
  },
  {
    id: 'engineering_block_b',
    name: 'Engineering Block B',
    position: [45, 12, -25],
    dimensions: [40, 24, 35],
    color: '#1E40AF', 
    type: 'academic'
  },
  {
    id: 'library_information_center',
    name: 'Library & Information Center',
    position: [0, 8, -55],
    dimensions: [50, 16, 25],
    color: '#7C3AED', 
    type: 'academic'
  },
  {
    id: 'administrative_office',
    name: 'Administrative Office',
    position: [-70, 6, 15],
    dimensions: [25, 12, 20],
    color: '#059669', 
    type: 'administrative'
  },
  {
    id: 'computer_center',
    name: 'Computer Center',
    position: [70, 8, 15],
    dimensions: [30, 16, 25],
    color: '#DC2626', 
    type: 'academic'
  },
  {
    id: 'workshop_mechanical',
    name: 'Mechanical Workshop',
    position: [-25, 5, 45],
    dimensions: [35, 10, 20],
    color: '#EA580C', 
    type: 'academic'
  },
  {
    id: 'workshop_electrical',
    name: 'Electrical Workshop',
    position: [25, 5, 45],
    dimensions: [35, 10, 20],
    color: '#EA580C', 
    type: 'academic'
  },
  {
    id: 'auditorium',
    name: 'Auditorium',
    position: [0, 10, 35],
    dimensions: [60, 20, 30],
    color: '#BE185D', 
    type: 'recreational'
  },
  {
    id: 'canteen_cafeteria',
    name: 'Canteen & Cafeteria',
    position: [-50, 4, -10],
    dimensions: [25, 8, 15],
    color: '#0891B2', 
    type: 'recreational'
  },
  {
    id: 'sports_ground_pavilion',
    name: 'Sports Ground Pavilion',
    position: [80, 3, -45],
    dimensions: [20, 6, 15],
    color: '#65A30D', 
    type: 'recreational'
  },
  {
    id: 'hostel_block',
    name: 'Hostel Block',
    position: [-80, 18, -40],
    dimensions: [30, 36, 25],
    color: '#7C2D12', 
    type: 'residential'
  },
  {
    id: 'chapel',
    name: 'Don Bosco Chapel',
    position: [0, 8, -85],
    dimensions: [25, 16, 20],
    color: '#FBBF24', 
    type: 'recreational'
  }
];


export const SENSOR_LOCATIONS: SensorLocation[] = [
  {
    id: 'main_gate_entrance',
    name: 'Main Gate - LBS Road',
    position: [-95, 4, 0],
    type: 'multi_sensor',
    status: 'active'
  },
  {
    id: 'central_quadrangle',
    name: 'Central Quadrangle',
    position: [0, 4, -10],
    type: 'air_quality',
    status: 'active'
  },
  {
    id: 'library_plaza',
    name: 'Library Plaza',
    position: [0, 4, -40],
    type: 'temperature',
    status: 'active'
  },
  {
    id: 'engineering_courtyard',
    name: 'Engineering Courtyard',
    position: [45, 4, -10],
    type: 'air_quality',
    status: 'active'
  },
  {
    id: 'workshop_complex',
    name: 'Workshop Complex',
    position: [0, 4, 45],
    type: 'multi_sensor',
    status: 'active'
  },
  {
    id: 'auditorium_entrance',
    name: 'Auditorium Entrance',
    position: [-15, 4, 35],
    type: 'noise',
    status: 'active'
  },
  {
    id: 'canteen_terrace',
    name: 'Canteen Terrace',
    position: [-50, 4, -10],
    type: 'humidity',
    status: 'active'
  },
  {
    id: 'sports_complex',
    name: 'Sports Complex',
    position: [80, 4, -45],
    type: 'multi_sensor',
    status: 'active'
  },
  {
    id: 'hostel_garden',
    name: 'Hostel Garden',
    position: [-80, 4, -25],
    type: 'temperature',
    status: 'active'
  },
  {
    id: 'chapel_courtyard',
    name: 'Chapel Courtyard',
    position: [0, 4, -70],
    type: 'humidity',
    status: 'active'
  },
  {
    id: 'parking_zone_a',
    name: 'Parking Zone A',
    position: [-60, 4, 35],
    type: 'air_quality',
    status: 'active'
  },
  {
    id: 'parking_zone_b',
    name: 'Parking Zone B',
    position: [60, 4, 35],
    type: 'noise',
    status: 'active'
  },
  {
    id: 'back_entrance',
    name: 'Back Entrance',
    position: [95, 4, 20],
    type: 'multi_sensor',
    status: 'inactive'
  }
];


export const CAMPUS_MATERIALS = {
  buildings: {
    academic: new THREE.MeshPhongMaterial({ 
      color: 0x3B82F6,
      transparent: true, 
      opacity: 0.92,
      shininess: 30,
      specular: 0x1E40AF
    }),
    administrative: new THREE.MeshPhongMaterial({ 
      color: 0x059669, 
      transparent: true, 
      opacity: 0.90,
      shininess: 25,
      specular: 0x047857
    }),
    recreational: new THREE.MeshPhongMaterial({ 
      color: 0x7C3AED, 
      transparent: true, 
      opacity: 0.88,
      shininess: 35,
      specular: 0x5B21B6
    }),
    residential: new THREE.MeshPhongMaterial({ 
      color: 0xDC2626, 
      transparent: true, 
      opacity: 0.90,
      shininess: 20,
      specular: 0xB91C1C
    })
  },
  ground: new THREE.MeshLambertMaterial({ 
    color: 0x1F2937,
    transparent: true, 
    opacity: 0.95
  }),
  pathways: new THREE.MeshPhongMaterial({ 
    color: 0x374151, 
    transparent: true, 
    opacity: 0.85,
    shininess: 50
  }),
  greenSpaces: new THREE.MeshLambertMaterial({ 
    color: 0x22C55E, 
    transparent: true, 
    opacity: 0.8
  }),
  water: new THREE.MeshPhongMaterial({
    color: 0x0EA5E9,
    transparent: true,
    opacity: 0.7,
    shininess: 100,
    specular: 0x0284C7
  }),
  sensors: {
    active: new THREE.MeshPhongMaterial({ 
      color: 0x10B981,
      transparent: true,
      opacity: 0.9,
      emissive: 0x064E3B,
      shininess: 80
    }),
    inactive: new THREE.MeshLambertMaterial({ 
      color: 0x6B7280,
      transparent: true,
      opacity: 0.6
    }),
    error: new THREE.MeshPhongMaterial({ 
      color: 0xEF4444,
      transparent: true,
      opacity: 0.9,
      emissive: 0x7F1D1D,
      shininess: 60
    })
  }
};

export class CampusModel {
  private scene: THREE.Scene;
  private buildings: Map<string, THREE.Group> = new Map();
  private sensors: Map<string, THREE.Group> = new Map();
  private ground: THREE.Mesh | null = null;
  private particleSystem: ParticleSystem;
  private buildingTransparencyEnabled: boolean = false;
  private originalBuildingMaterials: Map<string, THREE.Material> = new Map();

  constructor(scene: THREE.Scene, maxParticles: number = 100) {
    this.scene = scene;
    this.particleSystem = new ParticleSystem(scene, maxParticles);
    this.createCampusModel();
  }

  private createCampusModel() {
    this.createGround();
    this.createPathways();
    this.createGreenSpaces();
    this.createBuildings();
    this.createSensorNodes();
  }

  private createGround() {
    
    const groundGeometry = new THREE.PlaneGeometry(400, 350);
    const groundMesh = new THREE.Mesh(groundGeometry, CAMPUS_MATERIALS.ground);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = 0;
    groundMesh.receiveShadow = true;
    
    
    const vertices = groundGeometry.attributes.position.array;
    for (let i = 0; i < vertices.length; i += 3) {
      vertices[i + 2] += (Math.random() - 0.5) * 0.5; 
    }
    groundGeometry.attributes.position.needsUpdate = true;
    groundGeometry.computeVertexNormals();
    
    this.ground = groundMesh;
    this.scene.add(groundMesh);
  }

  private createPathways() {
    
    const mainAvenueGeometry = new THREE.PlaneGeometry(12, 180);
    const mainAvenue = new THREE.Mesh(mainAvenueGeometry, CAMPUS_MATERIALS.pathways);
    mainAvenue.rotation.x = -Math.PI / 2;
    mainAvenue.position.set(0, 0.15, -10);
    this.scene.add(mainAvenue);

    
    const eastWestGeometry = new THREE.PlaneGeometry(180, 8);
    const eastWest = new THREE.Mesh(eastWestGeometry, CAMPUS_MATERIALS.pathways);
    eastWest.rotation.x = -Math.PI / 2;
    eastWest.position.set(0, 0.15, -25);
    this.scene.add(eastWest);

    
    const workshopRoadGeometry = new THREE.PlaneGeometry(120, 6);
    const workshopRoad = new THREE.Mesh(workshopRoadGeometry, CAMPUS_MATERIALS.pathways);
    workshopRoad.rotation.x = -Math.PI / 2;
    workshopRoad.position.set(0, 0.15, 45);
    this.scene.add(workshopRoad);

    
    const hostelPathGeometry = new THREE.PlaneGeometry(6, 80);
    const hostelPath = new THREE.Mesh(hostelPathGeometry, CAMPUS_MATERIALS.pathways);
    hostelPath.rotation.x = -Math.PI / 2;
    hostelPath.position.set(-80, 0.15, -20);
    this.scene.add(hostelPath);

    
    const sportsPathGeometry = new THREE.PlaneGeometry(6, 60);
    const sportsPath = new THREE.Mesh(sportsPathGeometry, CAMPUS_MATERIALS.pathways);
    sportsPath.rotation.x = -Math.PI / 2;
    sportsPath.position.set(80, 0.15, -30);
    this.scene.add(sportsPath);

    
    const plazaGeometry = new THREE.RingGeometry(25, 35, 32);
    const plaza = new THREE.Mesh(plazaGeometry, CAMPUS_MATERIALS.pathways);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(0, 0.12, 0);
    this.scene.add(plaza);
  }

  private createGreenSpaces() {
    
    const centralQuadGeometry = new THREE.CircleGeometry(20, 24);
    const centralQuad = new THREE.Mesh(centralQuadGeometry, CAMPUS_MATERIALS.greenSpaces);
    centralQuad.rotation.x = -Math.PI / 2;
    centralQuad.position.set(0, 0.25, -10);
    this.scene.add(centralQuad);

    
    const libraryGardenGeometry = new THREE.CircleGeometry(12, 16);
    const libraryGarden = new THREE.Mesh(libraryGardenGeometry, CAMPUS_MATERIALS.greenSpaces);
    libraryGarden.rotation.x = -Math.PI / 2;
    libraryGarden.position.set(0, 0.25, -55);
    this.scene.add(libraryGarden);

    
    const hostelGardenGeometry = new THREE.PlaneGeometry(40, 30);
    const hostelGarden = new THREE.Mesh(hostelGardenGeometry, CAMPUS_MATERIALS.greenSpaces);
    hostelGarden.rotation.x = -Math.PI / 2;
    hostelGarden.position.set(-80, 0.25, -10);
    this.scene.add(hostelGarden);

    
    const sportsFieldGeometry = new THREE.PlaneGeometry(80, 50);
    const sportsField = new THREE.Mesh(sportsFieldGeometry, CAMPUS_MATERIALS.greenSpaces);
    sportsField.rotation.x = -Math.PI / 2;
    sportsField.position.set(80, 0.25, -70);
    this.scene.add(sportsField);

    
    const chapelGardenGeometry = new THREE.CircleGeometry(15, 20);
    const chapelGarden = new THREE.Mesh(chapelGardenGeometry, CAMPUS_MATERIALS.greenSpaces);
    chapelGarden.rotation.x = -Math.PI / 2;
    chapelGarden.position.set(0, 0.25, -85);
    this.scene.add(chapelGarden);

    
    const engGardenAGeometry = new THREE.PlaneGeometry(20, 15);
    const engGardenA = new THREE.Mesh(engGardenAGeometry, CAMPUS_MATERIALS.greenSpaces);
    engGardenA.rotation.x = -Math.PI / 2;
    engGardenA.position.set(-45, 0.25, -5);
    this.scene.add(engGardenA);

    const engGardenB = new THREE.Mesh(engGardenAGeometry, CAMPUS_MATERIALS.greenSpaces);
    engGardenB.rotation.x = -Math.PI / 2;
    engGardenB.position.set(45, 0.25, -5);
    this.scene.add(engGardenB);

    
    this.createTrees();
  }

  private createTrees() {
    const treePositions = [
      [-30, 0, -20], [30, 0, -20], [-60, 0, 0], [60, 0, 0],
      [-20, 0, -40], [20, 0, -40], [0, 0, -100], [-40, 0, -60],
      [40, 0, -60], [-80, 0, -50], [80, 0, -20], [0, 0, 60]
    ];

    treePositions.forEach(pos => {
      
      const trunkGeometry = new THREE.CylinderGeometry(0.8, 1.2, 8);
      const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
      const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
      trunk.position.set(pos[0], 4, pos[2]);
      this.scene.add(trunk);

      
      const foliageGeometry = new THREE.SphereGeometry(6, 12, 8);
      const foliageMaterial = new THREE.MeshLambertMaterial({ 
        color: 0x228B22,
        transparent: true,
        opacity: 0.8
      });
      const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
      foliage.position.set(pos[0], 10, pos[2]);
      this.scene.add(foliage);
    });
  }

  private createBuildings() {
    CAMPUS_BUILDINGS.forEach(building => {
      const buildingGroup = this.createDetailedBuilding(building);
      this.buildings.set(building.id, buildingGroup);
      this.scene.add(buildingGroup);
    });
  }

  private createDetailedBuilding(building: Building3D): THREE.Group {
    const buildingGroup = new THREE.Group();
    const [width, height, depth] = building.dimensions;
    
    
    const bodyGeometry = new THREE.BoxGeometry(width, height, depth);
    const material = CAMPUS_MATERIALS.buildings[building.type];
    const body = new THREE.Mesh(bodyGeometry, material);
    body.castShadow = true;
    body.receiveShadow = true;
    buildingGroup.add(body);

    
    this.addBuildingWindows(buildingGroup, building);
    
    
    this.addBuildingEntrance(buildingGroup, building);
    
    
    this.addBuildingRoof(buildingGroup, building);
    
    
    this.addBuildingLabel(buildingGroup, building);
    
    buildingGroup.position.set(...building.position);
    buildingGroup.userData = { id: building.id, name: building.name, type: building.type };
    
    return buildingGroup;
  }

  private addBuildingWindows(group: THREE.Group, building: Building3D) {
    const [width, height, depth] = building.dimensions;
    const windowWidth = 1.5;
    const windowHeight = 2;
    const windowSpacing = 4;
    const floorHeight = 3.5;
    
    const floors = Math.floor(height / floorHeight);
    const windowsPerRowFront = Math.floor(width / windowSpacing);
    const windowsPerRowSide = Math.floor(depth / windowSpacing);

    
    const windowMaterial = new THREE.MeshPhongMaterial({
      color: 0x87CEEB,
      emissive: 0x4A90E2,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0.7,
      shininess: 100
    });

    
    for (let floor = 0; floor < floors; floor++) {
      const y = -height / 2 + 2 + floor * floorHeight;

      
      for (let i = 0; i < windowsPerRowFront; i++) {
        const x = -width / 2 + windowSpacing / 2 + i * windowSpacing;
        
        
        const frontWindow = new THREE.Mesh(
          new THREE.PlaneGeometry(windowWidth, windowHeight),
          windowMaterial
        );
        frontWindow.position.set(x, y, depth / 2 + 0.1);
        group.add(frontWindow);

        
        const frame = this.createWindowFrame(windowWidth, windowHeight);
        frame.position.set(x, y, depth / 2 + 0.12);
        group.add(frame);

        
        const backWindow = frontWindow.clone();
        backWindow.position.set(x, y, -depth / 2 - 0.1);
        backWindow.rotation.y = Math.PI;
        group.add(backWindow);

        const backFrame = frame.clone();
        backFrame.position.set(x, y, -depth / 2 - 0.12);
        backFrame.rotation.y = Math.PI;
        group.add(backFrame);
      }

      
      for (let i = 0; i < windowsPerRowSide; i++) {
        const z = -depth / 2 + windowSpacing / 2 + i * windowSpacing;
        
        
        const leftWindow = new THREE.Mesh(
          new THREE.PlaneGeometry(windowWidth, windowHeight),
          windowMaterial
        );
        leftWindow.position.set(-width / 2 - 0.1, y, z);
        leftWindow.rotation.y = Math.PI / 2;
        group.add(leftWindow);

        const leftFrame = this.createWindowFrame(windowWidth, windowHeight);
        leftFrame.position.set(-width / 2 - 0.12, y, z);
        leftFrame.rotation.y = Math.PI / 2;
        group.add(leftFrame);

        
        const rightWindow = leftWindow.clone();
        rightWindow.position.set(width / 2 + 0.1, y, z);
        rightWindow.rotation.y = -Math.PI / 2;
        group.add(rightWindow);

        const rightFrame = leftFrame.clone();
        rightFrame.position.set(width / 2 + 0.12, y, z);
        rightFrame.rotation.y = -Math.PI / 2;
        group.add(rightFrame);
      }
    }
  }

  private createWindowFrame(width: number, height: number): THREE.Group {
    const frameGroup = new THREE.Group();
    const frameMaterial = new THREE.MeshPhongMaterial({
      color: 0x2C2C2C,
      shininess: 30
    });
    const thickness = 0.1;
    const depth = 0.05;

    
    const borders = [
      { w: width + thickness * 2, h: thickness, x: 0, y: height / 2 },
      { w: width + thickness * 2, h: thickness, x: 0, y: -height / 2 },
      { w: thickness, h: height, x: -width / 2, y: 0 },
      { w: thickness, h: height, x: width / 2, y: 0 }
    ];

    borders.forEach(border => {
      const piece = new THREE.Mesh(
        new THREE.BoxGeometry(border.w, border.h, depth),
        frameMaterial
      );
      piece.position.set(border.x, border.y, 0);
      frameGroup.add(piece);
    });

    return frameGroup;
  }

  private addBuildingEntrance(group: THREE.Group, building: Building3D) {
    const [width, height, depth] = building.dimensions;

    
    const doorGeometry = new THREE.BoxGeometry(3, 4, 0.3);
    const doorMaterial = new THREE.MeshPhongMaterial({
      color: 0x8B4513,
      shininess: 50
    });
    const door = new THREE.Mesh(doorGeometry, doorMaterial);
    door.position.set(0, -height / 2 + 2, depth / 2 + 0.2);
    door.castShadow = true;
    group.add(door);

    
    const handleGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.8);
    const handleMaterial = new THREE.MeshPhongMaterial({
      color: 0xFFD700,
      shininess: 100
    });
    const handle = new THREE.Mesh(handleGeometry, handleMaterial);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(-0.8, -height / 2 + 2, depth / 2 + 0.4);
    group.add(handle);

    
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

    
    const light = new THREE.PointLight(0xFFE4B5, 0.8, 12);
    light.position.set(0, -height / 2 + 5.5, depth / 2 + 2.5);
    light.castShadow = true;
    group.add(light);
  }

  private addBuildingRoof(group: THREE.Group, building: Building3D) {
    const [width, height, depth] = building.dimensions;
    const roofY = height / 2;

    
    const roofGeometry = new THREE.BoxGeometry(width + 1, 0.5, depth + 1);
    const roofMaterial = new THREE.MeshPhongMaterial({
      color: 0x2C2C2C,
      shininess: 20
    });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.y = roofY + 0.25;
    roof.castShadow = true;
    roof.receiveShadow = true;
    group.add(roof);

    
    const parapetHeight = 1;
    const parapetMaterial = new THREE.MeshPhongMaterial({
      color: 0x3C3C3C,
      shininess: 30
    });

    const parapets = [
      { w: width + 1, d: 0.3, x: 0, z: depth / 2 + 0.5 },
      { w: width + 1, d: 0.3, x: 0, z: -depth / 2 - 0.5 },
      { w: 0.3, d: depth + 1, x: -width / 2 - 0.5, z: 0 },
      { w: 0.3, d: depth + 1, x: width / 2 + 0.5, z: 0 }
    ];

    parapets.forEach(p => {
      const parapet = new THREE.Mesh(
        new THREE.BoxGeometry(p.w, parapetHeight, p.d),
        parapetMaterial
      );
      parapet.position.set(p.x, roofY + parapetHeight / 2 + 0.5, p.z);
      parapet.castShadow = true;
      group.add(parapet);
    });

    
    const acMaterial = new THREE.MeshPhongMaterial({
      color: 0x808080,
      shininess: 50
    });

    const numACUnits = Math.min(Math.floor(width / 20), 3);
    for (let i = 0; i < numACUnits; i++) {
      const acUnit = new THREE.Mesh(
        new THREE.BoxGeometry(2, 1.5, 2),
        acMaterial
      );
      acUnit.position.set(
        -width / 3 + (i * width) / (numACUnits + 1),
        roofY + 1.5,
        -depth / 4
      );
      acUnit.castShadow = true;
      group.add(acUnit);

      
      const fan = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 0.8, 0.2, 16),
        new THREE.MeshPhongMaterial({ color: 0x404040, shininess: 70 })
      );
      fan.rotation.x = Math.PI / 2;
      fan.position.set(
        -width / 3 + (i * width) / (numACUnits + 1),
        roofY + 2.3,
        -depth / 4
      );
      group.add(fan);
    }

    
    if (building.type === 'academic' || building.id === 'main_academic_block') {
      const antennaGeometry = new THREE.CylinderGeometry(0.1, 0.1, 8);
      const antennaMaterial = new THREE.MeshPhongMaterial({
        color: 0x696969,
        shininess: 80
      });
      const antenna = new THREE.Mesh(antennaGeometry, antennaMaterial);
      antenna.position.set(width / 3, roofY + 5, depth / 3);
      antenna.castShadow = true;
      group.add(antenna);

      
      const topSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.3),
        antennaMaterial
      );
      topSphere.position.set(width / 3, roofY + 9, depth / 3);
      group.add(topSphere);
    }
  }

  private addBuildingLabel(group: THREE.Group, building: Building3D) {
    const [width, height, depth] = building.dimensions;
    
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    canvas.width = 512;
    canvas.height = 128;
    
    
    context.fillStyle = 'rgba(17, 24, 39, 0.9)';
    context.roundRect(0, 0, canvas.width, canvas.height, 10);
    context.fill();
    
    
    context.strokeStyle = 'rgba(99, 102, 241, 0.8)';
    context.lineWidth = 4;
    context.roundRect(0, 0, canvas.width, canvas.height, 10);
    context.stroke();
    
    
    context.fillStyle = '#FFFFFF';
    context.font = 'bold 48px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(building.name, canvas.width / 2, canvas.height / 2 - 10);
    
    
    context.font = '24px Arial';
    context.fillStyle = '#9CA3AF';
    context.fillText(building.type.toUpperCase(), canvas.width / 2, canvas.height / 2 + 30);
    
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(20, 5, 1);
    sprite.position.set(0, height / 2 + 8, 0);
    group.add(sprite);
  }

  private createSensorNodes() {
    SENSOR_LOCATIONS.forEach(sensor => {
      const sensorGroup = this.createSensorNode(sensor);
      this.sensors.set(sensor.id, sensorGroup);
      this.scene.add(sensorGroup);
    });
    
    
    this.enhanceSensorVisibility();
  }

  private createSensorNode(sensor: SensorLocation): THREE.Group {
    const group = new THREE.Group();
    
    
    const baseGeometry = new THREE.CylinderGeometry(2, 2.5, 0.5);
    const baseMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x1F2937,
      shininess: 60
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.25;
    base.receiveShadow = true;
    group.add(base);

    
    const poleGeometry = new THREE.CylinderGeometry(0.2, 0.25, 8);
    const poleMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x374151,
      shininess: 80,
      specular: 0x6B7280
    });
    const pole = new THREE.Mesh(poleGeometry, poleMaterial);
    pole.position.y = 4.5;
    pole.castShadow = true;
    group.add(pole);

    
    const housingGeometry = new THREE.BoxGeometry(3, 2, 2);
    const housingMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xF9FAFB,
      shininess: 40,
      transparent: true,
      opacity: 0.95
    });
    const housing = new THREE.Mesh(housingGeometry, housingMaterial);
    housing.position.y = 9;
    housing.castShadow = true;
    group.add(housing);

    
    const indicatorGeometry = new THREE.SphereGeometry(0.4);
    const indicatorMaterial = CAMPUS_MATERIALS.sensors[sensor.status].clone();
    indicatorMaterial.emissive = new THREE.Color(
      sensor.status === 'active' ? 0x064E3B :
      sensor.status === 'error' ? 0x7F1D1D : 0x000000
    );
    const indicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
    indicator.position.set(0, 10.2, 1.2);
    group.add(indicator);

    
    let iconGeometry: THREE.BufferGeometry;
    let iconColor = sensor.status === 'active' ? 0x3B82F6 : 0x6B7280;
    
    switch (sensor.type) {
      case 'air_quality':
        iconGeometry = new THREE.RingGeometry(0.3, 0.6, 16);
        iconColor = 0x7C3AED;
        break;
      case 'temperature':
        iconGeometry = new THREE.ConeGeometry(0.4, 1.2, 8);
        iconColor = 0xEF4444;
        break;
      case 'humidity':
        iconGeometry = new THREE.SphereGeometry(0.5, 12, 8);
        iconColor = 0x06B6D4;
        break;
      case 'noise':
        iconGeometry = new THREE.ConeGeometry(0.3, 0.8, 6);
        iconColor = 0xF59E0B;
        break;
      default: 
        iconGeometry = new THREE.OctahedronGeometry(0.6);
        iconColor = 0x10B981;
    }
    
    const iconMaterial = new THREE.MeshPhongMaterial({ 
      color: iconColor,
      shininess: 60,
      emissive: sensor.status === 'active' ? new THREE.Color(iconColor).multiplyScalar(0.1) : new THREE.Color(0x000000)
    });
    const icon = new THREE.Mesh(iconGeometry, iconMaterial);
    icon.position.set(0, 10.5, 0);
    group.add(icon);

    
    const antennaGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1.5);
    const antennaMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x374151,
      shininess: 100
    });
    const antenna = new THREE.Mesh(antennaGeometry, antennaMaterial);
    antenna.position.set(0, 11.5, 0);
    group.add(antenna);

    
    if (sensor.type === 'multi_sensor') {
      this.createHolographicDisplay(group);
    }

    
    group.position.set(...sensor.position);
    group.userData = { 
      id: sensor.id, 
      name: sensor.name, 
      type: sensor.type, 
      status: sensor.status 
    };

    return group;
  }

  private createHolographicDisplay(sensorGroup: THREE.Group) {
    
    for (let i = 0; i < 3; i++) {
      const ringGeometry = new THREE.RingGeometry(1.5 + i * 0.5, 1.7 + i * 0.5, 16);
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0x00FFFF,
        transparent: true,
        opacity: 0.3 - i * 0.1,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.position.y = 12 + i * 0.5;
      ring.rotation.x = Math.PI / 2;
      sensorGroup.add(ring);
    }

    
    for (let i = 0; i < 8; i++) {
      const particleGeometry = new THREE.SphereGeometry(0.1);
      const particleMaterial = new THREE.MeshBasicMaterial({
        color: 0x00FFFF,
        transparent: true,
        opacity: 0.8
      });
      const particle = new THREE.Mesh(particleGeometry, particleMaterial);
      const angle = (i / 8) * Math.PI * 2;
      particle.position.set(
        Math.cos(angle) * 2,
        12 + Math.sin(i) * 0.5,
        Math.sin(angle) * 2
      );
      sensorGroup.add(particle);
    }
  }

  public getSensorById(id: string): THREE.Group | undefined {
    return this.sensors.get(id);
  }

  public getBuildingById(id: string): THREE.Group | undefined {
    return this.buildings.get(id);
  }

  public updateSensorStatus(id: string, status: 'active' | 'inactive' | 'error') {
    const sensor = this.sensors.get(id);
    if (!sensor) return;

    
    const indicator = sensor.children.find(child => 
      child instanceof THREE.Mesh && child.geometry instanceof THREE.SphereGeometry
    ) as THREE.Mesh;
    
    if (indicator) {
      indicator.material = CAMPUS_MATERIALS.sensors[status];
    }

    
    sensor.userData.status = status;
  }

  public setSensorHover(id: string, isHovered: boolean) {
    const sensor = this.sensors.get(id);
    if (!sensor) return;

    if (isHovered) {
      
      sensor.scale.setScalar(1.2);
      
      
      const indicator = sensor.children.find(child => 
        child instanceof THREE.Mesh && child.geometry instanceof THREE.SphereGeometry
      ) as THREE.Mesh;
      
      if (indicator && indicator.material instanceof THREE.MeshPhongMaterial) {
        indicator.material.emissive.setHex(0x444444);
      }

      
      if (!sensor.userData.originalY) {
        sensor.userData.originalY = sensor.position.y;
      }
    } else {
      this.resetSensorHover(id);
    }
  }

  public resetSensorHover(id: string) {
    const sensor = this.sensors.get(id);
    if (!sensor) return;

    
    sensor.scale.setScalar(1);
    
    
    const indicator = sensor.children.find(child => 
      child instanceof THREE.Mesh && child.geometry instanceof THREE.SphereGeometry
    ) as THREE.Mesh;
    
    if (indicator && indicator.material instanceof THREE.MeshPhongMaterial) {
      indicator.material.emissive.setHex(0x000000);
    }
  }

  public animateSensors() {
    const time = Date.now() * 0.001;
    
    
    this.particleSystem.animate();
    
    this.sensors.forEach(sensor => {
      if (sensor.userData.status === 'active') {
        
        const indicator = sensor.children.find(child => 
          child instanceof THREE.Mesh && child.geometry instanceof THREE.SphereGeometry
        ) as THREE.Mesh;
        
        if (indicator) {
          const scale = 1 + Math.sin(time * 2 + sensor.position.x * 0.1) * 0.2;
          indicator.scale.setScalar(scale);
        }

        
        const icon = sensor.children.find(child => 
          child instanceof THREE.Mesh && 
          !(child.geometry instanceof THREE.CylinderGeometry) &&
          !(child.geometry instanceof THREE.BoxGeometry) &&
          !(child.geometry instanceof THREE.SphereGeometry)
        ) as THREE.Mesh;
        
        if (icon) {
          switch (sensor.userData.type) {
            case 'air_quality':
              icon.rotation.x = time * 0.3;
              icon.rotation.y = time * 0.5;
              break;
            case 'temperature':
              icon.rotation.y = time * 0.8;
              icon.scale.y = 1 + Math.sin(time * 3) * 0.1;
              break;
            case 'humidity':
              icon.rotation.y = time * 0.4;
              icon.scale.setScalar(1 + Math.sin(time * 2) * 0.05);
              break;
            case 'noise':
              icon.rotation.z = Math.sin(time * 4) * 0.2;
              break;
            default: 
              icon.rotation.x = time * 0.2;
              icon.rotation.y = time * 0.3;
              icon.rotation.z = time * 0.1;
          }
        }

        
        const breathingScale = 1 + Math.sin(time * 2 + sensor.position.x * 0.01) * 0.02;
        sensor.scale.setScalar(breathingScale);

        
        if (sensor.userData.type === 'multi_sensor') {
          this.animateDataRings(sensor, time);
          this.animateHolographicDisplay(sensor, time);
        }

        
        this.animateEnergyField(sensor, time);
      } else if (sensor.userData.status === 'error') {
        
        const indicator = sensor.children.find(child => 
          child instanceof THREE.Mesh && child.geometry instanceof THREE.SphereGeometry
        ) as THREE.Mesh;
        
        if (indicator) {
          const opacity = 0.3 + Math.abs(Math.sin(time * 4)) * 0.7;
          (indicator.material as THREE.MeshBasicMaterial).opacity = opacity;
        }
      }
    });
  }

  private animateDataRings(sensor: THREE.Group, time: number) {
    
    let dataRings = sensor.userData.dataRings as THREE.Mesh[] | undefined;
    
    if (!dataRings) {
      dataRings = [];
      for (let i = 0; i < 4; i++) {
        const ringGeometry = new THREE.RingGeometry(3 + i * 1.2, 3.3 + i * 1.2, 24);
        const ringMaterial = new THREE.MeshBasicMaterial({ 
          color: new THREE.Color().setHSL(0.5 + i * 0.1, 0.8, 0.6),
          transparent: true, 
          opacity: 0.4 - i * 0.08,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 1 + i * 0.5;
        sensor.add(ring);
        dataRings.push(ring);
      }
      sensor.userData.dataRings = dataRings;
    }

    
    dataRings.forEach((ring, index) => {
      
      ring.rotation.z = time * (0.3 + index * 0.15) * (index % 2 === 0 ? 1 : -1);
      
      
      const pulsePhase = time * 2 + index * Math.PI / 2;
      const scale = 1 + Math.sin(pulsePhase) * 0.15;
      ring.scale.setScalar(scale);
      
      
      const opacityBase = 0.4 - index * 0.08;
      const opacityWave = Math.sin(time * 1.8 + index * 0.5) * 0.3;
      (ring.material as THREE.MeshBasicMaterial).opacity = Math.max(0.1, opacityBase + opacityWave);
      
      
      const hue = (0.5 + index * 0.1 + time * 0.1) % 1;
      (ring.material as THREE.MeshBasicMaterial).color.setHSL(hue, 0.8, 0.6);
    });
  }

  private animateHolographicDisplay(sensor: THREE.Group, time: number) {
    
    sensor.children.forEach(child => {
      if (child instanceof THREE.Mesh && child.geometry instanceof THREE.RingGeometry) {
        
        child.position.y += Math.sin(time * 2 + child.position.y) * 0.01;
        
        
        child.rotation.z += 0.01;
        
        
        const material = child.material as THREE.MeshBasicMaterial;
        material.opacity = 0.3 + Math.sin(time * 3 + child.position.y) * 0.2;
      }
      
      
      if (child instanceof THREE.Mesh && child.geometry instanceof THREE.SphereGeometry && 
          (child.material as THREE.MeshBasicMaterial).color.getHex() === 0x00FFFF) {
        const angle = time * 0.5 + child.position.x * 0.1;
        const radius = 2 + Math.sin(time + child.position.z) * 0.5;
        child.position.x = Math.cos(angle) * radius;
        child.position.z = Math.sin(angle) * radius;
        child.position.y = 12 + Math.sin(time * 2 + angle) * 1;
      }
    });
  }

  private animateEnergyField(sensor: THREE.Group, time: number) {
    
    if (!sensor.userData.energyField && sensor.userData.status === 'active') {
      const fieldGeometry = new THREE.SphereGeometry(4, 16, 12);
      const fieldMaterial = new THREE.MeshBasicMaterial({
        color: 0x00FFAA,
        transparent: true,
        opacity: 0.1,
        wireframe: true,
        blending: THREE.AdditiveBlending
      });
      const energyField = new THREE.Mesh(fieldGeometry, fieldMaterial);
      energyField.position.y = 8;
      sensor.add(energyField);
      sensor.userData.energyField = energyField;
    }

    
    const energyField = sensor.userData.energyField as THREE.Mesh;
    if (energyField && sensor.userData.status === 'active') {
      energyField.rotation.x = time * 0.2;
      energyField.rotation.y = time * 0.3;
      
      const pulse = 1 + Math.sin(time * 4) * 0.2;
      energyField.scale.setScalar(pulse);
      
      const material = energyField.material as THREE.MeshBasicMaterial;
      material.opacity = 0.05 + Math.sin(time * 3) * 0.05;
    }
  }

  public dispose() {
    
    this.particleSystem.dispose();

    
    this.buildings.forEach(building => {
      building.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((mat: THREE.Material) => mat.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    });

    this.sensors.forEach(sensor => {
      sensor.traverse(child => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach(mat => mat.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    });

    if (this.ground) {
      this.ground.geometry.dispose();
      if (Array.isArray(this.ground.material)) {
        this.ground.material.forEach(mat => mat.dispose());
      } else {
        this.ground.material.dispose();
      }
    }

    this.originalBuildingMaterials.clear();
  }

  
  public toggleBuildingTransparency(enable: boolean) {
    this.buildingTransparencyEnabled = enable;
    
    this.buildings.forEach((buildingGroup, buildingId) => {
      buildingGroup.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const material = child.material as THREE.Material;
          
          if (enable) {
            
            const materialId = `${buildingId}_${child.uuid}`;
            if (!this.originalBuildingMaterials.has(materialId)) {
              this.originalBuildingMaterials.set(materialId, material.clone());
            }
            
            
            if (material instanceof THREE.MeshPhongMaterial || 
                material instanceof THREE.MeshLambertMaterial) {
              material.transparent = true;
              material.opacity = 0.3;
              material.depthWrite = false; 
              material.side = THREE.DoubleSide; 
            }
          } else {
            
            const materialId = `${buildingId}_${child.uuid}`;
            const originalMaterial = this.originalBuildingMaterials.get(materialId);
            
            if (originalMaterial) {
              if (material instanceof THREE.MeshPhongMaterial || 
                  material instanceof THREE.MeshLambertMaterial) {
                material.transparent = (originalMaterial as any).transparent || false;
                material.opacity = (originalMaterial as any).opacity || 1.0;
                material.depthWrite = true;
                material.side = THREE.FrontSide;
              }
            }
          }
          
          material.needsUpdate = true;
        }
      });
    });
  }

  
  public enhanceSensorVisibility() {
    this.sensors.forEach(sensorGroup => {
      sensorGroup.traverse(child => {
        if (child instanceof THREE.Mesh) {
          
          child.renderOrder = 999;
          
          
          const material = child.material as THREE.Material;
          if (material) {
            material.depthTest = true;
            material.depthWrite = true;
          }
        }
      });
    });
  }

  
  public setXRayMode(enabled: boolean) {
    this.sensors.forEach(sensorGroup => {
      sensorGroup.traverse(child => {
        if (child instanceof THREE.Mesh) {
          const material = child.material;
          
          if (enabled) {
            
            if (material instanceof THREE.MeshPhongMaterial || 
                material instanceof THREE.MeshBasicMaterial ||
                material instanceof THREE.MeshLambertMaterial) {
              (material as any).depthTest = false; 
              child.renderOrder = 1000; 
              
              
              if (material instanceof THREE.MeshPhongMaterial) {
                material.emissiveIntensity = 0.8;
              }
            }
          } else {
            
            if (material instanceof THREE.MeshPhongMaterial || 
                material instanceof THREE.MeshBasicMaterial ||
                material instanceof THREE.MeshLambertMaterial) {
              (material as any).depthTest = true;
              child.renderOrder = 0;
              
              if (material instanceof THREE.MeshPhongMaterial) {
                material.emissiveIntensity = 0.4;
              }
            }
          }
          
          material.needsUpdate = true;
        }
      });
    });
  }

  
  public isBuildingTransparencyEnabled(): boolean {
    return this.buildingTransparencyEnabled;
  }
}