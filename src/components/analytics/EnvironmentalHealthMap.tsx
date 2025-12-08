import { useState, useEffect } from 'react';
import Map, { Source, Layer, Marker } from 'react-map-gl';
import type { LayerProps } from 'react-map-gl';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Line, Area, AreaChart, Cell } from 'recharts';
import { Cloud, Droplets, Wind, Activity } from 'lucide-react';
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

// Enhanced Delhi NCR regions data with dynamic zones
const regions = [
  { id: 'north-west', name: 'North West', health: 95, color: '#ef4444', glowColor: '#dc2626', coordinates: [[77.05, 28.75], [77.15, 28.75], [77.15, 28.85], [77.05, 28.85]], type: 'critical' },
  { id: 'central', name: 'Central', health: 90, color: '#f97316', glowColor: '#ea580c', coordinates: [[77.15, 28.60], [77.25, 28.60], [77.25, 28.70], [77.15, 28.70]], type: 'high' },
  { id: 'north-east', name: 'North East', health: 88, color: '#f59e0b', glowColor: '#d97706', coordinates: [[77.25, 28.70], [77.40, 28.70], [77.40, 28.80], [77.25, 28.80]], type: 'moderate' },
  { id: 'south-west', name: 'South West', health: 81, color: '#3b82f6', glowColor: '#2563eb', coordinates: [[77.05, 28.45], [77.15, 28.45], [77.15, 28.60], [77.05, 28.60]], type: 'good' },
  { id: 'south-east', name: 'South East', health: 70, color: '#10b981', glowColor: '#059669', coordinates: [[77.25, 28.50], [77.40, 28.50], [77.40, 28.60], [77.25, 28.60]], type: 'excellent' },
  { id: 'industrial-zone', name: 'Industrial', health: 45, color: '#7f1d1d', glowColor: '#991b1b', coordinates: [[77.10, 28.70], [77.20, 28.70], [77.20, 28.75], [77.10, 28.75]], type: 'hazardous' },
  { id: 'green-belt', name: 'Green Belt', health: 92, color: '#22c55e', glowColor: '#16a34a', coordinates: [[77.30, 28.55], [77.35, 28.55], [77.35, 28.60], [77.30, 28.60]], type: 'excellent' },
];

