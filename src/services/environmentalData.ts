import { fetchEnvironmentalData, fetchRealAQI, fetchRealWeatherData } from './aqi';
import { LOCATION_COORDINATES } from '@/contexts/CityContext';

export interface RegionEnvironmentalData {
  region: string;
  timestamp: Date;
  aqi: {
    value: number;
    category: string;
    pollutants: {
      pm25: number;
      pm10: number;
      no2: number;
      so2: number;
      o3: number;
      co: number;
    };
    source: string;
  };
  weather: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    pressure: number;
    source: string;
  };
  co2: number;
  waterConsumption: number;
  healthScore: number;
  trend: 'improving' | 'stable' | 'worsening';
}

// Region-specific baseline data for realistic fallbacks
const REGION_BASELINES: Record<string, {
  aqiBase: number;
  co2Base: number;
  waterBase: number;
  tempBase: number;
  humidityBase: number;
  characteristics: string[];
}> = {
  'central-delhi': {
    aqiBase: 135,
    co2Base: 465,
    waterBase: 120,
    tempBase: 26,
    humidityBase: 58,
    characteristics: ['high-traffic', 'commercial', 'government']
  },
  'north-delhi': {
    aqiBase: 145,
    co2Base: 475,
    waterBase: 90,
    tempBase: 25,
    humidityBase: 55,
    characteristics: ['residential', 'industrial-mix', 'high-density']
  },
  'south-delhi': {
    aqiBase: 115,
    co2Base: 445,
    waterBase: 95,
    tempBase: 27,
    humidityBase: 52,
    characteristics: ['residential', 'green-cover', 'affluent']
  },
  'east-delhi': {
    aqiBase: 155,
    co2Base: 485,
    waterBase: 80,
    tempBase: 26,
    humidityBase: 60,
    characteristics: ['industrial', 'high-traffic', 'dense-population']
  },
  'west-delhi': {
    aqiBase: 130,
    co2Base: 460,
    waterBase: 85,
    tempBase: 26,
    humidityBase: 57,
    characteristics: ['mixed-use', 'commercial', 'residential']
  },
  'new-delhi': {
    aqiBase: 125,
    co2Base: 455,
    waterBase: 100,
    tempBase: 27,
    humidityBase: 55,
    characteristics: ['government', 'green-cover', 'planned']
  },
  'noida': {
    aqiBase: 140,
    co2Base: 470,
    waterBase: 110,
    tempBase: 26,
    humidityBase: 58,
    characteristics: ['it-hub', 'planned', 'commercial']
  },
  'greater-noida': {
    aqiBase: 135,
    co2Base: 465,
    waterBase: 105,
    tempBase: 27,
    humidityBase: 56,
    characteristics: ['planned', 'educational', 'developing']
  },
  'ghaziabad': {
    aqiBase: 150,
    co2Base: 480,
    waterBase: 75,
    tempBase: 26,
    humidityBase: 59,
    characteristics: ['industrial', 'high-density', 'pollution-hotspot']
  },
  'gurugram': {
    aqiBase: 145,
    co2Base: 475,
    waterBase: 115,
    tempBase: 27,
    humidityBase: 54,
    characteristics: ['corporate', 'high-rise', 'affluent']
  },
  'faridabad': {
    aqiBase: 155,
    co2Base: 485,
    waterBase: 70,
    tempBase: 27,
    humidityBase: 57,
    characteristics: ['industrial', 'manufacturing', 'pollution-hotspot']
  },
  'sonipat': {
    aqiBase: 125,
    co2Base: 455,
    waterBase: 65,
    tempBase: 25,
    humidityBase: 55,
    characteristics: ['agricultural', 'developing', 'low-density']
  },
  'meerut': {
    aqiBase: 135,
    co2Base: 465,
    waterBase: 60,
    tempBase: 26,
    humidityBase: 56,
    characteristics: ['industrial', 'agricultural', 'traditional']
  },
  'mayapuri': {
    aqiBase: 165,
    co2Base: 495,
    waterBase: 85,
    tempBase: 27,
    humidityBase: 55,
    characteristics: ['industrial', 'metal-recycling', 'heavy-pollution']
  },
  'naraina': {
    aqiBase: 160,
    co2Base: 490,
    waterBase: 88,
    tempBase: 27,
    humidityBase: 56,
    characteristics: ['industrial', 'manufacturing', 'high-pollution']
  },
  'bawana': {
    aqiBase: 170,
    co2Base: 500,
    waterBase: 82,
    tempBase: 26,
    humidityBase: 57,
    characteristics: ['industrial', 'power-plant', 'severe-pollution']
  },
  'narela': {
    aqiBase: 175,
    co2Base: 505,
    waterBase: 78,
    tempBase: 26,
    humidityBase: 58,
    characteristics: ['industrial', 'developing', 'severe-pollution']
  },
  'wazirpur': {
    aqiBase: 168,
    co2Base: 498,
    waterBase: 80,
    tempBase: 26,
    humidityBase: 57,
    characteristics: ['industrial', 'commercial', 'high-pollution']
  },
  'okhla-industrial': {
    aqiBase: 172,
    co2Base: 502,
    waterBase: 76,
    tempBase: 27,
    humidityBase: 56,
    characteristics: ['industrial', 'power-plant', 'severe-pollution']
  },
  'ghazipur-landfill': {
    aqiBase: 185,
    co2Base: 515,
    waterBase: 72,
    tempBase: 27,
    humidityBase: 60,
    characteristics: ['landfill', 'methane-emissions', 'hazardous']
  },
  'bhalswa': {
    aqiBase: 180,
    co2Base: 510,
    waterBase: 74,
    tempBase: 26,
    humidityBase: 59,
    characteristics: ['landfill', 'waste-processing', 'hazardous']
  },
  'okhla-landfill': {
    aqiBase: 182,
    co2Base: 512,
    waterBase: 73,
    tempBase: 27,
    humidityBase: 58,
    characteristics: ['landfill', 'waste-to-energy', 'hazardous']
  },
  'ring-road': {
    aqiBase: 148,
    co2Base: 478,
    waterBase: 92,
    tempBase: 26,
    humidityBase: 56,
    characteristics: ['traffic-corridor', 'high-vehicles', 'pollution-hotspot']
  },
  'outer-ring-road': {
    aqiBase: 152,
    co2Base: 482,
    waterBase: 88,
    tempBase: 26,
    humidityBase: 57,
    characteristics: ['traffic-corridor', 'commercial', 'high-pollution']
  },
  'nh-48': {
    aqiBase: 155,
    co2Base: 485,
    waterBase: 95,
    tempBase: 27,
    humidityBase: 55,
    characteristics: ['highway', 'heavy-vehicles', 'pollution-hotspot']
  },
  'dnd-flyway': {
    aqiBase: 145,
    co2Base: 475,
    waterBase: 98,
    tempBase: 26,
    humidityBase: 57,
    characteristics: ['expressway', 'high-speed', 'moderate-pollution']
  },
  'ito-ashram': {
    aqiBase: 150,
    co2Base: 480,
    waterBase: 90,
    tempBase: 26,
    humidityBase: 58,
    characteristics: ['traffic-corridor', 'congestion', 'high-pollution']
  },
  'dhaula-kuan-airport': {
    aqiBase: 143,
    co2Base: 473,
    waterBase: 100,
    tempBase: 26,
    humidityBase: 56,
    characteristics: ['airport-corridor', 'commercial', 'moderate-pollution']
  },
};

