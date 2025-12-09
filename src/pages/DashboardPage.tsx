import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricCard } from "@/components/metrics/MetricCard";
import { ResponsiveBar, BarDatum } from '@nivo/bar';
import { ResponsivePie } from '@nivo/pie';
import { Lightbulb, Car, Wind, ArrowUp, ArrowDown, RefreshCw, Thermometer, Droplets } from 'lucide-react';
import { fetchEnvironmentalData, getAqiCategory, getAqiImpact, fetchRealAQI } from '@/services/aqi';
import { useCity, LOCATION_COORDINATES } from '@/contexts/CityContext';
import { fetchStreetLightData } from '@/services/streetlight';
import { fetchTrafficData } from '@/services/traffic';
import { fetchAllDataCenters, DataCenterReading, calculateZoneWiseAQI, ZoneAQIData } from '@/services/cpcbPollution';
import { motion, AnimatePresence } from 'framer-motion';

// Enhanced Visualization Components
import { EnhancedMetricCard } from '@/components/visualizations/EnhancedMetricCard';
import { TemperatureVisualization } from '@/components/visualizations/TemperatureVisualization';
import { HumidityVisualization } from '@/components/visualizations/HumidityVisualization';
import { AirQualityVisualization } from '@/components/visualizations/AirQualityVisualization';
import { 
  VisualizationControls,
  temperatureVisualizationTypes,
  humidityVisualizationTypes,
  airQualityVisualizationTypes
} from '@/components/visualizations/VisualizationControls';

// City coordinates are now imported from CityContext as LOCATION_COORDINATES
// Keep this for backward compatibility with existing code
const CITY_COORDINATES = LOCATION_COORDINATES;

