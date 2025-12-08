import { useState, useEffect } from 'react';
import Map, { Source, Layer, Marker } from 'react-map-gl';
import type { LayerProps } from 'react-map-gl';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, Area, AreaChart } from 'recharts';
import { Cloud, Droplets, Wind } from 'lucide-react';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useCity } from '@/contexts/CityContext';
import { fetchRegionEnvironmentalData, type RegionEnvironmentalData } from '@/services/environmentalData';
import { LOCATION_COORDINATES } from '@/contexts/CityContext';

const MAPBOX_TOKEN = 'REDACTED';

// Region-specific realistic data generator
const getRegionData = (regionId: string) => {
  const regionProfiles: Record<string, {
    baseAqi: number;
    baseCO2: number;
    baseWater: number;
    healthScore: number;
    color: string;
  }> = {
    'central-delhi': { baseAqi: 135, baseCO2: 465, baseWater: 120, healthScore: 65, color: '#ef4444' },
    'north-delhi': { baseAqi: 145, baseCO2: 475, baseWater: 90, healthScore: 55, color: '#ef4444' },
    'south-delhi': { baseAqi: 115, baseCO2: 445, baseWater: 95, healthScore: 75, color: '#eab308' },
    'east-delhi': { baseAqi: 155, baseCO2: 485, baseWater: 80, healthScore: 50, color: '#ef4444' },
    'west-delhi': { baseAqi: 130, baseCO2: 460, baseWater: 85, healthScore: 68, color: '#ef4444' },
    'new-delhi': { baseAqi: 125, baseCO2: 455, baseWater: 100, healthScore: 72, color: '#eab308' },
    'noida': { baseAqi: 140, baseCO2: 470, baseWater: 110, healthScore: 62, color: '#ef4444' },
    'greater-noida': { baseAqi: 135, baseCO2: 465, baseWater: 105, healthScore: 68, color: '#ef4444' },
    'ghaziabad': { baseAqi: 150, baseCO2: 480, baseWater: 75, healthScore: 52, color: '#ef4444' },
    'gurugram': { baseAqi: 145, baseCO2: 475, baseWater: 115, healthScore: 58, color: '#ef4444' },
    'faridabad': { baseAqi: 155, baseCO2: 485, baseWater: 70, healthScore: 48, color: '#ef4444' },
    'sonipat': { baseAqi: 125, baseCO2: 455, baseWater: 65, healthScore: 75, color: '#eab308' },
    'meerut': { baseAqi: 135, baseCO2: 465, baseWater: 60, healthScore: 68, color: '#eab308' },
    'mayapuri': { baseAqi: 165, baseCO2: 495, baseWater: 85, healthScore: 42, color: '#dc2626' },
    'naraina': { baseAqi: 160, baseCO2: 490, baseWater: 88, healthScore: 45, color: '#dc2626' },
    'bawana': { baseAqi: 170, baseCO2: 500, baseWater: 82, healthScore: 38, color: '#dc2626' },
    'narela': { baseAqi: 175, baseCO2: 505, baseWater: 78, healthScore: 35, color: '#dc2626' },
    'wazirpur': { baseAqi: 168, baseCO2: 498, baseWater: 80, healthScore: 40, color: '#dc2626' },
    'okhla-industrial': { baseAqi: 172, baseCO2: 502, baseWater: 76, healthScore: 37, color: '#dc2626' },
    'ghazipur-landfill': { baseAqi: 185, baseCO2: 515, baseWater: 72, healthScore: 28, color: '#7f1d1d' },
    'bhalswa': { baseAqi: 180, baseCO2: 510, baseWater: 74, healthScore: 32, color: '#7f1d1d' },
    'okhla-landfill': { baseAqi: 182, baseCO2: 512, baseWater: 73, healthScore: 30, color: '#7f1d1d' },
    'ring-road': { baseAqi: 148, baseCO2: 478, baseWater: 92, healthScore: 55, color: '#ef4444' },
    'outer-ring-road': { baseAqi: 152, baseCO2: 482, baseWater: 88, healthScore: 52, color: '#ef4444' },
    'nh-48': { baseAqi: 155, baseCO2: 485, baseWater: 95, healthScore: 50, color: '#ef4444' },
    'dnd-flyway': { baseAqi: 145, baseCO2: 475, baseWater: 98, healthScore: 58, color: '#ef4444' },
    'ito-ashram': { baseAqi: 150, baseCO2: 480, baseWater: 90, healthScore: 54, color: '#ef4444' },
    'dhaula-kuan-airport': { baseAqi: 143, baseCO2: 473, baseWater: 100, healthScore: 60, color: '#ef4444' },
  };

  const profile = regionProfiles[regionId] || regionProfiles['central-delhi'];
  const hour = new Date().getHours();
  
  // Rush hour adjustments
  const rushHourMultiplier = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19) ? 1.2 : 1.0;
  
  return {
    ...profile,
    baseAqi: Math.round(profile.baseAqi * rushHourMultiplier + (Math.random() * 20 - 10)),
    baseCO2: Math.round(profile.baseCO2 * rushHourMultiplier + (Math.random() * 15 - 7.5)),
  };
};