// Enhanced sensor markers with more data
const sensors = [
  { id: 1, name: 'North West', lat: 28.80, lng: 77.10, color: '#ef4444', aqi: 165, status: 'critical' },
  { id: 2, name: 'Central', lat: 28.65, lng: 77.20, color: '#f97316', aqi: 145, status: 'unhealthy' },
  { id: 3, name: 'North East', lat: 28.75, lng: 77.32, color: '#f59e0b', aqi: 135, status: 'moderate' },
  { id: 4, name: 'South West', lat: 28.52, lng: 77.10, color: '#3b82f6', aqi: 95, status: 'good' },
  { id: 5, name: 'South East', lat: 28.55, lng: 77.32, color: '#10b981', aqi: 75, status: 'excellent' },
  { id: 6, name: 'Industrial', lat: 28.72, lng: 77.15, color: '#7f1d1d', aqi: 185, status: 'hazardous' },
  { id: 7, name: 'Green Belt', lat: 28.57, lng: 77.32, color: '#22c55e', aqi: 65, status: 'excellent' },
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
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [showWindFlow, setShowWindFlow] = useState(true);
  const [animateZones, setAnimateZones] = useState(true);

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

  // Create GeoJSON for regions with enhanced properties
  const regionsGeoJSON: any = {
    type: 'FeatureCollection',
    features: regions.map(region => ({
      type: 'Feature',
      properties: {
        id: region.id,
        name: region.name,
        health: region.health,
        color: region.color,
        glowColor: region.glowColor,
        type: region.type,
        isSelected: selectedZone === region.id
      },
      geometry: {
        type: 'Polygon',
        coordinates: [[...region.coordinates, region.coordinates[0]]]
      }
    }))
  };

  // Enhanced region layer with dynamic opacity based on selection
  const regionLayerStyle: LayerProps = {
    id: 'regions',
    type: 'fill',
    paint: {
      'fill-color': ['get', 'color'],
      'fill-opacity': [
        'case',
        ['boolean', ['get', 'isSelected'], false],
        0.7,
        animateZones ? 0.5 : 0.4
      ],
      'fill-outline-color': ['get', 'glowColor']
    }
  };

  // Enhanced border with glow effect
  const regionBorderStyle: LayerProps = {
    id: 'region-borders',
    type: 'line',
    paint: {
      'line-color': ['get', 'glowColor'],
      'line-width': [
        'case',
        ['boolean', ['get', 'isSelected'], false],
        4,
        2
      ],
      'line-opacity': 0.9,
      'line-blur': 2
    }
  };

  // Outer glow layer for zones
  const regionGlowStyle: LayerProps = {
    id: 'region-glow',
    type: 'line',
    paint: {
      'line-color': ['get', 'glowColor'],
      'line-width': 8,
      'line-opacity': 0.3,
      'line-blur': 6
    }
  };

  // Calculate overall health score
  const overallHealth = envData?.healthScore || regionData.healthScore;
  const healthTrend = Array.from({ length: 7 }, (_, i) => ({
    value: Math.max(0, Math.min(100, overallHealth + Math.sin(i * Math.PI / 3) * 8 + Math.random() * 5 - 2.5))
  }));

  return (
    <div className="h-screen w-full bg-[#0a0a0a] text-white flex relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Left Sidebar - Enhanced with animations */}
      <div className="w-80 bg-gradient-to-b from-[#111111] to-[#0a0a0a] p-6 space-y-4 overflow-y-auto relative z-10 border-r border-gray-800/50 shadow-2xl">
        {/* Environmental Health - Enhanced Card */}
        <div className="bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-md border border-slate-700/50 rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-gray-300">Environmental Health</h3>
            {loading && <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>}
          </div>
          <div className="text-xs text-gray-500 mb-4">{selectedCity.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</div>
          <div className="space-y-3">
            <div className="flex items-baseline gap-3">
              <span className="text-5xl font-black bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{overallHealth}%</span>
              <div>
                <span className="text-xs text-gray-400 block">Total Health</span>
                <span className="text-xs text-green-400">↑ 2.3%</span>
              </div>
            </div>
            
            {/* Health by nearby regions - Enhanced */}
            <div className="space-y-2 mt-4">
              {nearbyDistricts.slice(0, 5).map((districtId, idx) => {
                const districtData = getRegionData(districtId);
                const health = districtData.healthScore;
                return (
                  <div key={idx} className="flex items-center justify-between text-sm p-2 rounded-lg bg-slate-900/30 hover:bg-slate-800/50 transition-all duration-200 cursor-pointer group">
                    <div className="flex items-center gap-2">
                      <div 
                        className={`w-3 h-3 rounded-full shadow-lg group-hover:scale-125 transition-transform`} 
                        style={{ 
                          backgroundColor: districtData.color,
                          boxShadow: `0 0 10px ${districtData.color}60`
                        }} 
                      />
                      <span className="text-gray-300 font-medium group-hover:text-white transition-colors">{districtId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-white font-bold">{health}%</span>
                      <span className="text-xs text-gray-500 font-mono">{Math.round(health + Math.random() * 5 - 2.5)}%</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mini trend chart - Enhanced */}
            <div className="h-20 mt-4 bg-slate-900/30 rounded-lg p-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={healthTrend}>
                  <defs>
                    <linearGradient id="healthGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={regionData.color} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={regionData.color} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="value" stroke={regionData.color} strokeWidth={2} fill="url(#healthGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* CO2 Emissions - Enhanced Card */}
        <div className="bg-gradient-to-br from-orange-900/20 to-red-900/20 backdrop-blur-md border border-orange-700/30 rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-orange-300">CO₂ Emissions</h3>
            <Cloud className="w-4 h-4 text-orange-400" />
          </div>
          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-orange-400">{(regionData.baseCO2 / 1000).toFixed(1)}</span>
              <div>
                <span className="text-sm text-gray-400 block">Gg</span>
                <span className="text-xs text-red-400">↑ 12%</span>
              </div>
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

        {/* Water Consumption - Enhanced Card */}
        <div className="bg-gradient-to-br from-blue-900/20 to-cyan-900/20 backdrop-blur-md border border-blue-700/30 rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-blue-300">Water Consumption</h3>
            <Droplets className="w-4 h-4 text-blue-400" />
          </div>
          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-blue-400">{regionData.baseWater}k</span>
              <div>
                <span className="text-sm text-gray-400 block">m³</span>
                <span className="text-xs text-green-400">↓ 5%</span>
              </div>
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

      {/* Map Container - Enhanced */}
      <div className="flex-1 relative">
        {/* Top Navigation - Enhanced */}
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-10 flex gap-2 bg-gradient-to-r from-slate-900/95 to-slate-800/95 backdrop-blur-xl rounded-2xl p-2 shadow-2xl border border-slate-700/50">
          {['City', 'District', 'Street', 'Building'].map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                selectedTab === tab
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/30'
                  : 'text-gray-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Zone Selector - New Feature */}
        <div className="absolute top-24 left-6 z-10 bg-slate-900/95 backdrop-blur-xl rounded-2xl p-4 shadow-2xl border border-slate-700/50 max-w-xs">
          <h4 className="text-white font-bold text-sm mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
            Active Zones
          </h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {regions.map((region) => (
              <button
                key={region.id}
                onClick={() => setSelectedZone(selectedZone === region.id ? null : region.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl text-sm transition-all duration-300 ${
                  selectedZone === region.id
                    ? 'bg-slate-700/80 shadow-lg'
                    : 'bg-slate-800/50 hover:bg-slate-700/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded-full shadow-lg"
                    style={{ 
                      backgroundColor: region.color,
                      boxShadow: `0 0 15px ${region.color}60`
                    }}
                  />
                  <span className="text-white font-medium">{region.name}</span>
                </div>
                <span className="text-xs font-bold" style={{ color: region.color }}>
                  {region.health}%
                </span>
              </button>
            ))}
          </div>
          
          {/* Layer Controls */}
          <div className="mt-4 pt-4 border-t border-slate-700/50 space-y-2">
            <label className="flex items-center justify-between cursor-pointer group">
              <span className="text-sm text-gray-300 group-hover:text-white transition-colors font-medium">Wind Flow</span>
              <input
                type="checkbox"
                checked={showWindFlow}
                onChange={(e) => setShowWindFlow(e.target.checked)}
                className="w-10 h-5 rounded-full appearance-none bg-slate-700 checked:bg-blue-500 relative cursor-pointer transition-colors duration-300 before:content-[''] before:absolute before:w-4 before:h-4 before:rounded-full before:bg-white before:top-0.5 before:left-0.5 before:transition-transform before:duration-300 checked:before:translate-x-5"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer group">
              <span className="text-sm text-gray-300 group-hover:text-white transition-colors font-medium">Animate Zones</span>
              <input
                type="checkbox"
                checked={animateZones}
                onChange={(e) => setAnimateZones(e.target.checked)}
                className="w-10 h-5 rounded-full appearance-none bg-slate-700 checked:bg-purple-500 relative cursor-pointer transition-colors duration-300 before:content-[''] before:absolute before:w-4 before:h-4 before:rounded-full before:bg-white before:top-0.5 before:left-0.5 before:transition-transform before:duration-300 checked:before:translate-x-5"
              />
            </label>
          </div>
        </div>

        {/* Map */}
        <Map
          {...viewState}
          onMove={(evt: any) => setViewState(evt.viewState)}
          mapStyle="mapbox://styles/mapbox/dark-v11"
          mapboxAccessToken={MAPBOX_TOKEN}
          style={{ width: '100%', height: '100%' }}
        >
          {/* Enhanced Region Layers */}
          <Source id="regions" type="geojson" data={regionsGeoJSON}>
            <Layer {...regionLayerStyle} />
            <Layer {...regionGlowStyle} />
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

        {/* Enhanced Map Controls */}
        <div className="absolute bottom-6 left-6 flex flex-col gap-3 z-10">
          <button 
            onClick={() => setViewState(prev => ({ ...prev, zoom: prev.zoom + 0.5 }))}
            className="w-12 h-12 bg-gradient-to-br from-slate-900/95 to-slate-800/95 backdrop-blur-xl border border-slate-700/50 rounded-xl flex items-center justify-center hover:from-blue-500 hover:to-purple-500 transition-all duration-300 shadow-lg hover:shadow-blue-500/30 group"
          >
            <span className="text-2xl font-bold text-white group-hover:scale-110 transition-transform">+</span>
          </button>
          <button 
            onClick={() => setViewState(prev => ({ ...prev, zoom: prev.zoom - 0.5 }))}
            className="w-12 h-12 bg-gradient-to-br from-slate-900/95 to-slate-800/95 backdrop-blur-xl border border-slate-700/50 rounded-xl flex items-center justify-center hover:from-blue-500 hover:to-purple-500 transition-all duration-300 shadow-lg hover:shadow-blue-500/30 group"
          >
            <span className="text-2xl font-bold text-white group-hover:scale-110 transition-transform">−</span>
          </button>
          <button 
            onClick={() => setViewState(prev => ({ ...prev, pitch: prev.pitch === 0 ? 60 : 0 }))}
            className="w-12 h-12 bg-gradient-to-br from-slate-900/95 to-slate-800/95 backdrop-blur-xl border border-slate-700/50 rounded-xl flex items-center justify-center hover:from-purple-500 hover:to-pink-500 transition-all duration-300 shadow-lg hover:shadow-purple-500/30 group"
          >
            <Wind className="w-6 h-6 text-white group-hover:rotate-180 transition-transform duration-500" />
          </button>
          <button 
            onClick={() => setViewState(prev => ({ ...prev, bearing: prev.bearing + 45 }))}
            className="w-12 h-12 bg-gradient-to-br from-slate-900/95 to-slate-800/95 backdrop-blur-xl border border-slate-700/50 rounded-xl flex items-center justify-center hover:from-green-500 hover:to-teal-500 transition-all duration-300 shadow-lg hover:shadow-green-500/30 group"
          >
            <span className="text-xl group-hover:rotate-45 transition-transform duration-300">🧭</span>
          </button>
        </div>

        {/* Enhanced Sensor Markers */}
        {sensors.map((sensor) => (
          <Marker
            key={sensor.id}
            longitude={sensor.lng}
            latitude={sensor.lat}
          >
            <div className="relative group cursor-pointer">
              {/* Outer pulse ring */}
              <div className="absolute inset-0 animate-ping" style={{ animationDuration: '2s' }}>
                <div 
                  className={`w-16 h-16 rounded-full opacity-60`} 
                  style={{ 
                    backgroundColor: sensor.color,
                    boxShadow: `0 0 30px ${sensor.color}80`
                  }} 
                />
              </div>
              
              {/* Secondary pulse */}
              <div className="absolute inset-0 animate-pulse" style={{ animationDuration: '3s' }}>
                <div 
                  className={`w-16 h-16 rounded-full opacity-30`} 
                  style={{ backgroundColor: sensor.color }} 
                />
              </div>

              {/* Main marker */}
              <div 
                className={`relative w-16 h-16 rounded-full flex flex-col items-center justify-center shadow-2xl border-4 border-white/30 backdrop-blur-sm group-hover:scale-125 transition-transform duration-300`}
                style={{ 
                  background: `radial-gradient(circle at 30% 30%, ${sensor.color}ff, ${sensor.color}aa)`,
                  boxShadow: `0 0 40px ${sensor.color}aa, 0 0 80px ${sensor.color}60, inset 0 2px 10px rgba(255,255,255,0.3)`
                }}
              >
                <div className="text-white font-black text-lg drop-shadow-2xl">{sensor.aqi}</div>
                <div className="text-white text-[8px] font-bold uppercase opacity-80">{sensor.status}</div>
              </div>

              {/* Hover tooltip */}
              <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <div className="bg-slate-900/98 backdrop-blur-xl border border-slate-700/50 rounded-xl px-4 py-3 shadow-2xl whitespace-nowrap">
                  <div className="text-white font-bold text-sm mb-1">{sensor.name}</div>
                  <div className="text-xs text-gray-400">AQI: <span className="font-bold" style={{ color: sensor.color }}>{sensor.aqi}</span></div>
                </div>
                <div className="w-3 h-3 bg-slate-900 border-r border-b border-slate-700/50 transform rotate-45 absolute -bottom-1.5 left-1/2 -translate-x-1/2"></div>
              </div>
            </div>
          </Marker>
        ))}
      </div>

      {/* Right Sidebar - Enhanced */}
      <div className="w-80 bg-gradient-to-b from-[#111111] to-[#0a0a0a] p-6 space-y-4 overflow-y-auto relative z-10 border-l border-gray-800/50 shadow-2xl">
        {/* Weather Conditions - Enhanced Card */}
        <div className="bg-gradient-to-br from-cyan-900/20 to-blue-900/20 backdrop-blur-md border border-cyan-700/30 rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-cyan-300">Weather Conditions</h3>
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center bg-slate-900/30 rounded-lg p-3 hover:bg-slate-800/50 transition-all duration-200">
              <Cloud className="w-7 h-7 mx-auto mb-2 text-cyan-400" />
              <div className="text-3xl font-black text-cyan-400">{envData?.weather.temperature.toFixed(1) || '26.5'}</div>
              <div className="text-xs text-gray-400 font-bold">°C</div>
              <div className="text-[10px] text-gray-500 mt-1 font-medium">Temperature</div>
            </div>
            <div className="text-center bg-slate-900/30 rounded-lg p-3 hover:bg-slate-800/50 transition-all duration-200">
              <Droplets className="w-7 h-7 mx-auto mb-2 text-blue-400" />
              <div className="text-3xl font-black text-blue-400">{envData?.weather.humidity || 65}</div>
              <div className="text-xs text-gray-400 font-bold">%</div>
              <div className="text-[10px] text-gray-500 mt-1 font-medium">Humidity</div>
            </div>
            <div className="text-center bg-slate-900/30 rounded-lg p-3 hover:bg-slate-800/50 transition-all duration-200">
              <Wind className="w-7 h-7 mx-auto mb-2 text-teal-400" />
              <div className="text-3xl font-black text-teal-400">{envData?.weather.windSpeed?.toFixed(1) || '8.5'}</div>
              <div className="text-xs text-gray-400 font-bold">km/h</div>
              <div className="text-[10px] text-gray-500 mt-1 font-medium">Wind Speed</div>
            </div>
          </div>
        </div>

        {/* Rain Forecast - Enhanced Card */}
        <div className="bg-gradient-to-br from-blue-900/20 to-indigo-900/20 backdrop-blur-md border border-blue-700/30 rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-blue-300">Rain Forecast</h3>
            <Droplets className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-black text-blue-400">12</span>
            <div>
              <span className="text-sm text-gray-400 block">mm</span>
              <span className="text-xs text-green-400">Next 24h</span>
            </div>
          </div>
          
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

        {/* Air Quality - Enhanced Card */}
        <div className="bg-gradient-to-br from-red-900/20 to-orange-900/20 backdrop-blur-md border border-red-700/30 rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-red-300">Air Quality Index</h3>
            <Activity className="w-4 h-4 text-red-400" />
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div 
                className="text-6xl font-black bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent"
                style={{
                  textShadow: `0 0 30px ${regionData.color}60`
                }}
              >
                {envData?.aqi.value || regionData.baseAqi}
              </div>
              <div className="text-xs text-gray-300 flex-1 leading-relaxed font-medium">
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

            {/* Districts - Enhanced */}
            <div className="space-y-2 mt-4">
              {airQualityDistricts.map((district, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm p-3 rounded-lg bg-slate-900/30 hover:bg-slate-800/50 transition-all duration-200 group">
                  <span className="text-gray-300 font-medium group-hover:text-white transition-colors">{district.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-white font-bold">{district.value}</span>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                      district.status === 'Good' || district.status === 'Satisfactory' ? 'bg-green-500/20 text-green-400' :
                      district.status === 'Moderate' ? 'bg-yellow-500/20 text-yellow-400' :
                      district.status === 'Unhealthy' ? 'bg-orange-500/20 text-orange-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>{district.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pollutants - Enhanced Card */}
        <div className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 backdrop-blur-md border border-purple-700/30 rounded-xl p-5 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-purple-300">Pollutant Levels</h3>
            <Activity className="w-4 h-4 text-purple-400" />
          </div>
          <div className="space-y-2">
            <div className="h-40 bg-slate-900/30 rounded-lg p-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pollutantsData} layout="horizontal">
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 600 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af', fontWeight: 600 }} width={55} />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                    {pollutantsData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={`hsl(${280 - index * 40}, 70%, 60%)`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            {/* Pollutant Legend */}
            <div className="grid grid-cols-2 gap-2 mt-3">
              {pollutantsData.slice(0, 4).map((pollutant, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs bg-slate-900/30 rounded-lg p-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: `hsl(${280 - idx * 40}, 70%, 60%)` }}
                  />
                  <span className="text-gray-300 font-medium">{pollutant.name}</span>
                  <span className="text-white font-bold ml-auto">{pollutant.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
