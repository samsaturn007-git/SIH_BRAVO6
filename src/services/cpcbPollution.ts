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
  // Try to fetch real CPCB RSS feed first. If that fails (network/CORS),
  // optionally fall back to a configured backup API (e.g. Google) and
  // finally fall back to the simulated data generator.
  const CPCB_RSS_URL = 'https://airquality.cpcb.gov.in/caaqms/rss_feed';
  const BACKUP_API = import.meta.env.VITE_AIR_QUALITY_BACKUP_API || '';

  // Helper: parse RSS XML into a list of items
  const parseRSS = (xmlText: string) => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(xmlText, 'application/xml');
      const items = Array.from(doc.querySelectorAll('item'));
      return items.map(item => {
        const title = item.querySelector('title')?.textContent || '';
        const description = item.querySelector('description')?.textContent || '';
        const pubDate = item.querySelector('pubDate')?.textContent || '';
        return { title, description, pubDate };
      });
    } catch (e) {
      return [] as Array<{title:string;description:string;pubDate:string}>;
    }
  };

  // Helper: try to extract pollutant values from a freeform description
  const extractPollutants = (text: string) => {
    const getVal = (re: RegExp) => {
      const m = re.exec(text);
      return m ? Number(m[1]) : NaN;
    };
    const pm25 = getVal(/pm2\.?5[:\s]*([0-9]+\.?[0-9]*)/i);
    const pm10 = getVal(/pm10[:\s]*([0-9]+\.?[0-9]*)/i);
    const no2 = getVal(/no2[:\s]*([0-9]+\.?[0-9]*)/i);
    const so2 = getVal(/so2[:\s]*([0-9]+\.?[0-9]*)/i);
    const o3 = getVal(/o3[:\s]*([0-9]+\.?[0-9]*)/i);
    const co = getVal(/co[:\s]*([0-9]+\.?[0-9]*)/i);
    return { pm25: Number.isFinite(pm25) ? pm25 : 0,
             pm10: Number.isFinite(pm10) ? pm10 : 0,
             no2: Number.isFinite(no2) ? no2 : 0,
             so2: Number.isFinite(so2) ? so2 : 0,
             o3: Number.isFinite(o3) ? o3 : 0,
             co: Number.isFinite(co) ? co : 0 };
  };

  // Attempt CPCB RSS fetch
  try {
    const resp = await fetch(CPCB_RSS_URL, { headers: { accept: 'application/xml' } });
    if (resp.ok) {
      const xml = await resp.text();
      const items = parseRSS(xml);

      // Map RSS items to data centers by name or district
      const mapped = CPCB_DATA_CENTERS.map(center => {
        const match = items.find(it =>
          it.title.toLowerCase().includes(center.name.toLowerCase()) ||
          it.title.toLowerCase().includes(center.district.toLowerCase()) ||
          it.description.toLowerCase().includes(center.name.toLowerCase())
        );

        if (match) {
          const pollutants = extractPollutants(match.description + ' ' + match.title);
          // Derive a simple AQI proxy from PM2.5 if available, otherwise use PM10
          const aqiProxy = pollutants.pm25 ? Math.round(pollutants.pm25 * 2) : Math.round(pollutants.pm10 * 1.2 || 100);
          // Build a DataCenterReading
          return {
            center,
            aqi: Math.max(0, Math.min(500, aqiProxy)),
            category: '',
            pollutants: {
              pm25: pollutants.pm25,
              pm10: pollutants.pm10,
              no2: pollutants.no2,
              so2: pollutants.so2,
              o3: pollutants.o3,
              co: pollutants.co
            },
            temperature: 20,
            humidity: 50,
            windSpeed: 3,
            windDirection: 0,
            timestamp: match.pubDate ? new Date(match.pubDate) : new Date(),
            trend: 'stable' as DataCenterReading['trend']
          } as DataCenterReading;
        }

        // If no matching item, leave to simulated generator
        return null;
      });

      const available = mapped.filter(Boolean) as DataCenterReading[];
      // For centers not present in RSS, simulate with existing generator
      const missing = CPCB_DATA_CENTERS.filter(c => !available.find(a => a.center.id === c.id));
      const simulated = await Promise.all(missing.map(m => fetchDataCenterReading(m.id)));
      return [...available, ...simulated];
    }
  } catch (e) {
    // swallow and try backup
    // console.warn('CPCB RSS fetch failed, trying backup', e);
  }

  // Try backup API (configurable). The backup API is expected to return
  // a JSON array of stations with id/name/district and pollutant measurements.
  if (BACKUP_API) {
    try {
      const resp = await fetch(BACKUP_API, { headers: { accept: 'application/json' } });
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
              const aqiProxy = pm25 ? Math.round(pm25 * 2) : Math.round(pm10 * 1.2 || 100);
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
      // ignore and fall back to simulation
    }
  }

  // Final fallback: use simulated generator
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