// Time-based variations
const getTimeBasedMultipliers = () => {
  const hour = new Date().getHours();
  const day = new Date().getDay();
  
  // Rush hour multipliers (7-9 AM, 5-7 PM)
  let trafficMultiplier = 1.0;
  if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
    trafficMultiplier = 1.3;
  } else if (hour >= 0 && hour <= 5) {
    trafficMultiplier = 0.7; // Night time reduction
  }
  
  // Weekend reduction
  const weekendMultiplier = (day === 0 || day === 6) ? 0.85 : 1.0;
  
  // Temperature variation by time of day
  let tempAdjustment = 0;
  if (hour >= 6 && hour <= 18) {
    tempAdjustment = Math.sin((hour - 6) * Math.PI / 12) * 5; // Peak at noon
  } else {
    tempAdjustment = -2 - Math.random() * 3; // Cooler at night
  }
  
  return { trafficMultiplier, weekendMultiplier, tempAdjustment };
};

// Seasonal adjustments for Delhi NCR
const getSeasonalAdjustments = () => {
  const month = new Date().getMonth();
  
  // Delhi has distinct seasons
  // Winter (Nov-Feb): High pollution, cooler
  // Spring (Mar-May): Moderate pollution, warming
  // Monsoon (Jun-Sep): Lower pollution, humid
  // Autumn (Oct): Rising pollution
  
  let aqiMultiplier = 1.0;
  let tempAdjustment = 0;
  let humidityAdjustment = 0;
  
  if (month >= 10 || month <= 1) { // Winter
    aqiMultiplier = 1.4; // Severe pollution in winter
    tempAdjustment = -5;
    humidityAdjustment = -10;
  } else if (month >= 2 && month <= 4) { // Spring/Summer
    aqiMultiplier = 1.1;
    tempAdjustment = 5;
    humidityAdjustment = -15;
  } else if (month >= 5 && month <= 8) { // Monsoon
    aqiMultiplier = 0.7; // Rain clears pollution
    tempAdjustment = 2;
    humidityAdjustment = 20;
  } else { // Autumn
    aqiMultiplier = 1.2; // Pollution starts rising
    tempAdjustment = 0;
    humidityAdjustment = 0;
  }
  
  return { aqiMultiplier, tempAdjustment, humidityAdjustment };
};

