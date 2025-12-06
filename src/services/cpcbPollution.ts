import { CPCB_DATA_CENTERS, CPCBDataCenter } from '@/data/cpcbDataCenters';
import { fetchRealAQI } from './aqi';

export interface PollutantReading {
  pollutant: string;
  value: number;
  unit: string;
  timestamp: Date;
  status: 'good' | 'moderate' | 'poor' | 'very_poor' | 'severe';
}

export interface DataCenterReading {
  center: CPCBDataCenter;
  aqi: number;
  category: string;
  pollutants: {
    pm25: number;
    pm10: number;
    no2: number;
    so2: number;
    o3: number;
    co: number;
  };
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  timestamp: Date;
  trend: 'improving' | 'stable' | 'worsening';
}

export interface HistoricalData {
  timestamp: Date;
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  o3: number;
  co: number;
}

// Simulated real-time pollution data for each CPCB station
export const fetchDataCenterReading = async (
  centerId: string
): Promise<DataCenterReading> => {
  const center = CPCB_DATA_CENTERS.find(c => c.id === centerId);
  if (!center) {
    throw new Error(`Data center ${centerId} not found`);
  }

  // Base AQI values for different districts/types
  const baseAQI: Record<string, number> = {
    'industrial': 150,
    'traffic': 180,
    'residential': 120,
    'mixed': 140
  };

  // Time-based variations (worse during rush hours)
  const hour = new Date().getHours();
  const rushHourMultiplier = (hour >= 7 && hour <= 10) || (hour >= 17 && hour <= 20) ? 1.3 : 1.0;
  
  // Random variation
  const variation = Math.random() * 40 - 20;
  
  const baseValue = baseAQI[center.type] || 130;
  const aqi = Math.max(50, Math.min(400, Math.round(baseValue * rushHourMultiplier + variation)));

  // Calculate pollutants based on AQI
  const pm25 = Math.round(aqi * 0.6 + Math.random() * 20);
  const pm10 = Math.round(aqi * 0.8 + Math.random() * 30);
  const no2 = Math.round(30 + (aqi / 3) + Math.random() * 20);
  const so2 = Math.round(15 + (aqi / 4) + Math.random() * 15);
  const o3 = Math.round(40 + (aqi / 5) + Math.random() * 15);
  const co = Math.round(0.5 + (aqi / 100) + Math.random() * 0.5);

  // Determine category
  let category = 'Good';
  if (aqi > 300) category = 'Hazardous';
  else if (aqi > 200) category = 'Very Unhealthy';
  else if (aqi > 150) category = 'Unhealthy';
  else if (aqi > 100) category = 'Moderate';
  else if (aqi > 50) category = 'Satisfactory';

  // Determine trend based on time and type
  let trend: 'improving' | 'stable' | 'worsening' = 'stable';
  if (hour >= 6 && hour <= 11) trend = 'worsening';
  else if (hour >= 15 && hour <= 21) trend = 'worsening';
  else if (hour >= 0 && hour <= 5) trend = 'improving';

  return {
    center,
    aqi,
    category,
    pollutants: { pm25, pm10, no2, so2, o3, co },
    temperature: 25 + Math.random() * 10,
    humidity: 50 + Math.random() * 30,
    windSpeed: 5 + Math.random() * 15,
    windDirection: Math.random() * 360,
    timestamp: new Date(),
    trend
  };
};

// Fetch all data centers' readings
export const fetchAllDataCenters = async (): Promise<DataCenterReading[]> => {
  const readings = await Promise.all(
    CPCB_DATA_CENTERS.map(center => fetchDataCenterReading(center.id))
  );
  return readings;
};

// Fetch historical data for a specific center
export const fetchHistoricalData = async (
  centerId: string,
  hours: number = 24
): Promise<HistoricalData[]> => {
  const center = CPCB_DATA_CENTERS.find(c => c.id === centerId);
  if (!center) {
    throw new Error(`Data center ${centerId} not found`);
  }

  const data: HistoricalData[] = [];
  const now = new Date();

  for (let i = hours - 1; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);
    const hour = timestamp.getHours();
    
    // Base pollution varies by time of day
    const baseAQI = center.type === 'industrial' ? 150 :
                    center.type === 'traffic' ? 180 :
                    center.type === 'residential' ? 120 : 140;
    
    const rushHourMultiplier = (hour >= 7 && hour <= 10) || (hour >= 17 && hour <= 20) ? 1.4 : 1.0;
    const nighttimeReduction = (hour >= 0 && hour <= 5) ? 0.7 : 1.0;
    
    const aqi = Math.round(baseAQI * rushHourMultiplier * nighttimeReduction + (Math.random() * 30 - 15));
    
    data.push({
      timestamp,
      aqi: Math.max(30, Math.min(400, aqi)),
      pm25: Math.round(aqi * 0.6),
      pm10: Math.round(aqi * 0.8),
      no2: Math.round(30 + aqi / 3),
      so2: Math.round(15 + aqi / 4),
      o3: Math.round(40 + aqi / 5),
      co: Math.round((0.5 + aqi / 100) * 10) / 10
    });
  }

  return data;
};

// Get pollution severity based on AQI
export const getPollutionSeverity = (aqi: number): {
  level: string;
  color: string;
  textColor: string;
  description: string;
} => {
  if (aqi <= 50) {
    return {
      level: 'Good',
      color: '#00E400',
      textColor: '#FFFFFF',
      description: 'Air quality is satisfactory, and air pollution poses little or no risk.'
    };
  } else if (aqi <= 100) {
    return {
      level: 'Moderate',
      color: '#FFFF00',
      textColor: '#000000',
      description: 'Air quality is acceptable. However, there may be a risk for some people.'
    };
  } else if (aqi <= 150) {
    return {
      level: 'Unhealthy for Sensitive Groups',
      color: '#FF7E00',
      textColor: '#FFFFFF',
      description: 'Members of sensitive groups may experience health effects.'
    };
  } else if (aqi <= 200) {
    return {
      level: 'Unhealthy',
      color: '#FF0000',
      textColor: '#FFFFFF',
      description: 'Everyone may begin to experience health effects.'
    };
  } else if (aqi <= 300) {
    return {
      level: 'Very Unhealthy',
      color: '#8F3F97',
      textColor: '#FFFFFF',
      description: 'Health alert: everyone may experience more serious health effects.'
    };
  } else {
    return {
      level: 'Hazardous',
      color: '#7E0023',
      textColor: '#FFFFFF',
      description: 'Health warnings of emergency conditions. The entire population is likely affected.'
    };
  }
};

// Filter data centers by criteria
export const filterDataCenters = (
  centers: DataCenterReading[],
  filters: {
    minAQI?: number;
    maxAQI?: number;
    status?: 'active' | 'offline' | 'maintenance';
    type?: string;
    district?: string;
  }
): DataCenterReading[] => {
  return centers.filter(reading => {
    if (filters.minAQI !== undefined && reading.aqi < filters.minAQI) return false;
    if (filters.maxAQI !== undefined && reading.aqi > filters.maxAQI) return false;
    if (filters.status && reading.center.status !== filters.status) return false;
    if (filters.type && reading.center.type !== filters.type) return false;
    if (filters.district && reading.center.district !== filters.district) return false;
    return true;
  });
};
