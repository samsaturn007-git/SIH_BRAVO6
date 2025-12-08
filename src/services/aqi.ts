import { AQIPrediction, initializeAQIPredictor, predictAQI } from './ml/aqi_predictor';
import { LOCATION_COORDINATES } from '@/contexts/CityContext';

// City coordinates mapping for AQI data fetching - Updated with complete Delhi NCR coverage
const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  // Import all Delhi NCR locations from CityContext
  ...LOCATION_COORDINATES,
  
  // Delhi-NCR monitoring stations (keep existing CPCB stations)
  'delhi': { lat: 28.6139, lng: 77.2090 },
  'anand-vihar': { lat: 28.6469, lng: 77.3166 },
  'ito': { lat: 28.6282, lng: 77.2422 },
  'rk-puram': { lat: 28.5638, lng: 77.1836 },
  'punjabi-bagh': { lat: 28.6742, lng: 77.1311 },
  'dwarka': { lat: 28.5706, lng: 77.0593 },
  'rohini': { lat: 28.7472, lng: 77.1071 },
  'vivek-vihar': { lat: 28.6725, lng: 77.3156 },
  'najafgarh': { lat: 28.6092, lng: 76.9798 },
  'jahangirpuri': { lat: 28.7296, lng: 77.1640 },
  'mundka': { lat: 28.6835, lng: 77.0277 },
  'sector-51-gurugram': { lat: 28.4394, lng: 77.0696 },
  'teri-gram': { lat: 28.4198, lng: 77.0342 },
  'vikas-sadan': { lat: 28.4519, lng: 77.0267 },
  'sector-62': { lat: 28.6271, lng: 77.3665 },
  'sector-125': { lat: 28.5437, lng: 77.3267 },
  'knowledge-park': { lat: 28.4744, lng: 77.4860 },
  'vasundhara': { lat: 28.6605, lng: 77.3595 },
  'indirapuram': { lat: 28.6410, lng: 77.3760 },
  'loni': { lat: 28.7523, lng: 77.2897 },
  'sector-16a': { lat: 28.4089, lng: 77.3178 },
  'sector-30': { lat: 28.4334, lng: 77.3167 },
  
  // Other cities (for backward compatibility)
  'thane': { lat: 19.2183, lng: 72.9781 },
  'mumbai': { lat: 19.0760, lng: 72.8777 },
  'bangalore': { lat: 12.9716, lng: 77.5946 },
  'hyderabad': { lat: 17.3850, lng: 78.4867 },
  'chennai': { lat: 13.0827, lng: 80.2707 },
  'kolkata': { lat: 22.5726, lng: 88.3639 },
  'pune': { lat: 18.5204, lng: 73.8567 },
  'ahmedabad': { lat: 23.0225, lng: 72.5714 },
  'surat': { lat: 21.1702, lng: 72.8311 },
  'jaipur': { lat: 26.9124, lng: 75.7873 },
  'borivali': { lat: 19.2307, lng: 72.8567 },
  'andheri': { lat: 19.1136, lng: 72.8697 },
  'kharghar': { lat: 19.0330, lng: 73.0297 },
  'nashik': { lat: 19.9975, lng: 73.7898 },
  'panvel': { lat: 18.9894, lng: 73.1105 },
};

export interface EnvironmentalData {
  current: {
    timestamp: string;
    temperature: number;
    humidity: number;
    co2: number;
    aqi: {
      value: number;
      category: string;
      pollutants: {
        pm25?: number;
        no2?: number;
        so2?: number;
        o3?: number;
      };
      prediction?: AQIPrediction;
    };
  };
  hourly: Array<{
    hour: string;
    temperature: number;
    humidity: number;
    co2: number;
    aqi: {
      value: number;
      pollutants?: {
        pm25?: number;
        no2?: number;
        so2?: number;
        o3?: number;
      };
    };
  }>;
  timeRangeAverages: {
    daily: Array<{ hour: string; averageAqi: number }>;
    weekly: Array<{ week: string; averageAqi: number }>;
    monthly: Array<{ month: string; averageAqi: number }>;
    yearly: Array<{ year: string; averageAqi: number }>;
  };
  locationAverages: Array<{
    location: string;
    averageAqi: number;
  }>;
}

export const getAqiCategory = (aqi: number): string => {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
};

