import { CPCB_DATA_CENTERS, CPCBDataCenter } from '@/data/cpcbDataCenters';
import { fetchRealAQI, calculateAQIFromPM25, calculateAQIFromPM10, calculatePM25FromAQI } from './aqi';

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

export interface ZoneAQIData {
  zone: string;
  aqi: number;
  category: string;
  stationCount: number;
  avgPM25: number;
  avgPM10: number;
  avgNO2: number;
  stations: DataCenterReading[];
  timestamp: Date;
}

// Fetch real-time pollution data for each CPCB station
export const fetchDataCenterReading = async (
  centerId: string
): Promise<DataCenterReading> => {
  const center = CPCB_DATA_CENTERS.find(c => c.id === centerId);
  if (!center) {
    throw new Error(`Data center ${centerId} not found`);
  }

  // Try to fetch real data from Google Air Quality API first
  try {
    const realData = await fetchRealAQI(center.position.lat, center.position.lng);
    
    console.log(`📍 ${center.name} - Fetched data from ${realData.source}:`, realData);
    
    if (realData && (realData.source === 'google' || realData.source === 'waqi' || realData.source === 'openweather')) {
      // Extract pollutants from Google API response (try multiple naming conventions)
      const pm25 = realData.pollutants['pm25'] || realData.pollutants['pm2_5'] || realData.pollutants['usPm25'] || 0;
      const pm10 = realData.pollutants['pm10'] || realData.pollutants['usPm10'] || 0;
      const no2 = realData.pollutants['no2'] || realData.pollutants['usNo2'] || 0;
      const so2 = realData.pollutants['so2'] || realData.pollutants['usSo2'] || 0;
      const o3 = realData.pollutants['o3'] || realData.pollutants['usO3'] || 0;
      const co = realData.pollutants['co'] || realData.pollutants['usCo'] || 0;

      // Calculate proper AQI from PM2.5 if available
      let aqi = realData.aqi;
      if (pm25 > 0 && !aqi) {
        aqi = calculateAQIFromPM25(pm25);
      }

      // Determine category
      let category = realData.category || 'Good';
      if (aqi > 300) category = 'Hazardous';
      else if (aqi > 200) category = 'Very Unhealthy';
      else if (aqi > 150) category = 'Unhealthy';
      else if (aqi > 100) category = 'Moderate';
      else if (aqi > 50) category = 'Satisfactory';

      // Determine trend based on time
      const hour = new Date().getHours();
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
    }
  } catch (error) {
    console.warn(`Failed to fetch real data for ${center.name}, using fallback`, error);
  }

  // Fallback to simulated data if real data fetch fails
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
  const aqi = Math.max(50, Math.min(500, Math.round(baseValue * rushHourMultiplier + variation)));

  // Calculate pollutants from AQI using proper conversion formulas
  const pm25 = calculatePM25FromAQI(aqi);  // Use proper EPA/CPCB conversion
  const pm10 = Math.round(pm25 * 1.5 + Math.random() * 20); // PM10 is typically 1.5x PM2.5
  const no2 = Math.round(30 + (aqi / 3) + Math.random() * 20);
  const so2 = Math.round(15 + (aqi / 4) + Math.random() * 15);
  const o3 = Math.round(40 + (aqi / 5) + Math.random() * 15);
  const co = Math.round((0.5 + (aqi / 100)) * 10) / 10;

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
  // Try to fetch real CPCB RSS feed first. If that fails (network/CORS),
  // optionally fall back to a configured backup API (e.g. Google) and
  // finally fall back to the simulated data generator.
  const CPCB_RSS_URL = 'https://airquality.cpcb.gov.in/caaqms/rss_feed';
  const BACKUP_API = import.meta.env.VITE_AIR_QUALITY_BACKUP_API || '';
  const FETCH_TIMEOUT = 3000; // 3 seconds timeout

  // Helper: fetch with timeout
  const fetchWithTimeout = async (url: string, options: RequestInit = {}, timeout = FETCH_TIMEOUT) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  };

  // Helper: parse CPCB RSS XML into station data
  const parseCPCBXML = (xmlText: string) => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(xmlText, 'application/xml');
      const stations = Array.from(doc.querySelectorAll('Station'));
      
      return stations.map(station => {
        const stationId = station.getAttribute('id') || '';
        const lastupdate = station.getAttribute('lastupdate') || '';
        const latitude = parseFloat(station.getAttribute('latitude') || '0');
        const longitude = parseFloat(station.getAttribute('longitude') || '0');
        
        // Extract pollutant indices (these are AQI sub-indices, not concentrations)
        const pollutantElements = Array.from(station.querySelectorAll('Pollutant_Index'));
        const pollutants: Record<string, { avg: number; hourly: number }> = {};
        
        pollutantElements.forEach(elem => {
          const id = elem.getAttribute('id') || '';
          const avg = parseFloat(elem.getAttribute('Avg') || '0');
          const hourly = parseFloat(elem.getAttribute('Hourly_sub_index') || '0');
          pollutants[id.toLowerCase()] = { avg, hourly };
        });
        
        // Extract overall AQI
        const aqiElement = station.querySelector('Air_Quality_Index');
        const overallAQI = parseFloat(aqiElement?.getAttribute('Value') || '0');
        const predominantParam = aqiElement?.getAttribute('Predominant_Parameter') || '';
        
        return {
          stationId,
          lastupdate,
          latitude,
          longitude,
          pollutants,
          overallAQI,
          predominantParam
        };
      });
    } catch (e) {
      console.error('Failed to parse CPCB XML:', e);
      return [];
    }
  };

  // Attempt CPCB RSS fetch
  try {
    console.log('Attempting CPCB RSS fetch...');
    const resp = await fetchWithTimeout(CPCB_RSS_URL, { headers: { accept: 'application/xml' } });
    if (resp.ok) {
      console.log('CPCB RSS fetch successful');
      const xml = await resp.text();
      const stations = parseCPCBXML(xml);
      
      console.log('📡 Fetched CPCB stations:', stations.length);

      // Map CPCB stations to data centers by name or coordinates
      const mapped = CPCB_DATA_CENTERS.map(center => {
        const match = stations.find(station => {
          // Match by name (e.g., "Rohini, Delhi - DPCC" contains "Rohini")
          const nameMatch = station.stationId.toLowerCase().includes(center.name.toLowerCase());
          
          // Match by coordinates (within ~1km radius)
          const latDiff = Math.abs(station.latitude - center.position.lat);
          const lngDiff = Math.abs(station.longitude - center.position.lng);
          const coordMatch = latDiff < 0.01 && lngDiff < 0.01;
          
          return nameMatch || coordMatch;
        });

        if (match) {
          console.log(`✅ Matched ${center.name} with CPCB station: ${match.stationId}`);
          
          // Extract pollutant values (CPCB returns AQI sub-indices)
          // Use hourly sub-index for most accurate current reading
          const pm25AQI = match.pollutants['pm2.5']?.hourly || match.pollutants['pm2.5']?.avg || 0;
          const pm10AQI = match.pollutants['pm10']?.hourly || match.pollutants['pm10']?.avg || 0;
          const no2AQI = match.pollutants['no2']?.hourly || match.pollutants['no2']?.avg || 0;
          const so2AQI = match.pollutants['so2']?.hourly || match.pollutants['so2']?.avg || 0;
          const o3AQI = match.pollutants['ozone']?.hourly || match.pollutants['ozone']?.avg || 0;
          const coAQI = match.pollutants['co']?.hourly || match.pollutants['co']?.avg || 0;
          
          // Convert AQI sub-indices back to actual pollutant concentrations
          const pm25 = calculatePM25FromAQI(pm25AQI);
          const pm10 = pm10AQI > 0 ? (pm10AQI / 200) * 150 : pm25 * 1.5; // Convert PM10 AQI to μg/m³
          const no2 = no2AQI > 0 ? (no2AQI / 100) * 53 : 0; // Convert NO2 AQI to ppb
          const so2 = so2AQI > 0 ? (so2AQI / 100) * 35 : 0; // Convert SO2 AQI to ppb
          const o3 = o3AQI > 0 ? (o3AQI / 100) * 54 : 0; // Convert O3 AQI to ppb
          const co = coAQI > 0 ? (coAQI / 100) * 4.4 : 0; // Convert CO AQI to ppm
          
          // Use overall AQI from CPCB
          const aqi = match.overallAQI;
          
          // Determine category
          let category = 'Good';
          if (aqi > 300) category = 'Hazardous';
          else if (aqi > 200) category = 'Very Unhealthy';
          else if (aqi > 150) category = 'Unhealthy';
          else if (aqi > 100) category = 'Moderate';
          else if (aqi > 50) category = 'Satisfactory';
          
          // Determine trend based on time
          const hour = new Date().getHours();
          let trend: 'improving' | 'stable' | 'worsening' = 'stable';
          if (hour >= 6 && hour <= 11) trend = 'worsening';
          else if (hour >= 15 && hour <= 21) trend = 'worsening';
          else if (hour >= 0 && hour <= 5) trend = 'improving';
          
          return {
            center,
            aqi: Math.round(aqi),
            category,
            pollutants: {
              pm25: Math.round(pm25 * 10) / 10,
              pm10: Math.round(pm10 * 10) / 10,
              no2: Math.round(no2 * 10) / 10,
              so2: Math.round(so2 * 10) / 10,
              o3: Math.round(o3 * 10) / 10,
              co: Math.round(co * 10) / 10
            },
            temperature: 20 + Math.random() * 10,
            humidity: 40 + Math.random() * 40,
            windSpeed: 3 + Math.random() * 10,
            windDirection: Math.random() * 360,
            timestamp: match.lastupdate ? new Date(match.lastupdate.replace(/(\d{2})-(\d{2})-(\d{4})/, '$3-$2-$1')) : new Date(),
            trend
          } as DataCenterReading;
        }

        // If no matching station, return null to use simulated data
        return null;
      });

      const available = mapped.filter(Boolean) as DataCenterReading[];
      
      if (available.length > 0) {
        console.log(`✅ Using CPCB data for ${available.length} stations`);
        // For centers not present in RSS, simulate with existing generator
        const missing = CPCB_DATA_CENTERS.filter(c => !available.find(a => a.center.id === c.id));
        if (missing.length > 0) {
          console.log(`⚠️ Using simulated data for ${missing.length} missing stations:`, missing.map(m => m.name));
          const simulated = await Promise.all(missing.map(m => fetchDataCenterReading(m.id)));
          return [...available, ...simulated];
        }
        return available;
      }
    }
  } catch (e) {
    console.warn('CPCB RSS fetch failed, trying backup', e);
  }

  // Try backup API (configurable). The backup API is expected to return
  // a JSON array of stations with id/name/district and pollutant measurements.
  if (BACKUP_API) {
    try {
      console.log('Attempting backup API fetch...');
      const resp = await fetchWithTimeout(BACKUP_API, { headers: { accept: 'application/json' } });
      if (resp.ok) {
        const json = await resp.json();
        if (Array.isArray(json)) {
          const mapped = CPCB_DATA_CENTERS.map(center => {
            const found = json.find((s: any) =>
              (s.id && s.id === center.id) ||
              (s.name && s.name.toLowerCase().includes(center.name.toLowerCase())) ||
              (s.district && s.district.toLowerCase().includes(center.district.toLowerCase()))
            );
            if (found) {
              const pm25 = Number(found.pm25 || found.pm2_5 || 0);
              const pm10 = Number(found.pm10 || 0);
              const no2 = Number(found.no2 || 0);
              const so2 = Number(found.so2 || 0);
              const o3 = Number(found.o3 || 0);
              const co = Number(found.co || 0);
              const aqiProxy = pm25 
                ? calculateAQIFromPM25(pm25)
                : pm10 
                  ? calculateAQIFromPM10(pm10)
                  : 100;
              return {
                center,
                aqi: Math.max(0, Math.min(500, aqiProxy)),
                category: '',
                pollutants: { pm25, pm10, no2, so2, o3, co },
                temperature: found.temperature || 20,
                humidity: found.humidity || 50,
                windSpeed: found.windSpeed || 3,
                windDirection: found.windDirection || 0,
                timestamp: found.timestamp ? new Date(found.timestamp) : new Date(),
                trend: 'stable' as DataCenterReading['trend']
              } as DataCenterReading;
            }
            return null;
          });

          const available = mapped.filter(Boolean) as DataCenterReading[];
          const missing = CPCB_DATA_CENTERS.filter(c => !available.find(a => a.center.id === c.id));
          const simulated = await Promise.all(missing.map(m => fetchDataCenterReading(m.id)));
          return [...available, ...simulated];
        }
      }
    } catch (e) {
      console.warn('Backup API fetch failed, using simulated data', e);
    }
  }

  // Final fallback: use simulated generator
  console.log('Using simulated data for all stations');
  try {
    const readings = await Promise.all(
      CPCB_DATA_CENTERS.map(center => fetchDataCenterReading(center.id))
    );
    console.log('Generated simulated readings:', readings.length);
    return readings;
  } catch (error) {
    console.error('Error generating simulated data:', error);
    // Return empty array as last resort
    return [];
  }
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