// Delhi NCR regions data
const regions = [
  { id: 'north-west', name: 'North West', health: 95, color: '#ef4444', coordinates: [[77.05, 28.75], [77.15, 28.75], [77.15, 28.85], [77.05, 28.85]] },
  { id: 'central', name: 'Central', health: 90, color: '#ef4444', coordinates: [[77.15, 28.60], [77.25, 28.60], [77.25, 28.70], [77.15, 28.70]] },
  { id: 'north-east', name: 'North East', health: 88, color: '#ef4444', coordinates: [[77.25, 28.70], [77.40, 28.70], [77.40, 28.80], [77.25, 28.80]] },
  { id: 'south-west', name: 'South West', health: 81, color: '#3b82f6', coordinates: [[77.05, 28.45], [77.15, 28.45], [77.15, 28.60], [77.05, 28.60]] },
  { id: 'south-east', name: 'South East', health: 70, color: '#eab308', coordinates: [[77.25, 28.50], [77.40, 28.50], [77.40, 28.60], [77.25, 28.60]] },
];

// Sensor markers
const sensors = [
  { id: 1, name: 'North West', lat: 28.80, lng: 77.10, color: '#ef4444' },
  { id: 2, name: 'Central', lat: 28.65, lng: 77.20, color: '#ef4444' },
  { id: 3, name: 'North East', lat: 28.75, lng: 77.32, color: '#ef4444' },
  { id: 4, name: 'South West', lat: 28.52, lng: 77.10, color: '#3b82f6' },
  { id: 5, name: 'South East', lat: 28.55, lng: 77.32, color: '#eab308' },
];