export const getAqiImpact = (aqi: number): string => {
  if (aqi <= 50) return 'Air quality is satisfactory, and air pollution poses little or no risk.';
  if (aqi <= 100) return 'Air quality is acceptable. However, there may be a risk for some people, particularly those who are unusually sensitive to air pollution.';
  if (aqi <= 150) return 'Members of sensitive groups may experience health effects. The general public is less likely to be affected.';
  if (aqi <= 200) return 'Some members of the general public may experience health effects; members of sensitive groups may experience more serious health effects.';
  if (aqi <= 300) return 'Health alert: The risk of health effects is increased for everyone.';
  return 'Health warning of emergency conditions: everyone is more likely to be affected.';
};

/**
 * Calculate AQI from PM2.5 concentration using EPA/CPCB standard breakpoints
 * @param pm25 - PM2.5 concentration in μg/m³
 * @returns AQI value
 */
export const calculateAQIFromPM25 = (pm25: number): number => {
  // EPA/CPCB AQI breakpoints for PM2.5 (24-hour average)
  const breakpoints = [
    { cLow: 0.0, cHigh: 12.0, iLow: 0, iHigh: 50 },      // Good
    { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },   // Moderate
    { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },  // Unhealthy for Sensitive Groups
    { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 }, // Unhealthy
    { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },// Very Unhealthy
    { cLow: 250.5, cHigh: 350.4, iLow: 301, iHigh: 400 },// Hazardous
    { cLow: 350.5, cHigh: 500.4, iLow: 401, iHigh: 500 } // Hazardous (higher)
  ];

  // Find the appropriate breakpoint
  let bp = breakpoints[0];
  for (const breakpoint of breakpoints) {
    if (pm25 >= breakpoint.cLow && pm25 <= breakpoint.cHigh) {
      bp = breakpoint;
      break;
    }
  }

  // If concentration is higher than highest breakpoint, use the last one
  if (pm25 > breakpoints[breakpoints.length - 1].cHigh) {
    return 500; // Maximum AQI
  }

  // Calculate AQI using the formula: I = ((IHigh - ILow) / (CHigh - CLow)) * (C - CLow) + ILow
  const aqi = Math.round(
    ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (pm25 - bp.cLow) + bp.iLow
  );

  return aqi;
};

/**
 * Calculate PM2.5 concentration from AQI (reverse calculation)
 * @param aqi - AQI value
 * @returns PM2.5 concentration in μg/m³
 */
