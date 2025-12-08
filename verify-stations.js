// Quick verification script to check station data
import { CPCB_DATA_CENTERS } from './src/data/cpcbDataCenters.ts';

console.log('\n=== Station Verification Report ===\n');
console.log(`Total Stations Configured: ${CPCB_DATA_CENTERS.length}`);

// Count by state
const byState = CPCB_DATA_CENTERS.reduce((acc, station) => {
  // Determine state from ID prefix
  let state = 'Unknown';
  if (station.id.startsWith('DL')) state = 'Delhi';
  else if (station.id.startsWith('CH')) state = 'Chandigarh';
  else if (station.id.startsWith('HR')) state = 'Haryana';
  else if (station.id.startsWith('PB')) state = 'Punjab';
  else if (station.id.startsWith('GR')) state = 'Gurugram';
  else if (station.id.startsWith('ND')) state = 'Noida';
  else if (station.id.startsWith('GZ')) state = 'Ghaziabad';
  else if (station.id.startsWith('FR')) state = 'Faridabad';
  
  acc[state] = (acc[state] || 0) + 1;
  return acc;
}, {});

console.log('\nStations by Region:');
Object.entries(byState).forEach(([state, count]) => {
  console.log(`  ${state}: ${count}`);
});

// Count by type
const byType = CPCB_DATA_CENTERS.reduce((acc, station) => {
  acc[station.type] = (acc[station.type] || 0) + 1;
  return acc;
}, {});

console.log('\nStations by Type:');
Object.entries(byType).forEach(([type, count]) => {
  console.log(`  ${type}: ${count}`);
});

// Check for duplicate IDs
const ids = CPCB_DATA_CENTERS.map(s => s.id);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length > 0) {
  console.log('\n⚠️  Duplicate IDs found:', duplicates);
} else {
  console.log('\n✅ No duplicate IDs found');
}

// Check for missing coordinates
const missingCoords = CPCB_DATA_CENTERS.filter(s => 
  !s.position.lat || !s.position.lng || 
  s.position.lat === 0 || s.position.lng === 0
);
if (missingCoords.length > 0) {
  console.log('\n⚠️  Stations with missing coordinates:', missingCoords.map(s => s.name));
} else {
  console.log('✅ All stations have valid coordinates');
}

// Sample stations from each region
console.log('\nSample Stations (one from each major region):');
const regions = ['DL', 'CH', 'HR', 'PB'];
regions.forEach(prefix => {
  const sample = CPCB_DATA_CENTERS.find(s => s.id.startsWith(prefix));
  if (sample) {
    console.log(`  ${sample.id}: ${sample.name} (${sample.district})`);
  }
});

console.log('\n=== Verification Complete ===\n');