export function EnvironmentalHealthMap() {
  const { selectedCity } = useCity();
  const [envData, setEnvData] = useState<RegionEnvironmentalData | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [viewState, setViewState] = useState({
    longitude: 77.22,
    latitude: 28.65,
    zoom: 10,
    pitch: 45,
    bearing: 0
  });

  const [selectedTab, setSelectedTab] = useState('City');

  // Fetch environmental data when region changes
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await fetchRegionEnvironmentalData(selectedCity);
        setEnvData(data);
        
        // Update map view to selected region
        const coords = LOCATION_COORDINATES[selectedCity];
        if (coords) {
          setViewState(prev => ({
            ...prev,
            longitude: coords.lng,
            latitude: coords.lat,
          }));
        }
      } catch (error) {
        console.error('Error loading environmental data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
    
    // Refresh data every 5 minutes
    const interval = setInterval(loadData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [selectedCity]);

  // Get region-specific data
  const regionData = getRegionData(selectedCity);

  // CO2 Emissions data - from envData or region specific
  const co2Total = envData?.co2 || regionData.baseCO2;
  const co2Data = [
    { name: 'Transportation', value: Math.round(co2Total * 0.35) },
    { name: 'Buildings', value: Math.round(co2Total * 0.28) },
    { name: 'Manufacturing', value: Math.round(co2Total * 0.22) },
    { name: 'Other', value: Math.round(co2Total * 0.15) },
  ];

  // Water Consumption data - from envData or region specific
  const waterTotal = envData?.waterConsumption || regionData.baseWater;
  const waterData = [
    { name: 'Residential', value: Math.round(waterTotal * 0.45) },
    { name: 'Commercial', value: Math.round(waterTotal * 0.30) },
    { name: 'Industrial', value: Math.round(waterTotal * 0.25) },
  ];

  // Rain Forecast data - realistic for Delhi
  const hour = new Date().getHours();
  const month = new Date().getMonth();
  const isMonsoon = month >= 5 && month <= 8;
  const rainForecastData = Array.from({ length: 7 }, (_, i) => {
    const forecastHour = (hour + i) % 24;
    const baseRain = isMonsoon ? 15 + Math.sin(forecastHour * Math.PI / 12) * 12 : 2 + Math.sin(forecastHour * Math.PI / 12) * 3;
    return {
      time: i === 0 ? 'Now' : `${forecastHour.toString().padStart(2, '0')}:00`,
      value: Math.max(0, Math.round(baseRain + Math.random() * 5))
    };
  });

  // Pollutants data - from real API or realistic fallback
  const pollutantsData = envData ? [
    { name: 'PM2.5', value: Math.round(envData.aqi.pollutants.pm25) },
    { name: 'PM10', value: Math.round(envData.aqi.pollutants.pm10) },
    { name: 'NO2', value: Math.round(envData.aqi.pollutants.no2) },
    { name: 'SO2', value: Math.round(envData.aqi.pollutants.so2) },
    { name: 'O3', value: Math.round(envData.aqi.pollutants.o3) },
  ] : [
    { name: 'PM2.5', value: Math.round(regionData.baseAqi * 0.6) },
    { name: 'PM10', value: Math.round(regionData.baseAqi * 0.9) },
    { name: 'NO2', value: Math.round(regionData.baseAqi * 0.5) },
    { name: 'SO2', value: Math.round(regionData.baseAqi * 0.4) },
    { name: 'O3', value: Math.round(regionData.baseAqi * 0.45) },
  ];

  // Air Quality by nearby districts
  const nearbyDistricts = ['central-delhi', 'north-delhi', 'south-delhi', 'east-delhi', 'west-delhi'];
  const airQualityDistricts = nearbyDistricts.map(districtId => {
    const districtData = getRegionData(districtId);
    const aqi = districtData.baseAqi;
    let status = 'Good';
    if (aqi > 300) status = 'Hazardous';
    else if (aqi > 200) status = 'Very Unhealthy';
    else if (aqi > 150) status = 'Unhealthy';
    else if (aqi > 100) status = 'Moderate';
    else if (aqi > 50) status = 'Satisfactory';
    
    return {
      name: districtId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      value: aqi,
      status
    };
  });

  // Create GeoJSON for regions
  const regionsGeoJSON: any = {
    type: 'FeatureCollection',
    features: regions.map(region => ({
      type: 'Feature',
      properties: {
        id: region.id,
        name: region.name,
        health: region.health,
        color: region.color
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[...region.coordinates, region.coordinates[0]]]
      }
    }))
  };

  const regionLayerStyle: LayerProps = {
    id: 'regions',
    type: 'fill',
    paint: {
      'fill-color': ['get', 'color'],
      'fill-opacity': 0.4,
      'fill-outline-color': ['get', 'color']
    }
  };

  const regionBorderStyle: LayerProps = {
    id: 'region-borders',
    type: 'line',
    paint: {
      'line-color': ['get', 'color'],
      'line-width': 2,
      'line-opacity': 0.8
    }
  };

  // Calculate overall health score
  const overallHealth = envData?.healthScore || regionData.healthScore;
  const healthTrend = Array.from({ length: 7 }, (_, i) => ({
    value: Math.max(0, Math.min(100, overallHealth + Math.sin(i * Math.PI / 3) * 8 + Math.random() * 5 - 2.5))
  }));

  return (
    <div className="h-screen w-full bg-[#0a0a0a] text-white flex">
      {/* Left Sidebar */}
      <div className="w-80 bg-[#111111] p-6 space-y-6 overflow-y-auto">
        {/* Environmental Health */}
        <div>
          <h3 className="text-sm text-gray-400 mb-3">Environmental Health - {selectedCity.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</h3>
          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold">{overallHealth}%</span>
              <span className="text-sm text-gray-400">Total Health</span>
              {loading && <span className="text-xs text-blue-400 animate-pulse">Loading...</span>}
            </div>
            
            {/* Health by nearby regions */}
            <div className="space-y-2">
              {nearbyDistricts.slice(0, 5).map((districtId, idx) => {
                const districtData = getRegionData(districtId);
                const health = districtData.healthScore;
                return (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: districtData.color }} />
                      <span className="text-gray-300">{districtId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-400">{health}%</span>
                      <span className="text-xs text-gray-500">{Math.round(health + Math.random() * 5 - 2.5)}%</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mini trend chart */}
            <div className="h-16 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={healthTrend}>
                  <Line type="monotone" dataKey="value" stroke={regionData.color} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* CO2 Emissions */}
        <div>
          <h3 className="text-sm text-gray-400 mb-3">CO₂ Emissions</h3>
          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">{(regionData.baseCO2 / 1000).toFixed(1)}</span>
              <span className="text-sm text-gray-400">Gg</span>
            </div>
            
            {/* Legend */}
            <div className="flex flex-wrap gap-2 text-xs">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-blue-500 rounded-sm" />
                <span className="text-gray-400">Transport</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-cyan-500 rounded-sm" />
                <span className="text-gray-400">Buildings</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-purple-500 rounded-sm" />
                <span className="text-gray-400">Industry</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-gray-500 rounded-sm" />
                <span className="text-gray-400">Other</span>
              </div>
            </div>

            {/* Bar Chart */}
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={co2Data}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#666' }} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Stats */}
            <div className="flex gap-4 text-xs">
              <div>
                <span className="text-gray-400">{Math.round(co2Data[0].value / 10)}k </span>
                <span className="text-red-500">MT ↑ {Math.round(15 + Math.random() * 20)}%</span>
              </div>
              <div>
                <span className="text-gray-400">{Math.round(co2Data[1].value / 10)}k </span>
                <span className="text-red-500">MT ↑ {Math.round(10 + Math.random() * 25)}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Water Consumption */}
        <div>
          <h3 className="text-sm text-gray-400 mb-3">Water Consumption</h3>
          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">{regionData.baseWater}k</span>
              <span className="text-sm text-gray-400">m³</span>
            </div>

            {/* Bar Chart */}
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={waterData}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#666' }} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative">
        {/* Top Navigation */}
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-10 flex gap-2 bg-[#1a1a1a]/80 backdrop-blur-sm rounded-lg p-1">
          {['City', 'District', 'Street', 'Building'].map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`px-4 py-2 rounded-md text-sm transition-colors ${
                selectedTab === tab
                  ? 'bg-[#2a2a2a] text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Map */}
        <Map
          {...viewState}
          onMove={(evt: any) => setViewState(evt.viewState)}
          mapStyle="mapbox://styles/mapbox/dark-v11"
          mapboxAccessToken={MAPBOX_TOKEN}
          style={{ width: '100%', height: '100%' }}
        >
          <Source id="regions" type="geojson" data={regionsGeoJSON}>
            <Layer {...regionLayerStyle} />
            <Layer {...regionBorderStyle} />
          </Source>

          {/* Sensor Markers */}
          {sensors.map((sensor) => (
            <Marker
              key={sensor.id}
              longitude={sensor.lng}
              latitude={sensor.lat}
            >
              <div className="relative">
                <div className="absolute inset-0 animate-ping">
                  <div className={`w-8 h-8 rounded-full opacity-75`} style={{ backgroundColor: sensor.color }} />
                </div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center`} style={{ backgroundColor: sensor.color }}>
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap text-xs bg-black/80 px-2 py-1 rounded">
                  {sensor.name}
                </div>
              </div>
            </Marker>
          ))}
        </Map>

        {/* Map Controls */}
        <div className="absolute bottom-6 left-6 flex flex-col gap-2">
          <button 
            onClick={() => setViewState(prev => ({ ...prev, zoom: prev.zoom + 0.5 }))}
            className="w-10 h-10 bg-[#1a1a1a]/80 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-[#2a2a2a] transition-colors"
          >
            <span className="text-xl">+</span>
          </button>
          <button 
            onClick={() => setViewState(prev => ({ ...prev, zoom: prev.zoom - 0.5 }))}
            className="w-10 h-10 bg-[#1a1a1a]/80 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-[#2a2a2a] transition-colors"
          >
            <span className="text-xl">−</span>
          </button>
          <button className="w-10 h-10 bg-[#1a1a1a]/80 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-[#2a2a2a] transition-colors">
            <Wind className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="w-80 bg-[#111111] p-6 space-y-6 overflow-y-auto">
        {/* Precipitation */}
        <div>
          <h3 className="text-sm text-gray-400 mb-3">Weather Conditions</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <Cloud className="w-6 h-6 mx-auto mb-2 text-gray-400" />
              <div className="text-2xl font-bold">{envData?.weather.temperature.toFixed(1) || '26.5'}</div>
              <div className="text-xs text-gray-400">°C</div>
              <div className="text-xs text-gray-500 mt-1">Temperature</div>
            </div>
            <div className="text-center">
              <Droplets className="w-6 h-6 mx-auto mb-2 text-gray-400" />
              <div className="text-2xl font-bold">{envData?.weather.humidity || 65}</div>
              <div className="text-xs text-gray-400">%</div>
              <div className="text-xs text-gray-500 mt-1">Humidity</div>
            </div>
            <div className="text-center">
              <Wind className="w-6 h-6 mx-auto mb-2 text-gray-400" />
              <div className="text-2xl font-bold">{envData?.weather.windSpeed?.toFixed(1) || '8.5'}</div>
              <div className="text-xs text-gray-400">km/h</div>
              <div className="text-xs text-gray-500 mt-1">Wind Speed</div>
            </div>
          </div>
        </div>

        {/* Rain Forecast */}
        <div>
          <h3 className="text-sm text-gray-400 mb-3">Rain Forecast</h3>
          <div className="text-3xl font-bold mb-4">12 <span className="text-sm text-gray-400">mm</span></div>
          
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rainForecastData}>
                <defs>
                  <linearGradient id="rainGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#666' }} />
                <YAxis tick={{ fontSize: 10, fill: '#666' }} />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" fillOpacity={1} fill="url(#rainGradient)" />
                <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Air Quality */}
        <div>
          <h3 className="text-sm text-gray-400 mb-3">Air Quality Index</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="text-5xl font-bold">{envData?.aqi.value || regionData.baseAqi}</div>
              <div className="text-xs text-gray-400 flex-1">
                {envData?.aqi.value ? (
                  envData.aqi.value <= 50 ? 'Air quality is satisfactory.' :
                  envData.aqi.value <= 100 ? 'Air quality is acceptable for most people.' :
                  envData.aqi.value <= 150 ? 'Sensitive groups may experience health effects.' :
                  envData.aqi.value <= 200 ? 'Everyone may begin to experience health effects.' :
                  'Health alert: everyone may experience serious health effects.'
                ) : (
                  regionData.baseAqi <= 50 ? 'Air quality is satisfactory.' :
                  regionData.baseAqi <= 100 ? 'Air quality is acceptable for most people.' :
                  regionData.baseAqi <= 150 ? 'Sensitive groups may experience health effects.' :
                  regionData.baseAqi <= 200 ? 'Everyone may begin to experience health effects.' :
                  'Health alert: everyone may experience serious health effects.'
                )}
              </div>
            </div>
            
            {envData?.aqi.source && (
              <div className="text-xs text-blue-400">
                Data source: {envData.aqi.source === 'google' ? 'Google Air Quality API' : 
                             envData.aqi.source === 'openweather' ? 'OpenWeather API' :
                             envData.aqi.source === 'waqi' ? 'World Air Quality Index' : 'Realistic Simulation'}
              </div>
            )}

            {/* Districts */}
            <div className="space-y-2">
              {airQualityDistricts.map((district, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm">
                  <span className="text-gray-300">{district.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">{district.value}</span>
                    <span className={`text-xs ${
                      district.status === 'Good' || district.status === 'Satisfactory' ? 'text-green-500' :
                      district.status === 'Moderate' ? 'text-yellow-500' :
                      district.status === 'Unhealthy' ? 'text-orange-500' :
                      'text-red-500'
                    }`}>● {district.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pollutants */}
        <div>
          <h3 className="text-sm text-gray-400 mb-3">Pollutants</h3>
          <div className="space-y-2">
            <div className="text-xs text-gray-500 mb-3">SO</div>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pollutantsData} layout="horizontal">
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#666' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#666' }} width={50} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