export const fetchRegionEnvironmentalData = async (
  regionId: string
): Promise<RegionEnvironmentalData> => {
  const baseline = REGION_BASELINES[regionId] || REGION_BASELINES['central-delhi'];
  const coords = LOCATION_COORDINATES[regionId] || LOCATION_COORDINATES['central-delhi'];
  
  const { trafficMultiplier, weekendMultiplier, tempAdjustment: timeTemp } = getTimeBasedMultipliers();
  const { aqiMultiplier, tempAdjustment: seasonTemp, humidityAdjustment } = getSeasonalAdjustments();
  
  // Try to fetch real data
  let aqiData;
  let weatherData;
  
  try {
    [aqiData, weatherData] = await Promise.all([
      fetchRealAQI(coords.lat, coords.lng),
      fetchRealWeatherData(coords.lat, coords.lng)
    ]);
  } catch (error) {
    console.warn('Failed to fetch real data, using enhanced fallback:', error);
  }
  
  // Calculate final values with realistic variations
  const finalAqi = aqiData?.aqi || Math.round(
    baseline.aqiBase * aqiMultiplier * trafficMultiplier * weekendMultiplier + 
    (Math.random() * 20 - 10)
  );
  
  const finalTemp = weatherData?.temperature || 
    baseline.tempBase + timeTemp + seasonTemp + (Math.random() * 2 - 1);
  
  const finalHumidity = weatherData?.humidity || Math.max(20, Math.min(95,
    baseline.humidityBase + humidityAdjustment - (timeTemp * 0.8) + (Math.random() * 10 - 5)
  ));
  
  const finalWindSpeed = weatherData?.windSpeed || 
    5 + Math.random() * 10 + (trafficMultiplier > 1 ? -2 : 0);
  
  // Calculate health score (inverse of pollution)
  const healthScore = Math.max(0, Math.min(100, 100 - (finalAqi / 5)));
  
  // Determine trend
  let trend: 'improving' | 'stable' | 'worsening' = 'stable';
  const hour = new Date().getHours();
  if ((hour >= 6 && hour <= 11) || (hour >= 15 && hour <= 20)) {
    trend = 'worsening';
  } else if (hour >= 0 && hour <= 5) {
    trend = 'improving';
  }
  
  return {
    region: regionId,
    timestamp: new Date(),
    aqi: {
      value: Math.max(0, Math.min(500, finalAqi)),
      category: getAqiCategory(finalAqi),
      pollutants: aqiData?.pollutants || {
        pm25: Math.round(finalAqi * 0.6 + Math.random() * 10),
        pm10: Math.round(finalAqi * 0.9 + Math.random() * 15),
        no2: Math.round(finalAqi * 0.5 + Math.random() * 12),
        so2: Math.round(finalAqi * 0.4 + Math.random() * 8),
        o3: Math.round(finalAqi * 0.45 + Math.random() * 10),
        co: Math.round((0.5 + finalAqi / 100) * 10) / 10
      },
      source: aqiData?.source || 'realistic-simulation'
    },
    weather: {
      temperature: Math.round(finalTemp * 10) / 10,
      humidity: Math.round(finalHumidity),
      windSpeed: Math.round(finalWindSpeed * 10) / 10,
      pressure: 1013 + Math.random() * 20 - 10,
      source: weatherData?.source || 'realistic-simulation'
    },
    co2: Math.round(baseline.co2Base * trafficMultiplier * weekendMultiplier + (Math.random() * 30 - 15)),
    waterConsumption: Math.round(baseline.waterBase + (Math.random() * 20 - 10)),
    healthScore: Math.round(healthScore),
    trend
  };
};

const getAqiCategory = (aqi: number): string => {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 150) return 'Moderate';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
};