export const calculatePM25FromAQI = (aqi: number): number => {
  const breakpoints = [
    { cLow: 0.0, cHigh: 12.0, iLow: 0, iHigh: 50 },
    { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
    { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
    { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 },
    { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
    { cLow: 250.5, cHigh: 350.4, iLow: 301, iHigh: 400 },
    { cLow: 350.5, cHigh: 500.4, iLow: 401, iHigh: 500 }
  ];

  let bp = breakpoints[0];
  for (const breakpoint of breakpoints) {
    if (aqi >= breakpoint.iLow && aqi <= breakpoint.iHigh) {
      bp = breakpoint;
      break;
    }
  }

  // Reverse formula: C = ((CHigh - CLow) / (IHigh - ILow)) * (I - ILow) + CLow
  const pm25 = 
    ((bp.cHigh - bp.cLow) / (bp.iHigh - bp.iLow)) * (aqi - bp.iLow) + bp.cLow;

  return Math.round(pm25 * 10) / 10;
};

/**
 * Calculate AQI from PM10 concentration using EPA/CPCB standard breakpoints
 * @param pm10 - PM10 concentration in μg/m³
 * @returns AQI value
 */
export const calculateAQIFromPM10 = (pm10: number): number => {
  // EPA/CPCB AQI breakpoints for PM10 (24-hour average)
  const breakpoints = [
    { cLow: 0, cHigh: 54, iLow: 0, iHigh: 50 },       // Good
    { cLow: 55, cHigh: 154, iLow: 51, iHigh: 100 },   // Moderate
    { cLow: 155, cHigh: 254, iLow: 101, iHigh: 150 }, // Unhealthy for Sensitive Groups
    { cLow: 255, cHigh: 354, iLow: 151, iHigh: 200 }, // Unhealthy
    { cLow: 355, cHigh: 424, iLow: 201, iHigh: 300 }, // Very Unhealthy
    { cLow: 425, cHigh: 504, iLow: 301, iHigh: 400 }, // Hazardous
    { cLow: 505, cHigh: 604, iLow: 401, iHigh: 500 }  // Hazardous (higher)
  ];

  let bp = breakpoints[0];
  for (const breakpoint of breakpoints) {
    if (pm10 >= breakpoint.cLow && pm10 <= breakpoint.cHigh) {
      bp = breakpoint;
      break;
    }
  }

  if (pm10 > breakpoints[breakpoints.length - 1].cHigh) {
    return 500;
  }

  const aqi = Math.round(
    ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (pm10 - bp.cLow) + bp.iLow
  );

  return aqi;
};

// 🟡 Fetch real AQI from Google API
interface GoogleAirQualityResponse {
  currentConditions: {
    indexes: Array<{
      aqi: number;
      category: string;
      name: string;
    }>;
    pollutants: Array<{
      code: string;
      concentration: {
        value: number;
        units: string;
      };
    }>;
    time: string;
  };
}

// Google Weather API Response Interface
interface GoogleWeatherResponse {
  current: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    pressure: number;
  };
}

// Fallback AQI data in case all APIs fail
const FALLBACK_AQI = {
  aqi: 45 + Math.floor(Math.random() * 30), // Random AQI between 45-75 (Good to Moderate)
  category: 'Moderate',
  pollutants: {
    pm25: 10 + Math.random() * 20,
    pm10: 20 + Math.random() * 30,
    no2: 10 + Math.random() * 40,
    so2: 2 + Math.random() * 8,
    o3: 30 + Math.random() * 50,
    co: 0.5 + Math.random() * 2
  }
};

// Historical AQI data point interface
export interface HistoricalAqiDataPoint {
  dt: number; // Unix timestamp
  main: {
    aqi: number;
  };
  components: {
    co: number;
    no: number;
    no2: number;
    o3: number;
    so2: number;
    pm2_5: number;
    pm10: number;
    nh3: number;
  };
}

// Function to fetch real weather data from OpenWeatherMap
export const fetchRealWeatherData = async (lat: number, lng: number): Promise<{
  temperature: number;
  humidity: number;
  windSpeed: number;
  pressure: number;
  source: 'openweather' | 'fallback';
}> => {
  try {
    // Use OpenWeatherMap for weather data since it's more reliable for temperature/humidity
    const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
    if (apiKey && apiKey !== 'YOUR_OPENWEATHER_API_KEY') {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric`;
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        return {
          temperature: data.main.temp,
          humidity: data.main.humidity,
          windSpeed: data.wind?.speed || 0,
          pressure: data.main.pressure,
          source: 'openweather'
        };
      }
    }

    // Fallback to simulated data
    return {
      temperature: 25 + Math.random() * 10,
      humidity: 50 + Math.random() * 30,
      windSpeed: 5 + Math.random() * 10,
      pressure: 1013 + Math.random() * 20,
      source: 'fallback'
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    return {
      temperature: 25 + Math.random() * 10,
      humidity: 50 + Math.random() * 30,
      windSpeed: 5 + Math.random() * 10,
      pressure: 1013 + Math.random() * 20,
      source: 'fallback'
    };
  }
};

// Function to fetch historical AQI data
export const fetchHistoricalAQI = async (
  lat: number,
  lng: number,
  start: number, // Unix timestamp
  end?: number // Optional end timestamp (defaults to now)
): Promise<HistoricalAqiDataPoint[]> => {
  try {
    const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
    if (!apiKey || apiKey === 'YOUR_OPENWEATHER_API_KEY') {
      console.warn('OpenWeatherMap API key not configured for historical data');
      return [];
    }

    const url = `https://api.openweathermap.org/data/2.5/air_pollution/history?lat=${lat}&lon=${lng}&start=${start}${end ? `&end=${end}` : ''}&appid=${apiKey}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch historical AQI data');

    const data = await response.json();
    return data.list || [];
  } catch (error) {
    console.error('Error fetching historical AQI:', error);
    return [];
  }
};

export const fetchRealAQI = async (lat: number, lng: number): Promise<{
  aqi: number;
  category: string;
  pollutants: Record<string, number>;
  source: 'openweather' | 'google' | 'waqi' | 'fallback';
}> => {
  try {
    // First try Google's AQI API with the provided key
    const googleApiKey = import.meta.env.VITE_GOOGLE_API_KEY;
    if (googleApiKey) {
      try {
        const googleUrl = `https://airquality.googleapis.com/v1/currentConditions:lookup?key=${googleApiKey}`;

        const googleResponse = await fetch(googleUrl, {
          method: 'POST',
          body: JSON.stringify({
            location: { latitude: lat, longitude: lng },
            languageCode: 'en'
          }),
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (googleResponse.ok) {
          const data: GoogleAirQualityResponse = await googleResponse.json();

          if (data.currentConditions && data.currentConditions.indexes && data.currentConditions.indexes.length > 0) {
            const index = data.currentConditions.indexes[0];

            const pollutantsObj: Record<string, number> = {};
            if (data.currentConditions.pollutants) {
              data.currentConditions.pollutants.forEach(p => {
                pollutantsObj[p.code.toLowerCase()] = p.concentration.value;
              });
            }

            return {
              aqi: index.aqi,
              category: index.category,
              pollutants: pollutantsObj,
              source: 'google'
            };
          }
        } else {
          console.warn('Google API failed with status:', googleResponse.status);
        }
      } catch (error) {
        console.warn('Google API failed:', error);
      }
    }

    // Try World Air Quality Index (WAQI) API as fallback
    const waqiApiKey = import.meta.env.VITE_WAQI_API_KEY;
    if (waqiApiKey && waqiApiKey !== 'REDACTED') {
      try {
        const waqiUrl = `https://api.waqi.info/feed/geo:${lat};${lng}/?token=${waqiApiKey}`;
        const waqiResponse = await fetch(waqiUrl);

        if (waqiResponse.ok) {
          const waqiData = await waqiResponse.json();
          if (waqiData.status === 'ok' && waqiData.data) {
            const aqiValue = waqiData.data.aqi;
            const pollutants = waqiData.data.iaqi || {};

            return {
              aqi: aqiValue,
              category: getAqiCategory(aqiValue),
              pollutants: {
                pm25: pollutants.pm25?.v || 0,
                pm10: pollutants.pm10?.v || 0,
                no2: pollutants.no2?.v || 0,
                so2: pollutants.so2?.v || 0,
                o3: pollutants.o3?.v || 0,
                co: pollutants.co?.v || 0
              },
              source: 'waqi'
            };
          }
        }
      } catch (error) {
        console.warn('WAQI API failed:', error);
      }
    }

    // Try OpenWeatherMap Air Pollution API as final fallback
    const owmApiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
    if (owmApiKey && owmApiKey !== 'YOUR_OPENWEATHER_API_KEY') {
      try {
        const owmUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lng}&appid=${owmApiKey}`;
        const response = await fetch(owmUrl);

        if (response.ok) {
          const data = await response.json();
          const aqi = data.list?.[0]?.main?.aqi || 1; // AQI from 1-5, need to convert to standard AQI
          const components = data.list?.[0]?.components || {};

          // Convert 1-5 AQI to standard 0-500 AQI
          const aqiValue = Math.round((aqi - 1) * 125);

          return {
            aqi: aqiValue,
            category: getAqiCategory(aqiValue),
            pollutants: {
              pm25: components.pm2_5,
              pm10: components.pm10,
              no2: components.no2,
              so2: components.so2,
              o3: components.o3,
              co: components.co
            },
            source: 'openweather'
          };
        }
      } catch (error) {
        console.warn('OpenWeatherMap API failed:', error);
      }
    }

    // If all APIs fail, return fallback data
    console.warn('All AQI APIs failed, using fallback data');
    return {
      ...FALLBACK_AQI,
      source: 'fallback'
    };

  } catch (error) {
    console.error('Error fetching AQI data:', error);
    // Return fallback data if there's an error
    return {
      ...FALLBACK_AQI,
      source: 'fallback'
    };
  }
};

// 🟡 Simulate historical hourly data for 24 hours
const generateHistoricalData = (timestamp: Date) => {
  const data = [];
  const baseAqi = Math.floor(Math.random() * 100) + 50;

  for (let i = 0; i < 24; i++) {
    const hourTimestamp = new Date(timestamp);
    hourTimestamp.setHours(hourTimestamp.getHours() - i);

    const variation = Math.sin((i / 24) * Math.PI * 2) * 20;
    const aqi = Math.max(0, Math.min(500, baseAqi + variation + (Math.random() * 20 - 10)));

    data.push({
      timestamp: hourTimestamp.toISOString(),
      aqi: Math.round(aqi)
    });
  }

  return data;
};

// Helper function to get location-based environmental data
const getLocationBasedEnvironmentalData = (city: string, lat: number, lng: number) => {
  const cityKey = city.toLowerCase();

  // City-specific environmental baselines - Updated with Delhi NCR data
  const cityData: Record<string, {
    aqi: number;
    temperature: number;
    humidity: number;
    co2: number;
    windSpeed: number;
  }> = {
    // Delhi Zones
    'central-delhi': { aqi: 135, temperature: 26, humidity: 58, co2: 465, windSpeed: 7 },
    'north-delhi': { aqi: 145, temperature: 25, humidity: 55, co2: 475, windSpeed: 8 },
    'south-delhi': { aqi: 115, temperature: 27, humidity: 52, co2: 445, windSpeed: 9 },
    'east-delhi': { aqi: 155, temperature: 26, humidity: 60, co2: 485, windSpeed: 6 },
    'west-delhi': { aqi: 130, temperature: 26, humidity: 57, co2: 460, windSpeed: 8 },
    'new-delhi': { aqi: 125, temperature: 27, humidity: 55, co2: 455, windSpeed: 8 },
    
    // NCR Cities
    'noida': { aqi: 140, temperature: 26, humidity: 58, co2: 470, windSpeed: 7 },
    'greater-noida': { aqi: 135, temperature: 27, humidity: 56, co2: 465, windSpeed: 8 },
    'ghaziabad': { aqi: 150, temperature: 26, humidity: 59, co2: 480, windSpeed: 7 },
    'gurugram': { aqi: 145, temperature: 27, humidity: 54, co2: 475, windSpeed: 9 },
    'faridabad': { aqi: 155, temperature: 27, humidity: 57, co2: 485, windSpeed: 7 },
    'sonipat': { aqi: 125, temperature: 25, humidity: 55, co2: 455, windSpeed: 10 },
    'meerut': { aqi: 135, temperature: 26, humidity: 56, co2: 465, windSpeed: 9 },
    
    // Industrial Areas (Higher pollution)
    'mayapuri': { aqi: 165, temperature: 27, humidity: 55, co2: 495, windSpeed: 6 },
    'naraina': { aqi: 160, temperature: 27, humidity: 56, co2: 490, windSpeed: 6 },
    'bawana': { aqi: 170, temperature: 26, humidity: 57, co2: 500, windSpeed: 6 },
    'narela': { aqi: 175, temperature: 26, humidity: 58, co2: 505, windSpeed: 5 },
    'wazirpur': { aqi: 168, temperature: 26, humidity: 57, co2: 498, windSpeed: 6 },
    'okhla-industrial': { aqi: 172, temperature: 27, humidity: 56, co2: 502, windSpeed: 6 },
    
    // Landfills (Very high pollution)
    'ghazipur-landfill': { aqi: 185, temperature: 27, humidity: 60, co2: 515, windSpeed: 5 },
    'bhalswa': { aqi: 180, temperature: 26, humidity: 59, co2: 510, windSpeed: 5 },
    'okhla-landfill': { aqi: 182, temperature: 27, humidity: 58, co2: 512, windSpeed: 5 },
    
    // Traffic Corridors (High pollution during rush hours)
    'ring-road': { aqi: 148, temperature: 26, humidity: 56, co2: 478, windSpeed: 7 },
    'outer-ring-road': { aqi: 152, temperature: 26, humidity: 57, co2: 482, windSpeed: 7 },
    'nh-48': { aqi: 155, temperature: 27, humidity: 55, co2: 485, windSpeed: 8 },
    'dnd-flyway': { aqi: 145, temperature: 26, humidity: 57, co2: 475, windSpeed: 8 },
    'ito-ashram': { aqi: 150, temperature: 26, humidity: 58, co2: 480, windSpeed: 7 },
    'dhaula-kuan-airport': { aqi: 143, temperature: 26, humidity: 56, co2: 473, windSpeed: 8 },
    
    // Legacy monitoring stations
    'delhi': { aqi: 130, temperature: 26, humidity: 58, co2: 460, windSpeed: 8 },
    'anand-vihar': { aqi: 155, temperature: 26, humidity: 60, co2: 485, windSpeed: 6 },
    'ito': { aqi: 145, temperature: 26, humidity: 58, co2: 475, windSpeed: 7 },
    
    // Other cities
    'thane': { aqi: 82, temperature: 27, humidity: 73, co2: 418, windSpeed: 11 },
    'mumbai': { aqi: 85, temperature: 28, humidity: 75, co2: 420, windSpeed: 12 },
    'bangalore': { aqi: 75, temperature: 24, humidity: 65, co2: 400, windSpeed: 10 },
    'hyderabad': { aqi: 90, temperature: 29, humidity: 55, co2: 410, windSpeed: 9 },
    'chennai': { aqi: 80, temperature: 31, humidity: 80, co2: 415, windSpeed: 15 },
    'kolkata': { aqi: 110, temperature: 27, humidity: 85, co2: 440, windSpeed: 7 },
    'pune': { aqi: 70, temperature: 26, humidity: 60, co2: 395, windSpeed: 11 },
    'ahmedabad': { aqi: 95, temperature: 32, humidity: 45, co2: 425, windSpeed: 9 },
    'surat': { aqi: 85, temperature: 30, humidity: 70, co2: 420, windSpeed: 10 },
    'jaipur': { aqi: 100, temperature: 28, humidity: 50, co2: 430, windSpeed: 8 },
    'borivali': { aqi: 80, temperature: 27, humidity: 72, co2: 415, windSpeed: 13 },
    'andheri': { aqi: 88, temperature: 28, humidity: 74, co2: 422, windSpeed: 12 },
    'kharghar': { aqi: 78, temperature: 27, humidity: 71, co2: 412, windSpeed: 12 },
    'nashik': { aqi: 75, temperature: 26, humidity: 65, co2: 405, windSpeed: 10 },
    'panvel': { aqi: 79, temperature: 27, humidity: 70, co2: 414, windSpeed: 11 },
  };

  const baseData = cityData[cityKey] || cityData['central-delhi'];

  // Add some realistic variation
  const now = new Date();
  const hour = now.getHours();
  const season = Math.floor((now.getMonth() + 1) / 3); // 0=winter, 1=spring, 2=summer, 3=autumn

  // Time-based variations
  let tempVariation = 0;
  let humidityVariation = 0;
  let co2Variation = 0;

  // Daily temperature cycle
  if (hour >= 6 && hour <= 18) {
    tempVariation = Math.sin((hour - 6) * Math.PI / 12) * 5; // Peak at noon
  } else {
    tempVariation = -2 - Math.random() * 3; // Cooler at night
  }

  // Humidity inversely related to temperature
  humidityVariation = -tempVariation * 0.8;

  // CO2 higher during rush hours
  if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
    co2Variation = 20 + Math.random() * 15;
  }

  // Seasonal adjustments (Delhi NCR has distinct seasons)
  const seasonalTemp = [0, 3, 8, 2][season]; // Winter, Spring, Summer, Autumn
  const seasonalHumidity = [0, -5, -10, 5][season];

  return {
    aqi: Math.round(baseData.aqi + (Math.random() * 20 - 10)),
    temperature: Math.round((baseData.temperature + tempVariation + seasonalTemp) * 10) / 10,
    humidity: Math.max(20, Math.min(95, Math.round(baseData.humidity + humidityVariation + seasonalHumidity))),
    co2: Math.round(baseData.co2 + co2Variation + (Math.random() * 10 - 5)),
    windSpeed: Math.round((baseData.windSpeed + (Math.random() * 4 - 2)) * 10) / 10
  };
};

// Helper function to get location-based AQI baseline (for backward compatibility)
const getLocationBasedAqi = (lat: number, lng: number): number => {
  // Delhi area (high pollution)
  if (lat > 28 && lat < 29 && lng > 76 && lng < 78) return 120;

  // Mumbai area (moderate pollution)
  if (lat > 18 && lat < 20 && lng > 72 && lng < 73) return 85;

  // Bangalore area (moderate pollution)
  if (lat > 12 && lat < 13 && lng > 77 && lng < 78) return 75;

  // Chennai area (moderate pollution)
  if (lat > 12 && lat < 14 && lng > 80 && lng < 81) return 80;

  // Kolkata area (high pollution)
  if (lat > 22 && lat < 23 && lng > 88 && lng < 89) return 110;

  // Default for other locations
  return 70;
};

// Helper function to get time-based AQI variation
const getTimeBasedVariation = (hour: number): number => {
  // AQI typically higher during rush hours and lower at night
  if (hour >= 7 && hour <= 9) return 25; // Morning rush
  if (hour >= 17 && hour <= 19) return 30; // Evening rush
  if (hour >= 22 || hour <= 5) return -20; // Night time
  if (hour >= 10 && hour <= 16) return 10; // Daytime
  return 0; // Default
};

// Function to fetch real historical data for different time ranges
const fetchRealHistoricalData = async (
  lat: number,
  lng: number,
  timeRange: 'daily' | 'weekly' | 'monthly' | 'yearly'
): Promise<{
  daily: Array<{ hour: string; averageAqi: number }>;
  weekly: Array<{ week: string; averageAqi: number }>;
  monthly: Array<{ month: string; averageAqi: number }>;
  yearly: Array<{ year: string; averageAqi: number }>;
}> => {
  const now = new Date();
  try {
    // Try to fetch real historical data from OpenWeatherMap
    const dailyStart = Math.floor((now.getTime() - 24 * 60 * 60 * 1000) / 1000);
    const dailyData = await fetchHistoricalAQI(lat, lng, dailyStart);

    let hasRealData = dailyData.length > 0;

    // Process daily data into hourly averages
    const hourlyAverages = Array.from({ length: 24 }, (_, i) => {
      const hour = i.toString().padStart(2, '0') + ':00';

      if (hasRealData) {
        const hourData = dailyData.filter(d => {
          const date = new Date(d.dt * 1000);
          return date.getHours() === i;
        });

        const averageAqi = hourData.length > 0
          ? Math.round(hourData.reduce((sum, d) => sum + (d.main.aqi - 1) * 125, 0) / hourData.length)
          : Math.round(70 + Math.random() * 30); // Fallback for missing hours

        return { hour, averageAqi };
      } else {
        // Generate realistic simulated data based on location and time
        const baseAqi = getLocationBasedAqi(lat, lng);
        const timeVariation = getTimeBasedVariation(i);
        const averageAqi = Math.round(baseAqi + timeVariation + (Math.random() * 20 - 10));

        return { hour, averageAqi: Math.max(0, Math.min(500, averageAqi)) };
      }
    });

    // For weekly data, generate last 7 days with realistic variations
    const baseAqi = getLocationBasedAqi(lat, lng);
    const weeklyData = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

      // Weekend typically has lower AQI due to less traffic
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const weekendAdjustment = isWeekend ? -15 : 0;

      const averageAqi = Math.round(baseAqi + weekendAdjustment + (Math.random() * 30 - 15));

      return { week: dayName, averageAqi: Math.max(0, Math.min(500, averageAqi)) };
    });

    // For monthly data, generate last 12 months with seasonal variations
    const monthlyData = Array.from({ length: 12 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (11 - i));
      const month = date.toLocaleDateString('en-US', { month: 'short' });

      // Seasonal variations (winter months typically have higher AQI in India)
      const monthNum = date.getMonth();
      let seasonalAdjustment = 0;
      if (monthNum >= 10 || monthNum <= 2) seasonalAdjustment = 25; // Winter
      else if (monthNum >= 3 && monthNum <= 5) seasonalAdjustment = 10; // Summer
      else seasonalAdjustment = -10; // Monsoon

      const averageAqi = Math.round(baseAqi + seasonalAdjustment + (Math.random() * 20 - 10));

      return { month, averageAqi: Math.max(0, Math.min(500, averageAqi)) };
    });

    // For yearly data, generate last 5 years with gradual improvement trend
    const yearlyData = Array.from({ length: 5 }, (_, i) => {
      const year = (new Date().getFullYear() - (4 - i)).toString();

      // Simulate gradual improvement over years (optimistic trend)
      const yearlyImprovement = i * 5; // 5 AQI improvement per year
      const averageAqi = Math.round(baseAqi + 20 - yearlyImprovement + (Math.random() * 15 - 7.5));

      return { year, averageAqi: Math.max(0, Math.min(500, averageAqi)) };
    });

    return {
      daily: hourlyAverages,
      weekly: weeklyData,
      monthly: monthlyData,
      yearly: yearlyData
    };

  } catch (error) {
    console.error('Error fetching historical data, using simulated data:', error);

    // Fallback to simulated data
    return {
      daily: Array.from({ length: 24 }, (_, i) => ({
        hour: i.toString().padStart(2, '0') + ':00',
        averageAqi: Math.round(70 + Math.random() * 30)
      })),
      weekly: Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        return {
          week: dayName,
          averageAqi: Math.round(70 + Math.random() * 30)
        };
      }),
      monthly: Array.from({ length: 12 }, (_, i) => ({
        month: new Date(2024, i, 1).toLocaleString('default', { month: 'short' }),
        averageAqi: Math.round(70 + Math.random() * 30)
      })),
      yearly: Array.from({ length: 5 }, (_, i) => ({
        year: (2020 + i).toString(),
        averageAqi: Math.round(70 + Math.random() * 30)
      }))
    };
  }
};

// 🟢 Main Function: Fetch All Environmental Data
export const fetchEnvironmentalData = async (city?: string): Promise<EnvironmentalData> => {
  const now = new Date();

  // Get city-specific coordinates and environmental data
  const cityKey = city?.toLowerCase() || 'central-delhi';
  const cityCoords = CITY_COORDINATES[cityKey] || CITY_COORDINATES['central-delhi'];
  const cityEnvData = getLocationBasedEnvironmentalData(cityKey, cityCoords.lat, cityCoords.lng);

  // 🌐 Fetch real AQI data for the specific city
  let realAqi: number;
  let category: string;
  let pollutants: Record<string, number>;
  let dataSource: string;

  try {
    const res = await fetchRealAQI(cityCoords.lat, cityCoords.lng);
    realAqi = res.aqi;
    category = res.category;
    pollutants = res.pollutants;
    dataSource = res.source;

  } catch (err) {
    console.error('fetchRealAQI failed, using city-specific fallback:', err);
    realAqi = cityEnvData.aqi;
    category = getAqiCategory(realAqi);
    pollutants = {};
    dataSource = 'fallback';
  }

  // 🌡️ Fetch real weather data (temperature, humidity, etc.)
  let realWeatherData: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    pressure: number;
    source: string;
  };

  try {
    const weatherRes = await fetchRealWeatherData(cityCoords.lat, cityCoords.lng);
    realWeatherData = weatherRes;
  } catch (err) {
    console.error('fetchRealWeatherData failed, using fallback:', err);
    realWeatherData = {
      temperature: cityEnvData.temperature,
      humidity: cityEnvData.humidity,
      windSpeed: cityEnvData.windSpeed,
      pressure: 1013,
      source: 'fallback'
    };
  }

  // 🔁 Fetch real historical data for all time ranges
  const timeRangeData = await fetchRealHistoricalData(cityCoords.lat, cityCoords.lng, 'daily');

  // Generate historical data for ML prediction (using daily data)
  const historicalData = generateHistoricalData(now);

  // 🧠 AQI prediction using ML
  await initializeAQIPredictor(historicalData.map(d => d.aqi));
  const recentAqiValues = historicalData.slice(0, 6).map(d => d.aqi).reverse();
  const prediction = await predictAQI(recentAqiValues);

  return {
    current: {
      timestamp: now.toISOString(),
      temperature: realWeatherData.temperature,
      humidity: realWeatherData.humidity,
      co2: cityEnvData.co2, // CO2 data is still simulated as it's not available in weather APIs
      windSpeed: realWeatherData.windSpeed,
      city: city || 'Central Delhi',
      aqi: {
        value: realAqi,
        category,
        pollutants: {
          pm25: pollutants['pm25'] || pollutants['pm2_5'] || Math.round(20 + Math.random() * 40),
          no2: pollutants['no2'] || Math.round(15 + Math.random() * 30),
          so2: pollutants['so2'] || Math.round(10 + Math.random() * 25),
          o3: pollutants['o3'] || Math.round(25 + Math.random() * 35)
        },
        prediction,
        source: dataSource
      }
    },
    hourly: historicalData.map((h, index) => {
      const hourVariation = Math.sin((index * 2 * Math.PI) / 24) * 3; // Daily cycle
      return {
        hour: new Date(h.timestamp).getHours().toString().padStart(2, '0') + ':00',
        temperature: Math.round((realWeatherData.temperature + hourVariation) * 10) / 10,
        humidity: Math.max(20, Math.min(95, realWeatherData.humidity - Math.round(hourVariation * 2))),
        co2: cityEnvData.co2 + Math.round(Math.random() * 50 - 25),
        windSpeed: Math.max(0, realWeatherData.windSpeed + Math.random() * 4 - 2),
        aqi: {
          value: h.aqi,
          pollutants: {
            pm25: pollutants['pm25'] || pollutants['pm2_5'] || Math.round(20 + Math.random() * 40),
            no2: pollutants['no2'] || Math.round(30 + Math.random() * 70),
            so2: pollutants['so2'] || Math.round(20 + Math.random() * 55),
            o3: pollutants['o3'] || Math.round(35 + Math.random() * 35)
          }
        }
      };
    }),
    timeRangeAverages: timeRangeData,
    locationAverages: [
      { location: 'downtown', averageAqi: Math.round(70 + Math.random() * 30) },
      { location: 'suburbs', averageAqi: Math.round(60 + Math.random() * 30) },
      { location: 'industrial', averageAqi: Math.round(80 + Math.random() * 30) },
      { location: 'residential', averageAqi: Math.round(65 + Math.random() * 30) },
      { location: 'parks', averageAqi: Math.round(55 + Math.random() * 30) }
    ]
  };
};
