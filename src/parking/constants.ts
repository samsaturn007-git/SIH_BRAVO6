





export const PARKING_SPOTS = [
  
  { id: 'A1', x: 100, y: 200, width: 100, height: 150, section: 'A' },
  { id: 'A2', x: 220, y: 200, width: 100, height: 150, section: 'A' },
  { id: 'A3', x: 340, y: 200, width: 100, height: 150, section: 'A' },
  { id: 'A4', x: 460, y: 200, width: 100, height: 150, section: 'A' },
  { id: 'A5', x: 580, y: 200, width: 100, height: 150, section: 'A' },
  
  { id: 'A6', x: 100, y: 370, width: 100, height: 150, section: 'B' },
  { id: 'A7', x: 220, y: 370, width: 100, height: 150, section: 'B' },
  { id: 'A8', x: 340, y: 370, width: 100, height: 150, section: 'B' },
  { id: 'A9', x: 460, y: 370, width: 100, height: 150, section: 'B' },
  { id: 'A10', x: 580, y: 370, width: 100, height: 150, section: 'B' }
];


export const SYSTEM_CONFIG = {
  TOTAL_SPOTS: 10,
  SECTIONS: ['A', 'B'],
  SPOTS_PER_SECTION: 5,
  UI_DIMENSIONS: {
    MIN_WIDTH: 200,
    MIN_HEIGHT: 160,
    EFFECTIVE_WIDTH: 320,
    EFFECTIVE_HEIGHT: 160
  },
  DETECTION_DIMENSIONS: {
    WIDTH: 140,
    HEIGHT: 75
  },
  CAMERA_FEED: {
    WIDTH: 900,
    HEIGHT: 600
  }
};