// Skeleton component for loading states
const Skeleton = ({ className = '', ...props }: { className?: string } & React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded-md ${className}`}
    {...props}
  />
);

interface AqiDataPoint extends BarDatum {
  label: string;
  aqi: number;
  value: number;
  category: 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  timestamp: string;
}

interface DataStatus {
  isReal: boolean;
  source: 'waqi' | 'openweather' | 'google' | 'fallback' | 'simulated';
  lastUpdated: string;
  city: string;
}

interface TooltipProps {
  id: string | number;
  value: number;
  color: string;
}

const getAqiColor = (value: number) => {
  if (value <= 50) return '#00E396';    // Good
  if (value <= 100) return '#FEB019';   // Moderate
  if (value <= 150) return '#FF4560';   // Unhealthy for Sensitive Groups
  if (value <= 200) return '#775DD0';   // Unhealthy
  if (value <= 300) return '#FF1010';   // Very Unhealthy
  return '#7A0000';                     // Hazardous
};

// Custom AQI Tooltip Component
const AQITooltip = (props: any) => {
  const { value, label, color } = props.data;
  const aqiValue = value as number;

  return (
    <div className="bg-gray-900/90 backdrop-blur-sm p-3 rounded-lg border border-gray-700 shadow-xl">
      <div className="text-sm font-medium text-white">{label}</div>
      <div className="text-lg font-bold mt-1" style={{ color }}>{aqiValue} AQI</div>
      <div className="text-xs text-gray-300 mt-1">{getAqiCategory(aqiValue)}</div>
      <div className="text-xs text-gray-400 mt-1">{getAqiImpact(aqiValue)}</div>
    </div>
  );
};

// Custom Tooltip Component for Environmental Metrics
const EnvMetricTooltip = (props: any) => {
  const { data } = props;
  const id = data?.id || 'value';
  const value = data?.value || 0;
  const unit = data?.unit || '';
  const color = data?.color || '#6C5DD3';
  
  const getMetricDescription = (metricId: string, val: number) => {
    switch(metricId) {
      case 'temperature':
        if (val > 30) return 'Hot';
        if (val > 20) return 'Warm';
        if (val > 10) return 'Mild';
        return 'Cool';
      case 'humidity':
        if (val > 70) return 'High humidity';
        if (val > 40) return 'Moderate humidity';
        return 'Low humidity';
      case 'co2':
        if (val > 1000) return 'Poor air quality';
        if (val > 800) return 'Moderate air quality';
        return 'Good air quality';
      default:
        return '';
    }
  };

  const formatValue = (val: number, unit: string) => {
    if (unit === '°C') return val.toFixed(1);
    return Math.round(val);
  };

  return (
    <div className="bg-gray-900/90 backdrop-blur-sm p-3 rounded-lg border border-gray-700 shadow-xl">
      <div className="text-sm font-medium text-white">{data?.label || ''}</div>
      <div className="text-lg font-bold mt-1" style={{ color }}>
        {formatValue(value, unit)} {unit}
      </div>
      <div className="text-xs text-gray-300 mt-1">
        {getMetricDescription(id, value)}
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({
  title,
  value,
  icon,
  trend,
  subtitle,
  className = ''
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: number;
  subtitle?: string;
  className?: string;
}) => (
  <div className={`bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow ${className}`}>
    <div className="flex items-center justify-between">
      <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
        {icon}
      </div>
      {trend !== undefined && (
        <div className={`flex items-center text-xs font-medium ${
          trend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
        }`}>
          {trend >= 0 ? <ArrowUp className="w-3 h-3 mr-1" /> : <ArrowDown className="w-3 h-3 mr-1" />}
          {Math.abs(trend)}%
        </div>
      )}
    </div>
    <div className="mt-4">
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{title}</p>
      <p className="text-xl font-bold mt-1 dark:text-white">{value}</p>
      {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>}
    </div>
  </div>
);

export function DashboardPage() {
  const { selectedCity } = useCity();
  const [activeTab, setActiveTab] = useState("24h");
  const [aqiData, setAqiData] = useState<AqiDataPoint[]>([]);
  const [environmentalData, setEnvironmentalData] = useState<any>(null);
  const [streetLightData, setStreetLightData] = useState<{on: number, off: number, total: number} | null>(null);
  const [trafficData, setTrafficData] = useState<{current: number, average: number, trend: 'up' | 'down' | 'same'} | null>(null);
  const [cpcbDataReadings, setCpcbDataReadings] = useState<DataCenterReading[]>([]);
  const [zoneAqiData, setZoneAqiData] = useState<ZoneAQIData[]>([]);
  const [isCpcbLoading, setIsCpcbLoading] = useState(true);
  const [isLoading, setIsLoading] = useState({
    streetLights: true,
    traffic: true,
    aqi: true,
    environmental: true
  });
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [aqiError, setAqiError] = useState<string | null>(null);
  const [dataStatus, setDataStatus] = useState<DataStatus>({
    isReal: false,
    source: 'simulated',
    lastUpdated: '',
    city: ''
  });

  // Visualization type states
  const [temperatureVisualizationType, setTemperatureVisualizationType] = useState<'line' | 'bar' | 'area'>('line');
  const [humidityVisualizationType, setHumidityVisualizationType] = useState<'line' | 'bar' | 'gauge' | 'pie'>('line');
  const [airQualityVisualizationType, setAirQualityVisualizationType] = useState<'line' | 'bar' | 'heatmap' | 'pie' | 'pollutants'>('bar');
  
  // Helper to update loading state for a specific key
  const setIsLoadingFor = useCallback((key: keyof typeof isLoading, value: boolean) => {
    setIsLoading(prev => ({
      ...prev,
      [key]: value
    }));
  }, []);

  // Calculate trends (mock data - in a real app, this would come from your API)
  const mockTrends = useMemo(() => ({
    lights: Math.floor(Math.random() * 15) - 5, // -5% to +10%
    traffic: Math.floor(Math.random() * 20) - 10, // -10% to +10%
    aqi: Math.floor(Math.random() * 20) - 15, // -15% to +5%
  }), []);

  interface LoadingState {
    streetLights: boolean;
    traffic: boolean;
    aqi: boolean;
    environmental: boolean;
    [key: string]: boolean;
  }

  const handleTabChange = (value: string) => {
    // Convert the tab value to lowercase to match the state type
    const tabMap: Record<string, '24h' | 'week' | 'month' | 'year'> = {
      '24h': '24h',
      'Week': 'week',
      'Month': 'month',
      'Year': 'year'
    };

    const newTab = tabMap[value] || '24h';

    setActiveTab(newTab);
  };

  // Helper function to generate mock AQI data for different time ranges
  const generateMockAqiData = (count: number, type: 'hour' | 'day' | 'week' | 'month' = 'hour', baseAqi: number = 40 + Math.random() * 60): AqiDataPoint[] => {
    const now = new Date();
    const data: AqiDataPoint[] = [];
    
    for (let i = count - 1; i >= 0; i--) {
      const pointDate = new Date(now);
      
      // Adjust date based on data type
      if (type === 'hour') {
        pointDate.setHours(now.getHours() - i);
      } else if (type === 'day') {
        pointDate.setDate(now.getDate() - i);
      } else if (type === 'week') {
        pointDate.setDate(now.getDate() - (i * 7));
      } else if (type === 'month') {
        pointDate.setMonth(now.getMonth() - i);
      }
      
      // Add variation based on time of day
      const hour = pointDate.getHours();
      let variation = 0;
      
      if (type === 'hour') {
        if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
          variation = 15 + Math.random() * 20; // Rush hours
        } else if (hour >= 22 || hour <= 5) {
          variation = -10 - Math.random() * 15; // Night
        } else {
          variation = -5 + Math.random() * 15; // Daytime
        }
      } else {
        // Add some random variation for daily/weekly/monthly data
        variation = (Math.random() * 40) - 20; // -20 to +20
      }
      
      const aqiValue = Math.max(0, Math.min(500, baseAqi + variation));
      
      // Format label based on data type
      let label = '';
      if (type === 'hour') {
        label = pointDate.getHours().toString().padStart(2, '0') + ':00';
      } else if (type === 'day') {
        label = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][pointDate.getDay()];
      } else if (type === 'week') {
        label = `Week ${Math.ceil(pointDate.getDate() / 7)}`;
      } else {
        label = pointDate.toLocaleString('default', { month: 'short' });
      }
      
      data.push({
        label,
        aqi: Math.round(aqiValue),
        value: Math.round(aqiValue),
        category: getAqiCategory(aqiValue) as any,
        timestamp: pointDate.toISOString()
      });
    }
    
    return data;
  };

  // Use aqiData directly since fetchAqiData already provides the correct data for each time range
  const activeAqiData = useMemo(() => {
    if (isLoading.aqi || !aqiData.length) return [];

    return aqiData;
  }, [isLoading.aqi, aqiData, activeTab]);

  // Map Dashboard tabs to Analytics time ranges
  const getTimeRange = (tab: string): 'daily' | 'weekly' | 'monthly' | 'yearly' => {
    switch (tab) {
      case '24h': return 'daily';
      case 'week': return 'weekly';
      case 'month': return 'monthly';
      case 'year': return 'yearly';
      default: return 'daily';
    }
  };



  // Fetch AQI data based on selected time range
  const fetchAqiData = useCallback(async () => {
    if (!selectedCity) return;
    
    setIsLoadingFor('aqi', true);
    setAqiError(null);
    
    try {
      const cityCoords = CITY_COORDINATES[selectedCity.toLowerCase()] || CITY_COORDINATES['central-delhi'];
      const now = new Date();
      
      // Fetch environmental data which includes all time ranges
      const envData = await fetchEnvironmentalData(selectedCity);
      const timeRange = getTimeRange(activeTab);

      // Update environmental data state for other components
      setEnvironmentalData(envData);
      
      // Get the appropriate data for the current time range
      let rangeData = [];
      switch (timeRange) {
        case 'daily':
          rangeData = envData.timeRangeAverages.daily.map(item => ({
            label: item.hour,
            aqi: item.averageAqi,
            value: item.averageAqi,
            category: getAqiCategory(item.averageAqi) as 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous',
            timestamp: item.hour
          }));
          break;
          
        case 'weekly':
          rangeData = envData.timeRangeAverages.weekly.map((item) => ({
            label: item.week,
            aqi: item.averageAqi,
            value: item.averageAqi,
            category: getAqiCategory(item.averageAqi) as 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous',
            timestamp: item.week
          }));
          break;
          
        case 'monthly':
          rangeData = envData.timeRangeAverages.monthly.map(item => ({
            label: item.month,
            aqi: item.averageAqi,
            value: item.averageAqi,
            category: getAqiCategory(item.averageAqi) as 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous',
            timestamp: item.month
          }));
          break;
          
        case 'yearly':
          rangeData = envData.timeRangeAverages.yearly.map(item => ({
            label: item.year,
            aqi: item.averageAqi,
            value: item.averageAqi,
            category: getAqiCategory(item.averageAqi) as 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous',
            timestamp: item.year
          }));
          break;
      }
      
      // Update the data with the current tab's data
      setAqiData(rangeData);
      setLastUpdated(now.toLocaleTimeString());

      // Update data status
      setDataStatus({
        isReal: true,
        source: 'waqi', // Will be updated when we get real data
        lastUpdated: now.toLocaleTimeString(),
        city: selectedCity
      });
      
      // Try to fetch real data in the background for the most recent point
      if (rangeData.length > 0) {
        try {
          const currentAqi = await fetchRealAQI(cityCoords.lat, cityCoords.lng);
          if (currentAqi) {
            // Update data status with real source information
            setDataStatus(prev => ({
              ...prev,
              isReal: currentAqi.source !== 'fallback',
              source: currentAqi.source
            }));

            setAqiData(prevData => {
              const updated = [...prevData];
              const latest = { ...updated[updated.length - 1] };
              latest.aqi = currentAqi.aqi;
              latest.value = currentAqi.aqi;
              latest.category = getAqiCategory(currentAqi.aqi) as 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
              updated[updated.length - 1] = latest;
              return updated;
            });


          }
        } catch (error) {
          console.error('Failed to update with real AQI data:', error);
          setDataStatus(prev => ({
            ...prev,
            isReal: false,
            source: 'fallback'
          }));
        }
      }
      
    } catch (err) {
      console.error('Failed to generate AQI data:', err);
      setAqiError(`Unable to fetch real AQI data for ${selectedCity}. Using simulated data.`);

      // Update data status to indicate fallback
      setDataStatus({
        isReal: false,
        source: 'simulated',
        lastUpdated: new Date().toLocaleTimeString(),
        city: selectedCity
      });

      // Generate appropriate mock data based on the active tab
      const mockDataCount = {
        '24h': 24,
        'week': 7,
        'month': 4,
        'year': 12
      }[activeTab] || 24;

      const mockDataType = {
        '24h': 'hour',
        'week': 'day',
        'month': 'week',
        'year': 'month'
      }[activeTab] || 'hour';

      const fallbackData = generateMockAqiData(mockDataCount, mockDataType as any);
      setAqiData(fallbackData);
      setLastUpdated(`${new Date().toLocaleTimeString()} (Simulated)`);
    } finally {
      setIsLoadingFor('aqi', false);
    }
  }, [selectedCity, activeTab]);

  // Fetch AQI data when component mounts, selected city changes, or time range changes
  useEffect(() => {
    fetchAqiData();
  }, [fetchAqiData]);

  // Fetch CPCB real-time pollution data
  useEffect(() => {
    let mounted = true;
    let timeoutId: NodeJS.Timeout;

    const loadCpcbData = async () => {
      if (!mounted) return;
      
      setIsCpcbLoading(true);
      
      // Set a maximum timeout of 10 seconds
      timeoutId = setTimeout(() => {
        if (mounted && isCpcbLoading) {
          console.error('CPCB data fetch timeout - using fallback');
          setIsCpcbLoading(false);
          setCpcbDataReadings([]);
        }
      }, 10000);

      try {
        console.log('Fetching CPCB data for dashboard...');
        const readings = await fetchAllDataCenters();
        
        if (mounted) {
          clearTimeout(timeoutId);
          console.log('Fetched CPCB readings:', readings.length);
          setCpcbDataReadings(readings);
          
          // Calculate zone-wise AQI data
          const zoneData = calculateZoneWiseAQI(readings);
          setZoneAqiData(zoneData);
          console.log('Zone-wise AQI data:', zoneData);
          
          setIsCpcbLoading(false);
          
          // Update data status to indicate real data is available
          if (readings.length > 0) {
            setDataStatus(prev => ({
              ...prev,
              isReal: true,
              source: 'cpcb'
            }));
          }
        }
      } catch (error) {
        if (mounted) {
          clearTimeout(timeoutId);
          console.error('Failed to fetch CPCB data:', error);
          setCpcbDataReadings([]);
          setZoneAqiData([]);
          setIsCpcbLoading(false);
        }
      }
    };

    loadCpcbData();
    // Refresh CPCB data every 5 minutes
    const interval = setInterval(loadCpcbData, 5 * 60 * 1000);
    
    return () => {
      mounted = false;
      clearTimeout(timeoutId);
      clearInterval(interval);
    };
  }, []);

  // Mock data for other charts
  const mockAqiData: AqiDataPoint[] = useMemo(() => {
    // This is kept as fallback if needed
    const citySeed = selectedCity ? selectedCity.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) : 0;
    
    return Array.from({ length: 24 }, (_, i) => {
      const random = Math.sin(citySeed + i) * 10000;
      const aqiValue = Math.floor((random - Math.floor(random)) * 70) + 30;
      const categoryIndex = Math.floor((citySeed + i) % 5);
      const categories = ['Good', 'Moderate', 'Unhealthy', 'Very Unhealthy', 'Hazardous'] as const;
      
      return {
        label: `${i}:00`,
        aqi: aqiValue,
        value: aqiValue,
        category: categories[categoryIndex],
        timestamp: new Date(Date.now() - (24 - i) * 60 * 60 * 1000).toISOString()
      };
    });
  }, [selectedCity]);



  // Fetch data when city or tab changes
  useEffect(() => {
    if (!selectedCity) return;

    const fetchData = async () => {
      try {
        // Set loading states (excluding AQI which is handled separately)
        setIsLoading(prev => ({
          ...prev,
          streetLights: true,
          traffic: true,
          environmental: true
        }));

        // Mock data fetch - replace with actual API calls
        const mockFetch = <T,>(data: T, delay = 1000): Promise<T> =>
          new Promise(resolve => setTimeout(() => resolve(data), delay));

        // Fetch city-specific data
        const [lightData, trafData] = await Promise.all([
          mockFetch<{on: number, off: number, total: number}>({
            on: Math.round(120 + Math.random() * 30),
            off: Math.round(20 + Math.random() * 10),
            total: 150
          }),
          mockFetch<{current: number, average: number, trend: 'up' | 'down' | 'same'}>({
            current: Math.round(35 + Math.random() * 15),
            average: 38,
            trend: Math.random() > 0.5 ? 'up' : 'down'
          })
        ]);

        // Update state with fetched data
        setStreetLightData(lightData);
        setTrafficData(trafData);

        // Set last updated time
        setLastUpdated(new Date().toLocaleTimeString());
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(prev => ({
          ...prev,
          streetLights: false,
          traffic: false,
          environmental: false
        }));
      }
    };

    fetchData();

    // Note: Removed automatic polling to prevent excessive API calls
    // Data will only be fetched on page load or city change
  }, [selectedCity]); // Removed activeTab dependency since AQI is handled separately

  // Calculate average AQI from CPCB data
  const cpcbAverageAqi = useMemo(() => {
    if (cpcbDataReadings.length === 0) return null;
    const totalAqi = cpcbDataReadings.reduce((sum, reading) => sum + reading.aqi, 0);
    return Math.round(totalAqi / cpcbDataReadings.length);
  }, [cpcbDataReadings]);

  // Get CPCB data for selected city (zone-wise accuracy)
  const selectedCityCpcbData = useMemo(() => {
    if (!selectedCity || zoneAqiData.length === 0) return null;
    
    const citySanitized = selectedCity.toLowerCase().replace(/[-\s]/g, '');
    
    // Try to find matching zone
    let matchingZone = zoneAqiData.find(zone => {
      const zoneSanitized = zone.zone.toLowerCase().replace(/[-\s]/g, '');
      return zoneSanitized.includes(citySanitized) || citySanitized.includes(zoneSanitized);
    });
    
    // If no zone match, try to find matching stations directly
    if (!matchingZone && cpcbDataReadings.length > 0) {
      const matchingReadings = cpcbDataReadings.filter(reading => {
        const centerName = reading.center.name.toLowerCase().replace(/[-\s]/g, '');
        const centerLocation = reading.center.location.toLowerCase().replace(/[-\s]/g, '');
        const centerDistrict = reading.center.district.toLowerCase().replace(/[-\s]/g, '');
        
        return centerName.includes(citySanitized) || 
               centerLocation.includes(citySanitized) || 
               centerDistrict.includes(citySanitized) ||
               citySanitized.includes(centerName);
      });
      
      if (matchingReadings.length > 0) {
        const avgAqi = Math.round(
          matchingReadings.reduce((sum, r) => sum + r.aqi, 0) / matchingReadings.length
        );
        
        return {
          aqi: avgAqi,
          readings: matchingReadings,
          timestamp: new Date(),
          isZoneData: false
        };
      }
    }
    
    // Return zone data
    if (matchingZone) {
      return {
        aqi: matchingZone.aqi,
        readings: matchingZone.stations,
        timestamp: matchingZone.timestamp,
        zone: matchingZone.zone,
        stationCount: matchingZone.stationCount,
        pollutants: {
          pm25: matchingZone.avgPM25,
          pm10: matchingZone.avgPM10,
          no2: matchingZone.avgNO2
        },
        isZoneData: true
      };
    }
    
    return null;
  }, [selectedCity, zoneAqiData, cpcbDataReadings]);

  if (isLoading.streetLights || isLoading.traffic || isLoading.aqi || isLoading.environmental) {
    return (
      <div className="p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-10 w-48" />
        </div>

        {/* Metrics Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-6 w-24 mb-2" />
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-4 w-20" />
            </Card>
          ))}
        </div>

        {/* Charts Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card className="p-4">
            <Skeleton className="h-6 w-32 mb-4" />
            <Skeleton className="h-64 w-full" />
          </Card>
          <Card className="p-4">
            <Skeleton className="h-6 w-32 mb-4" />
            <Skeleton className="h-64 w-full" />
          </Card>
        </div>

        {/* Map Skeleton */}
        <Card className="p-4">
          <Skeleton className="h-6 w-32 mb-4" />
          <Skeleton className="h-80 w-full rounded-lg" />
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950 p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6 relative overflow-hidden">
      {/* Liquid Glass Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-radial from-blue-400/20 to-transparent rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/4 right-0 w-80 h-80 bg-gradient-radial from-purple-400/20 to-transparent rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-gradient-radial from-cyan-400/20 to-transparent rounded-full blur-3xl animate-pulse delay-2000" />
      </div>
      {/* Page Header */}
      <header className="sticky top-0 z-20 bg-white/10 dark:bg-gray-900/10 backdrop-blur-xl backdrop-filter pt-2 pb-4 sm:pt-0 sm:pb-6 -mx-3 sm:-mx-6 px-3 sm:px-6 border-b border-white/20 dark:border-gray-800/30 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
            <div className="space-y-2 relative p-4 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 dark:from-gray-800/20 dark:to-gray-900/10 backdrop-blur-sm border border-white/20 dark:border-gray-700/20 shadow-xl">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 dark:text-white drop-shadow-lg mb-2">
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 bg-clip-text text-transparent font-black tracking-tight">
                    {selectedCity ? `${selectedCity.charAt(0).toUpperCase() + selectedCity.slice(1)}` : 'City'}
                  </span>
                  <span className="absolute -inset-1 bg-gradient-to-r from-green-500/20 via-emerald-500/20 to-teal-500/20 blur-lg -z-10 rounded-lg"></span>
                </span>
                <span className="ml-3 text-gray-800 dark:text-gray-200 font-bold tracking-wide">Dashboard</span>
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-300 font-medium">
                <span className="inline-flex items-center gap-2">
                  <span className="text-xl text-green-600 dark:text-green-400 animate-pulse"></span>
                  <span className="bg-gradient-to-r from-gray-700 to-gray-600 dark:from-gray-300 dark:to-gray-400 bg-clip-text text-transparent">
                    Environmental monitoring and analytics for {selectedCity || 'your city'}
                  </span>
                </span>
              </p>
            </div>
            <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-3">
              <div className="text-xs sm:text-sm px-3 py-1.5 bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm rounded-xl border border-white/30 dark:border-gray-700/30 whitespace-nowrap shadow-lg">
                <span className="hidden sm:inline">Last updated: </span>
                <span className="font-medium">{new Date().toLocaleTimeString()}</span>
              </div>
              <button
                className="sm:hidden p-1.5 rounded-xl bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm border border-white/30 dark:border-gray-700/30 text-gray-600 dark:text-gray-300 hover:bg-white/30 dark:hover:bg-gray-700/30 transition-all duration-300 shadow-lg"
                onClick={fetchAqiData}
                aria-label="Refresh data"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Data Status Notification Banner */}
      {!dataStatus.isReal && dataStatus.source === 'simulated' && (
        <div className="max-w-7xl mx-auto mb-6 relative z-10">
          <div className="bg-amber-500/10 dark:bg-amber-900/20 backdrop-blur-sm border border-amber-200/30 dark:border-amber-800/30 rounded-2xl p-4 shadow-lg">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-amber-800 dark:text-amber-200">
                  Using Simulated AQI Data
                </h3>
                <div className="mt-2 text-sm text-amber-700 dark:text-amber-300">
                  <p>
                    Real-time AQI data is currently unavailable for {selectedCity}.
                    The dashboard is showing simulated data based on typical air quality patterns for this location.
                  </p>
                </div>
                <div className="mt-3">
                  <button
                    onClick={fetchAqiData}
                    className="bg-amber-500/20 dark:bg-amber-800/30 backdrop-blur-sm px-3 py-1.5 rounded-xl text-sm font-medium text-amber-800 dark:text-amber-200 hover:bg-amber-500/30 dark:hover:bg-amber-700/40 transition-all duration-300 border border-amber-300/30 dark:border-amber-700/30 shadow-lg"
                  >
                    Try to fetch real data
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto space-y-6 relative z-10">
        {/* Zone-wise AQI Data Section */}
        {selectedCityCpcbData && selectedCityCpcbData.isZoneData && (
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
          >
            <Card className="p-6 bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-200 dark:border-blue-800/30">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">{selectedCityCpcbData.zone} Zone</h3>
                  <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-700 dark:text-blue-300 font-medium">
                    CPCB
                  </span>
                </div>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {selectedCityCpcbData.aqi}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Based on {selectedCityCpcbData.stationCount} monitoring station{selectedCityCpcbData.stationCount !== 1 ? 's' : ''}
                </p>
              </div>
            </Card>
            
            {selectedCityCpcbData.pollutants && (
              <>
                <Card className="p-6 bg-gradient-to-br from-red-500/10 to-red-600/5 border-red-200 dark:border-red-800/30">
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">PM2.5</h3>
                    <div className="text-3xl font-bold text-red-600 dark:text-red-400">
                      {selectedCityCpcbData.pollutants.pm25.toFixed(1)}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      μg/m³
                    </p>
                  </div>
                </Card>
                
                <Card className="p-6 bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-orange-200 dark:border-orange-800/30">
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">PM10</h3>
                    <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                      {selectedCityCpcbData.pollutants.pm10.toFixed(1)}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      μg/m³
                    </p>
                  </div>
                </Card>
              </>
            )}
          </motion.section>
        )}

        {/* All Zones AQI Comparison */}
        {zoneAqiData.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-8"
          >
            <Card className="p-6 bg-white/10 dark:bg-gray-800/10 backdrop-blur-xl border border-white/20 dark:border-gray-700/20 shadow-xl">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">All Zones AQI Comparison</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">Real-time pollution levels across Delhi zones</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {zoneAqiData.map((zone, index) => (
                  <motion.div
                    key={zone.zone}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      zone.aqi <= 50 ? 'bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-700/50' :
                      zone.aqi <= 100 ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-700/50' :
                      zone.aqi <= 150 ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-300 dark:border-orange-700/50' :
                      zone.aqi <= 200 ? 'bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-700/50' :
                      zone.aqi <= 300 ? 'bg-purple-50 dark:bg-purple-900/20 border-purple-300 dark:border-purple-700/50' :
                      'bg-maroon-50 dark:bg-maroon-900/20 border-maroon-300 dark:border-maroon-700/50'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{zone.zone}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        zone.aqi <= 50 ? 'bg-green-200 dark:bg-green-700/50 text-green-800 dark:text-green-200' :
                        zone.aqi <= 100 ? 'bg-yellow-200 dark:bg-yellow-700/50 text-yellow-800 dark:text-yellow-200' :
                        zone.aqi <= 150 ? 'bg-orange-200 dark:bg-orange-700/50 text-orange-800 dark:text-orange-200' :
                        zone.aqi <= 200 ? 'bg-red-200 dark:bg-red-700/50 text-red-800 dark:text-red-200' :
                        zone.aqi <= 300 ? 'bg-purple-200 dark:bg-purple-700/50 text-purple-800 dark:text-purple-200' :
                        'bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                      }`}>
                        {zone.category}
                      </span>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                      {zone.aqi}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                      PM2.5: {zone.avgPM25} μg/m³ | PM10: {zone.avgPM10} μg/m³
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-500">
                      {zone.stationCount} station{zone.stationCount !== 1 ? 's' : ''}
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.section>
        )}

        {/* Enhanced Metrics Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
          {/* Temperature Card */}
          <EnhancedMetricCard
            title="Temperature"
            icon={<Thermometer className="w-5 h-5" />}
            data={{
              current: environmentalData?.current.temperature || 0,
              previous: environmentalData?.hourly?.[1]?.temperature || 0,
              unit: "°C",
              label: "Temperature"
            }}
            thresholds={{ good: 25, moderate: 30, poor: 35 }}
          >
            <div className="text-xs text-gray-500">
              Feels like {((environmentalData?.current.temperature || 0) + 2).toFixed(1)}°C
            </div>
          </EnhancedMetricCard>

          {/* Humidity Card */}
          <EnhancedMetricCard
            title="Humidity"
            icon={<Droplets className="w-5 h-5" />}
            data={{
              current: environmentalData?.current.humidity || 0,
              previous: environmentalData?.hourly?.[1]?.humidity || 0,
              unit: "%",
              label: "Humidity"
            }}
            thresholds={{ good: 60, moderate: 70, poor: 80 }}
          >
            <div className="text-xs text-gray-500">
              Optimal range: 40-60%
            </div>
          </EnhancedMetricCard>

          {/* Air Quality Card */}
          <EnhancedMetricCard
            title="Air Quality"
            icon={<Wind className="w-5 h-5" />}
            data={{
              current: selectedCityCpcbData?.aqi ?? environmentalData?.current.aqi.value ?? 0,
              previous: environmentalData?.hourly?.[1]?.aqi.value || 0,
              unit: "AQI",
              label: "Air Quality Index"
            }}
            thresholds={{ good: 50, moderate: 100, poor: 150 }}
          >
            <div className="text-xs text-gray-500">
              {getAqiCategory(selectedCityCpcbData?.aqi ?? environmentalData?.current.aqi.value ?? 0)}
              {selectedCityCpcbData && selectedCityCpcbData.isZoneData && (
                <span className="ml-2 font-semibold text-blue-600 dark:text-blue-400">(CPCB Zone Data)</span>
              )}
            </div>
          </EnhancedMetricCard>
        </section>

        {/* Enhanced Visualizations Section */}
        <section className="space-y-8">
          {/* Time Range Controls */}
          <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 bg-white/10 dark:bg-gray-800/10 backdrop-blur-xl backdrop-filter rounded-2xl border border-white/20 dark:border-gray-700/20 shadow-xl">
            {/* Liquid Glass Background */}
            <div className="absolute inset-0 opacity-30">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-400/20 via-purple-500/20 to-pink-500/20" />
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-radial from-white/20 to-transparent rounded-full blur-xl" />
            </div>
            
            <div className="relative z-10">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white drop-shadow-sm">
                Environmental Monitoring
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Real-time data visualization for {selectedCity}
              </p>
            </div>
            <div className="flex items-center gap-2 relative z-10">
              <div className="flex space-x-1 rounded-xl bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm p-1 border border-white/30 dark:border-gray-700/30 shadow-lg">
                {['24h', 'Week', 'Month', 'Year'].map((tab) => (
                  <button
                    key={tab}
                    className={`px-3 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-300 flex-1 sm:flex-none ${
                      (activeTab === '24h' && tab === '24h') ||
                      (activeTab === 'week' && tab === 'Week') ||
                      (activeTab === 'month' && tab === 'Month') ||
                      (activeTab === 'year' && tab === 'Year')
                        ? "bg-gradient-to-r from-[#6C5DD3] to-[#8B7ED8] text-white shadow-lg"
                        : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white hover:bg-white/20 dark:hover:bg-gray-700/20"
                    }`}
                    onClick={() => handleTabChange(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <button
                onClick={fetchAqiData}
                disabled={isLoading.aqi}
                className="p-2 rounded-xl bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm border border-white/30 dark:border-gray-700/30 hover:bg-white/30 dark:hover:bg-gray-700/30 transition-all duration-300 disabled:opacity-50 shadow-lg"
                title="Refresh data"
              >
                <RefreshCw className={`w-4 h-4 text-gray-600 dark:text-gray-400 ${isLoading.aqi ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Air Quality Visualization */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <h4 className="text-lg font-medium text-gray-900 dark:text-white">
                Air Quality Analysis
              </h4>
              <VisualizationControls
                visualizationType={airQualityVisualizationType}
                onVisualizationChange={(type) => setAirQualityVisualizationType(type as any)}
                availableTypes={airQualityVisualizationTypes}
              />
            </div>
            
            {isLoading.aqi ? (
              <Card className="p-8">
                <div className="flex items-center justify-center h-64">
                  <div className="animate-pulse flex flex-col items-center space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-40 bg-gray-200 rounded w-full"></div>
                  </div>
                </div>
              </Card>
            ) : aqiError ? (
              <Card className="p-8">
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <div className="text-amber-500 mb-2">{aqiError}</div>
                  <div className="text-sm text-gray-500 mb-4">
                    Showing {activeTab === '24h' ? '24-hour' : activeTab} AQI data for {selectedCity}.
                  </div>
                  <button
                    onClick={fetchAqiData}
                    className="mt-2 px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-sm flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Retry Real Data
                  </button>
                </div>
              </Card>
            ) : activeAqiData.length > 0 ? (
              <AirQualityVisualization
                data={activeAqiData.map(d => ({
                  x: d.label,
                  y: d.aqi,
                  pollutants: {
                    pm25: Math.random() * 50 + 10,
                    pm10: Math.random() * 80 + 20,
                    no2: Math.random() * 60 + 15,
                    so2: Math.random() * 40 + 5,
                    o3: Math.random() * 70 + 25,
                    co: Math.random() * 10 + 1
                  }
                }))}
                currentAqi={activeAqiData[activeAqiData.length - 1]?.aqi || 0}
                previousAqi={activeAqiData[activeAqiData.length - 2]?.aqi || 0}
                visualizationType={airQualityVisualizationType}
                timeRange={activeTab}
              />
            ) : (
              <Card className="p-8">
                <div className="flex items-center justify-center h-64 text-gray-500">
                  No AQI data available
                </div>
              </Card>
            )}
          </div>

          {/* Temperature and Humidity Visualizations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Temperature Visualization */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h4 className="text-lg font-medium text-gray-900 dark:text-white">
                  Temperature Analysis
                </h4>
                <VisualizationControls
                  visualizationType={temperatureVisualizationType}
                  onVisualizationChange={(type) => setTemperatureVisualizationType(type as any)}
                  availableTypes={temperatureVisualizationTypes}
                />
              </div>
              
              {environmentalData?.hourly ? (
                <TemperatureVisualization
                  data={environmentalData.hourly.slice(0, 24).map((hour: any, index: number) => ({
                    x: activeTab === '24h' ? `${index}:00` : 
                       activeTab === 'week' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][index % 7] :
                       activeTab === 'month' ? `Week ${Math.floor(index / 7) + 1}` :
                       `${2020 + index}`,
                    y: hour.temperature
                  }))}
                  currentTemp={environmentalData.current.temperature}
                  previousTemp={environmentalData.hourly[1]?.temperature || environmentalData.current.temperature}
                  visualizationType={temperatureVisualizationType}
                  timeRange={activeTab}
                />
              ) : (
                <Card className="p-8">
                  <div className="flex items-center justify-center h-64 text-gray-500">
                    Loading temperature data...
                  </div>
                </Card>
              )}
            </div>

            {/* Humidity Visualization */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h4 className="text-lg font-medium text-gray-900 dark:text-white">
                  Humidity Analysis
                </h4>
                <VisualizationControls
                  visualizationType={humidityVisualizationType}
                  onVisualizationChange={(type) => setHumidityVisualizationType(type as any)}
                  availableTypes={humidityVisualizationTypes}
                />
              </div>
              
              {environmentalData?.hourly ? (
                <HumidityVisualization
                  data={environmentalData.hourly.slice(0, 24).map((hour: any, index: number) => ({
                    x: activeTab === '24h' ? `${index}:00` : 
                       activeTab === 'week' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][index % 7] :
                       activeTab === 'month' ? `Week ${Math.floor(index / 7) + 1}` :
                       `${2020 + index}`,
                    y: hour.humidity
                  }))}
                  currentHumidity={environmentalData.current.humidity}
                  previousHumidity={environmentalData.hourly[1]?.humidity || environmentalData.current.humidity}
                  visualizationType={humidityVisualizationType}
                  timeRange={activeTab}
                />
              ) : (
                <Card className="p-8">
                  <div className="flex items-center justify-center h-64 text-gray-500">
                    Loading humidity data...
                  </div>
                </Card>
              )}
            </div>
          </div>
        </section>
      </main>



    </div>
  );
}
