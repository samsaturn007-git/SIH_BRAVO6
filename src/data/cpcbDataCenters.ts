// CPCB Data Centers in Delhi-NCR Region
export interface CPCBDataCenter {
  id: string;
  name: string;
  location: string;
  position: { lat: number; lng: number };
  district: string;
  status: 'active' | 'offline' | 'maintenance';
  type: 'industrial' | 'residential' | 'traffic' | 'mixed';
  pollutants: string[];
  coverageRadius: number; // in meters
  lastUpdate?: Date;
  stationCode: string;
}

// Real CPCB monitoring stations in Delhi-NCR
export const CPCB_DATA_CENTERS: CPCBDataCenter[] = [
  // Delhi Stations
  {
    id: 'DL001',
    name: 'Anand Vihar',
    location: 'Anand Vihar ISBT, Delhi',
    position: { lat: 28.6469, lng: 77.3166 },
    district: 'East Delhi',
    status: 'active',
    type: 'traffic',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'DL-AV-01'
  },
  {
    id: 'DL002',
    name: 'ITO',
    location: 'Income Tax Office, Delhi',
    position: { lat: 28.6282, lng: 77.2422 },
    district: 'Central Delhi',
    status: 'active',
    type: 'traffic',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'DL-ITO-02'
  },
  {
    id: 'DL003',
    name: 'R.K. Puram',
    location: 'R.K. Puram, Delhi',
    position: { lat: 28.5638, lng: 77.1836 },
    district: 'South Delhi',
    status: 'active',
    type: 'residential',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'DL-RKP-03'
  },
  {
    id: 'DL004',
    name: 'Punjabi Bagh',
    location: 'Punjabi Bagh, Delhi',
    position: { lat: 28.6742, lng: 77.1311 },
    district: 'West Delhi',
    status: 'active',
    type: 'residential',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'DL-PB-04'
  },
  {
    id: 'DL005',
    name: 'Dwarka',
    location: 'Dwarka Sector 8, Delhi',
    position: { lat: 28.5706, lng: 77.0593 },
    district: 'South West Delhi',
    status: 'active',
    type: 'residential',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3500,
    stationCode: 'DL-DW-05'
  },
  {
    id: 'DL006',
    name: 'Rohini',
    location: 'Rohini Sector 16, Delhi',
    position: { lat: 28.7472, lng: 77.1071 },
    district: 'North West Delhi',
    status: 'active',
    type: 'residential',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'DL-RH-06'
  },
  {
    id: 'DL007',
    name: 'Vivek Vihar',
    location: 'Vivek Vihar, Delhi',
    position: { lat: 28.6725, lng: 77.3156 },
    district: 'East Delhi',
    status: 'active',
    type: 'residential',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'DL-VV-07'
  },
  {
    id: 'DL008',
    name: 'Najafgarh',
    location: 'Najafgarh, Delhi',
    position: { lat: 28.6092, lng: 76.9798 },
    district: 'South West Delhi',
    status: 'active',
    type: 'mixed',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'DL-NJ-08'
  },
  {
    id: 'DL009',
    name: 'Jahangirpuri',
    location: 'Jahangirpuri, Delhi',
    position: { lat: 28.7296, lng: 77.1640 },
    district: 'North West Delhi',
    status: 'active',
    type: 'residential',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'DL-JP-09'
  },
  {
    id: 'DL010',
    name: 'Narela',
    location: 'Narela, Delhi',
    position: { lat: 28.8522, lng: 77.0934 },
    district: 'North Delhi',
    status: 'active',
    type: 'industrial',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3500,
    stationCode: 'DL-NR-10'
  },
  {
    id: 'DL011',
    name: 'Bawana',
    location: 'Bawana Industrial Area, Delhi',
    position: { lat: 28.7952, lng: 77.0382 },
    district: 'North West Delhi',
    status: 'active',
    type: 'industrial',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 4000,
    stationCode: 'DL-BW-11'
  },
  {
    id: 'DL012',
    name: 'Mundka',
    location: 'Mundka, Delhi',
    position: { lat: 28.6835, lng: 77.0277 },
    district: 'West Delhi',
    status: 'active',
    type: 'industrial',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3500,
    stationCode: 'DL-MK-12'
  },
  {
    id: 'DL013',
    name: 'Wazirpur',
    location: 'Wazirpur Industrial Area, Delhi',
    position: { lat: 28.7037, lng: 77.1641 },
    district: 'North Delhi',
    status: 'active',
    type: 'industrial',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3500,
    stationCode: 'DL-WZ-13'
  },
  
  // Gurugram Stations
  {
    id: 'GR001',
    name: 'Sector 51',
    location: 'Sector 51, Gurugram',
    position: { lat: 28.4394, lng: 77.0696 },
    district: 'Gurugram',
    status: 'active',
    type: 'residential',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'GR-S51-01'
  },
  {
    id: 'GR002',
    name: 'Teri Gram',
    location: 'Teri Gram, Gurugram',
    position: { lat: 28.4198, lng: 77.0342 },
    district: 'Gurugram',
    status: 'active',
    type: 'mixed',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'GR-TG-02'
  },
  {
    id: 'GR003',
    name: 'Vikas Sadan',
    location: 'Vikas Sadan, Gurugram',
    position: { lat: 28.4519, lng: 77.0267 },
    district: 'Gurugram',
    status: 'active',
    type: 'traffic',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'GR-VS-03'
  },
  
  // Noida Stations
  {
    id: 'ND001',
    name: 'Sector 62',
    location: 'Sector 62, Noida',
    position: { lat: 28.6271, lng: 77.3665 },
    district: 'Gautam Buddha Nagar',
    status: 'active',
    type: 'mixed',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'ND-S62-01'
  },
  {
    id: 'ND002',
    name: 'Sector 125',
    location: 'Sector 125, Noida',
    position: { lat: 28.5437, lng: 77.3267 },
    district: 'Gautam Buddha Nagar',
    status: 'active',
    type: 'residential',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'ND-S125-02'
  },
  {
    id: 'ND003',
    name: 'Knowledge Park III',
    location: 'Knowledge Park III, Greater Noida',
    position: { lat: 28.4744, lng: 77.4860 },
    district: 'Gautam Buddha Nagar',
    status: 'active',
    type: 'industrial',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3500,
    stationCode: 'ND-KP3-03'
  },
  
  // Ghaziabad Stations
  {
    id: 'GZ001',
    name: 'Vasundhara',
    location: 'Vasundhara, Ghaziabad',
    position: { lat: 28.6605, lng: 77.3595 },
    district: 'Ghaziabad',
    status: 'active',
    type: 'residential',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'GZ-VS-01'
  },
  {
    id: 'GZ002',
    name: 'Indirapuram',
    location: 'Indirapuram, Ghaziabad',
    position: { lat: 28.6410, lng: 77.3760 },
    district: 'Ghaziabad',
    status: 'active',
    type: 'residential',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'GZ-IP-02'
  },
  {
    id: 'GZ003',
    name: 'Loni',
    location: 'Loni, Ghaziabad',
    position: { lat: 28.7523, lng: 77.2897 },
    district: 'Ghaziabad',
    status: 'active',
    type: 'mixed',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'GZ-LN-03'
  },
  
  // Faridabad Stations
  {
    id: 'FR001',
    name: 'Sector 16A',
    location: 'Sector 16A, Faridabad',
    position: { lat: 28.4089, lng: 77.3178 },
    district: 'Faridabad',
    status: 'active',
    type: 'residential',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'FR-S16-01'
  },
  {
    id: 'FR002',
    name: 'Sector 30',
    location: 'Sector 30, Faridabad',
    position: { lat: 28.4334, lng: 77.3167 },
    district: 'Faridabad',
    status: 'active',
    type: 'mixed',
    pollutants: ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'],
    coverageRadius: 3000,
    stationCode: 'FR-S30-02'
  }
];

// Delhi-NCR boundary for map centering
export const DELHI_NCR_CENTER = { lat: 28.6139, lng: 77.2090 };
export const DELHI_NCR_BOUNDS = {
  north: 28.9,
  south: 28.3,
  east: 77.5,
  west: 76.8
};