// Zone to district mapping
const ZONE_TO_DISTRICTS: Record<string, string[]> = {
  'Central Delhi': ['Central Delhi'],
  'North Delhi': ['North Delhi', 'North West Delhi'],
  'South Delhi': ['South Delhi', 'South West Delhi'],
  'East Delhi': ['East Delhi'],
  'West Delhi': ['West Delhi'],
  'New Delhi': ['Central Delhi', 'New Delhi']
};

// Calculate zone-wise AQI data
export const calculateZoneWiseAQI = (readings: DataCenterReading[]): ZoneAQIData[] => {
  const zoneData: Record<string, DataCenterReading[]> = {};
  
  // Group stations by zone based on district
  readings.forEach(reading => {
    let zone = 'Other';
    for (const [zoneName, districts] of Object.entries(ZONE_TO_DISTRICTS)) {
      if (districts.includes(reading.center.district)) {
        zone = zoneName;
        break;
      }
    }
    
    if (!zoneData[zone]) {
      zoneData[zone] = [];
    }
    zoneData[zone].push(reading);
  });
  
  // Calculate aggregated AQI for each zone
  return Object.entries(zoneData).map(([zone, stations]) => {
    const avgAqi = Math.round(stations.reduce((sum, s) => sum + s.aqi, 0) / stations.length);
    const avgPM25 = Math.round(stations.reduce((sum, s) => sum + s.pollutants.pm25, 0) / stations.length);
    const avgPM10 = Math.round(stations.reduce((sum, s) => sum + s.pollutants.pm10, 0) / stations.length);
    const avgNO2 = Math.round(stations.reduce((sum, s) => sum + s.pollutants.no2, 0) / stations.length);
    
    let category = 'Good';
    if (avgAqi > 300) category = 'Hazardous';
    else if (avgAqi > 200) category = 'Very Unhealthy';
    else if (avgAqi > 150) category = 'Unhealthy';
    else if (avgAqi > 100) category = 'Moderate';
    else if (avgAqi > 50) category = 'Satisfactory';
    
    return {
      zone,
      aqi: avgAqi,
      category,
      stationCount: stations.length,
      avgPM25,
      avgPM10,
      avgNO2,
      stations,
      timestamp: new Date()
    };
  }).sort((a, b) => b.aqi - a.aqi); // Sort by AQI descending
};
