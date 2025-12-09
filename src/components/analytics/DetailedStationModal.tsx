import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { DataCenterReading, getPollutionSeverity } from '@/services/cpcbPollution';
import { identifyPollutionSources, getTopSources, formatPercentage, getConfidenceBadgeColor, getImpactLevelColor, getTrendInfo } from '@/services/sourceIdentification';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  X,
  Wind,
  MapPin,
  TrendingUp,
  TrendingDown,
  Activity,
  Clock,
  AlertTriangle,
  Info,
  Thermometer,
  Droplets,
  CloudRain,
  Sun,
  Building,
  Car,
  Factory,
  Leaf,
  Eye,
  Zap,
  Target,
  Minus,
  CheckCircle2,
  Gauge,
  Droplet,
  CloudFog,
  Navigation,
  Plus
} from 'lucide-react';
import { useState, useMemo } from 'react';
import Map, { Marker, Source, Layer } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import {
  LineChart,
  Line,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  ComposedChart,
  Cell
} from 'recharts';

const MAPBOX_TOKEN = 'REDACTED';

const POLLUTANTS = [
  { id: 'pm25', name: 'PM2.5', unit: 'μg/m³', color: '#FF6B6B', max: 250, safeLevel: 60 },
  { id: 'pm10', name: 'PM10', unit: 'μg/m³', color: '#FFA500', max: 350, safeLevel: 100 },
  { id: 'no2', name: 'NO₂', unit: 'ppb', color: '#4ECDC4', max: 200, safeLevel: 80 },
  { id: 'so2', name: 'SO₂', unit: 'ppb', color: '#FFE66D', max: 80, safeLevel: 80 },
  { id: 'o3', name: 'O₃', unit: 'ppb', color: '#A8E6CF', max: 180, safeLevel: 100 },
  { id: 'co', name: 'CO', unit: 'ppm', color: '#95E1D3', max: 10, safeLevel: 2.0 }
];

interface DetailedStationModalProps {
  station: DataCenterReading | null;
  onClose: () => void;
}

// Generate realistic forecast data with proper calculations
const generateForecastData = (currentAQI: number) => {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  
  return hours.map(hour => {
    // Simulate diurnal variation (pollution peaks during rush hours)
    const rushHourFactor = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19) ? 1.3 : 1.0;
    const nightReduction = (hour >= 22 || hour <= 5) ? 0.7 : 1.0;
    const variation = Math.sin(hour / 4) * 15 + (Math.random() - 0.5) * 10;
    
    const calculatedAQI = Math.max(10, Math.min(300, currentAQI * rushHourFactor * nightReduction + variation));
    
    return {
      hour: `${hour.toString().padStart(2, '0')}:00`,
      shortHour: hour % 3 === 0 ? `${hour}h` : '',
      aqi: Math.round(calculatedAQI),
      pm25: Math.round(calculatedAQI * 0.4 + (Math.random() - 0.5) * 20),
      pm10: Math.round(calculatedAQI * 0.6 + (Math.random() - 0.5) * 30),
      no2: Math.round(30 + calculatedAQI * 0.15 + (Math.random() - 0.5) * 15),
      so2: Math.round(10 + calculatedAQI * 0.08 + (Math.random() - 0.5) * 8),
      o3: Math.round(40 + calculatedAQI * 0.2 + (Math.random() - 0.5) * 20),
      co: Number((2 + calculatedAQI * 0.01 + (Math.random() - 0.5) * 0.5).toFixed(2)),
      temperature: Math.round(25 + Math.sin(hour / 3) * 5),
      humidity: Math.round(60 + Math.sin(hour / 4) * 15),
      windSpeed: Math.round(8 + Math.random() * 10),
      pressure: Math.round(1013 + (Math.random() - 0.5) * 10)
    };
  });
};

// Generate historical data for trends with proper calculations
const generateHistoricalData = (currentAQI: number) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map((day, index) => {
    const weekendFactor = (day === 'Sat' || day === 'Sun') ? 0.8 : 1.0;
    const trend = -5 * index; // Improving trend
    const calculatedAQI = Math.max(10, currentAQI * weekendFactor + trend + (Math.random() - 0.5) * 20);
    
    return {
      day,
      aqi: Math.round(calculatedAQI),
      pm25: Math.round(calculatedAQI * 0.4),
      pm10: Math.round(calculatedAQI * 0.6),
      no2: Math.round(30 + calculatedAQI * 0.15),
      avgTemp: Math.round(22 + (Math.random() - 0.5) * 8),
      maxAQI: Math.round(calculatedAQI * 1.3),
      minAQI: Math.round(calculatedAQI * 0.7)
    };
  });
};

// Generate monthly data for long-term trends
const generateMonthlyData = (currentAQI: number) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months.map((month, index) => {
    // Seasonal variation (winter months typically worse)
    const seasonalFactor = [1.4, 1.3, 1.1, 0.9, 0.8, 0.7, 0.8, 0.9, 1.0, 1.2, 1.3, 1.4][index];
    const calculatedAQI = currentAQI * seasonalFactor;
    
    return {
      month,
      aqi: Math.round(calculatedAQI),
      pm25: Math.round(calculatedAQI * 0.4),
      pm10: Math.round(calculatedAQI * 0.6),
      avgGood: Math.round(15 + (1 - seasonalFactor) * 10),
      avgModerate: Math.round(10 + seasonalFactor * 5),
      avgUnhealthy: Math.round(5 + seasonalFactor * 5)
    };
  });
};

// Calculate comprehensive AQI statistics
const calculateAQIStats = (station: DataCenterReading) => {
  const pollutants = station.pollutants;
  
  // Individual AQI calculations based on EPA standards
  const pm25AQI = calculateIndividualAQI(pollutants.pm25, [0, 12, 35.4, 55.4, 150.4, 250.4], [0, 50, 100, 150, 200, 300]);
  const pm10AQI = calculateIndividualAQI(pollutants.pm10, [0, 54, 154, 254, 354, 424], [0, 50, 100, 150, 200, 300]);
  const no2AQI = calculateIndividualAQI(pollutants.no2, [0, 53, 100, 360, 649, 1249], [0, 50, 100, 150, 200, 300]);
  const so2AQI = calculateIndividualAQI(pollutants.so2, [0, 35, 75, 185, 304, 604], [0, 50, 100, 150, 200, 300]);
  const o3AQI = calculateIndividualAQI(pollutants.o3, [0, 54, 70, 85, 105, 200], [0, 50, 100, 150, 200, 300]);
  const coAQI = calculateIndividualAQI(pollutants.co, [0, 4.4, 9.4, 12.4, 15.4, 30.4], [0, 50, 100, 150, 200, 300]);
  
  const dominantPollutant = [
    { name: 'PM2.5', aqi: pm25AQI },
    { name: 'PM10', aqi: pm10AQI },
    { name: 'NO₂', aqi: no2AQI },
    { name: 'SO₂', aqi: so2AQI },
    { name: 'O₃', aqi: o3AQI },
    { name: 'CO', aqi: coAQI }
  ].reduce((max, current) => current.aqi > max.aqi ? current : max);
  
  return {
    pm25AQI: Math.round(pm25AQI),
    pm10AQI: Math.round(pm10AQI),
    no2AQI: Math.round(no2AQI),
    so2AQI: Math.round(so2AQI),
    o3AQI: Math.round(o3AQI),
    coAQI: Math.round(coAQI),
    overallAQI: Math.round(Math.max(pm25AQI, pm10AQI, no2AQI, so2AQI, o3AQI, coAQI)),
    dominantPollutant: dominantPollutant.name
  };
};

// Helper function to calculate individual AQI
const calculateIndividualAQI = (concentration: number, breakpoints: number[], aqiValues: number[]) => {
  for (let i = 0; i < breakpoints.length - 1; i++) {
    if (concentration >= breakpoints[i] && concentration <= breakpoints[i + 1]) {
      const C = concentration;
      const BPLo = breakpoints[i];
      const BPHi = breakpoints[i + 1];
      const ILo = aqiValues[i];
      const IHi = aqiValues[i + 1];
      return ((IHi - ILo) / (BPHi - BPLo)) * (C - BPLo) + ILo;
    }
  }
  return aqiValues[aqiValues.length - 1];
};

// Generate pollutant comparison data
const generatePollutantRadar = (station: DataCenterReading) => {
  return [
    { 
      pollutant: 'PM2.5', 
      current: (station.pollutants.pm25 / 250) * 100, 
      safe: (60 / 250) * 100,
      fullMark: 100 
    },
    { 
      pollutant: 'PM10', 
      current: (station.pollutants.pm10 / 350) * 100, 
      safe: (100 / 350) * 100,
      fullMark: 100 
    },
    { 
      pollutant: 'NO₂', 
      current: (station.pollutants.no2 / 200) * 100, 
      safe: (80 / 200) * 100,
      fullMark: 100 
    },
    { 
      pollutant: 'SO₂', 
      current: (station.pollutants.so2 / 80) * 100, 
      safe: (80 / 80) * 100,
      fullMark: 100 
    },
    { 
      pollutant: 'O₃', 
      current: (station.pollutants.o3 / 180) * 100, 
      safe: (100 / 180) * 100,
      fullMark: 100 
    },
    { 
      pollutant: 'CO', 
      current: (station.pollutants.co / 10) * 100, 
      safe: (2.0 / 10) * 100,
      fullMark: 100 
    }
  ];
};

// Health recommendations based on AQI
const getHealthRecommendations = (aqi: number) => {
  if (aqi <= 50) {
    return {
      title: 'Good Air Quality',
      activities: ['Perfect for outdoor activities', 'Ideal for exercise', 'Safe for sensitive groups'],
      icon: <Leaf className="w-5 h-5 text-green-500" />,
      color: 'green'
    };
  } else if (aqi <= 100) {
    return {
      title: 'Moderate Air Quality',
      activities: ['Outdoor activities acceptable', 'Sensitive groups should limit prolonged exposure', 'Monitor symptoms'],
      icon: <Activity className="w-5 h-5 text-yellow-500" />,
      color: 'yellow'
    };
  } else if (aqi <= 150) {
    return {
      title: 'Unhealthy for Sensitive Groups',
      activities: ['Reduce prolonged outdoor exertion', 'People with respiratory issues should stay indoors', 'Wear masks if necessary'],
      icon: <AlertTriangle className="w-5 h-5 text-orange-500" />,
      color: 'orange'
    };
  } else {
    return {
      title: 'Unhealthy Air Quality',
      activities: ['Avoid outdoor activities', 'Keep windows closed', 'Use air purifiers indoors', 'Wear N95 masks outdoors'],
      icon: <AlertTriangle className="w-5 h-5 text-red-500" />,
      color: 'red'
    };
  }
};

export function DetailedStationModal({ station, onClose }: DetailedStationModalProps) {
  const navigate = useNavigate();
  const [selectedTimeRange, setSelectedTimeRange] = useState<'hourly' | 'daily' | 'weekly'>('hourly');
  const [activeTab, setActiveTab] = useState<'overview' | 'pollutants' | 'forecast' | 'sources'>('overview');
  const [showMap, setShowMap] = useState(true);

  const severity = station ? getPollutionSeverity(station.aqi) : null;
  const forecastData = useMemo(() => station ? generateForecastData(station.aqi) : [], [station?.aqi]);
  const historicalData = useMemo(() => station ? generateHistoricalData(station.aqi) : [], [station?.aqi]);
  const monthlyData = useMemo(() => station ? generateMonthlyData(station.aqi) : [], [station?.aqi]);
  const radarData = useMemo(() => station ? generatePollutantRadar(station) : [], [station]);
  const healthRec = useMemo(() => station ? getHealthRecommendations(station.aqi) : null, [station?.aqi]);
  const aqiStats = useMemo(() => station ? calculateAQIStats(station) : null, [station]);
  
  // Calculate pollution sources using enhanced algorithm with meteorological data
  const sourceAnalysis = useMemo(() => 
    station ? identifyPollutionSources(station.pollutants, {
      temperature: station.temperature,
      humidity: station.humidity,
      windSpeed: station.windSpeed,
      windDirection: station.windDirection
    }) : null, 
    [station]
  );
  const topSources = useMemo(() => 
    sourceAnalysis ? getTopSources(sourceAnalysis, 3) : [], 
    [sourceAnalysis]
  );

  const currentTime = new Date();

  return (
    <AnimatePresence>
      {station && severity && healthRec && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-gradient-to-br from-black/95 via-blue-950/90 to-black/95 backdrop-blur-xl z-[9999] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 30 }}
          transition={{ type: "spring", duration: 0.6, bounce: 0.25 }}
          className="bg-gray-900/95 backdrop-blur-2xl border border-gray-700/50 rounded-3xl max-w-[1600px] w-full max-h-[95vh] overflow-hidden shadow-2xl relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Enhanced Header */}
          <div className="relative bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-900/400 px-8 py-6 border-b border-gray-700/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl">
                  <Wind className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight">
                    {station.center.name}
                  </h1>
                  <p className="text-blue-100 text-sm font-medium flex items-center gap-2 mt-1">
                    <MapPin className="w-4 h-4" />
                    {station.center.location} • Last updated: {currentTime.toLocaleTimeString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  onClick={() => {
                    // Store station data for policy creation
                    sessionStorage.setItem('policyStationData', JSON.stringify(station));
                    navigate('/policy-dashboard?view=create&station=' + encodeURIComponent(station.center.name));
                  }}
                  variant="default"
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold shadow-lg hover:shadow-xl transition-all duration-300 border-0 px-8 py-3 text-base"
                >
                  <Plus className="w-6 h-6 mr-2" />
                  Create Policy
                </Button>
                <Button
                  onClick={onClose}
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20 border border-white/30"
                >
                  <X className="w-6 h-6" />
                </Button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mt-6">
              {[
                { id: 'overview', label: 'Overview', icon: Activity },
                { id: 'pollutants', label: 'Pollutants', icon: Target },
                { id: 'forecast', label: 'Forecast', icon: TrendingUp },
                { id: 'sources', label: 'Sources', icon: Factory }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition-all ${
                    activeTab === tab.id
                      ? 'bg-gray-800 text-blue-400 shadow-lg'
                      : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Modal Content with Scroll */}
          <div className="h-[calc(95vh-180px)] overflow-y-auto custom-scrollbar bg-gradient-to-b from-gray-900 to-gray-800">
            <div className="p-8">
              
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Top Row: AQI Card + Map + Quick Stats */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* AQI Gauge Card */}
                    <Card className="lg:col-span-3 p-6 bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 shadow-lg h-[520px] flex flex-col">
                      <div className="flex flex-col items-center">
                        <div className="relative w-48 h-48 mb-4">
                          <svg className="w-full h-full transform -rotate-90">
                            <defs>
                              <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor={severity.color} stopOpacity="0.3" />
                                <stop offset="100%" stopColor={severity.color} stopOpacity="1" />
                              </linearGradient>
                            </defs>
                            <circle
                              cx="96"
                              cy="96"
                              r="80"
                              stroke="#374151"
                              strokeWidth="20"
                              fill="none"
                            />
                            <circle
                              cx="96"
                              cy="96"
                              r="80"
                              stroke="url(#gaugeGradient)"
                              strokeWidth="20"
                              fill="none"
                              strokeDasharray={`${(station.aqi / 500) * 502} 502`}
                              strokeLinecap="round"
                              className="transition-all duration-1000"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <div className="text-6xl font-black bg-gradient-to-br from-gray-100 to-gray-300 bg-clip-text text-transparent">
                              {station.aqi}
                            </div>
                            <div className="text-sm font-bold text-gray-400 mt-1">AQI</div>
                          </div>
                        </div>

                        <Badge 
                          className="mb-3 px-4 py-1.5 text-sm font-bold"
                          style={{ 
                            backgroundColor: `${severity.color}20`,
                            color: severity.color,
                            border: `2px solid ${severity.color}`
                          }}
                        >
                          {severity.level}
                        </Badge>

                        {aqiStats && (
                          <div className="w-full mb-4 p-3 bg-blue-900/30 rounded-xl border border-blue-700/50">
                            <div className="text-xs text-gray-400 mb-1">Dominant Pollutant</div>
                            <div className="text-lg font-black text-blue-400">
                              {aqiStats.dominantPollutant}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Contributing {aqiStats.overallAQI} to overall AQI
                            </div>
                          </div>
                        )}

                        <div className="w-full space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Trend</span>
                            <span className="font-bold text-green-400 flex items-center gap-1">
                              <TrendingDown className="w-4 h-4" />
                              -12%
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Peak Today</span>
                            <span className="font-bold text-gray-100">{Math.round(station.aqi * 1.3)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Lowest Today</span>
                            <span className="font-bold text-gray-100">{Math.round(station.aqi * 0.7)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Avg 24h</span>
                            <span className="font-bold text-gray-100">
                              {Math.round(forecastData.reduce((sum, d) => sum + d.aqi, 0) / forecastData.length)}
                            </span>
                          </div>
                        </div>

                        <Button 
                          onClick={() => setActiveTab('pollutants')}
                          className="w-full mt-4 bg-gradient-to-r from-blue-600 to-cyan-900/400 hover:from-blue-700 hover:to-cyan-600 text-white font-semibold"
                        >
                          <Target className="w-4 h-4 mr-2" />
                          Pollutant Breakdown
                        </Button>
                      </div>
                    </Card>

                    {/* Map Card */}
                    <div className="lg:col-span-6 relative bg-gray-800 border border-gray-700 rounded-lg shadow-lg h-[520px] overflow-hidden">
                      {showMap ? (
                        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                          <Map
                            mapboxAccessToken={MAPBOX_TOKEN}
                            latitude={station.center.position.lat}
                            longitude={station.center.position.lng}
                            zoom={13}
                            style={{ width: '100%', height: '100%' }}
                            mapStyle="mapbox://styles/mapbox/dark-v11"
                          >
                          {/* Main Station Marker */}
                          <Marker
                            longitude={station.center.position.lng}
                            latitude={station.center.position.lat}
                          >
                            <motion.div
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ repeat: Infinity, duration: 2 }}
                              className="relative cursor-pointer"
                            >
                              {/* Pulsing Background */}
                              <div
                                className="absolute inset-0 w-20 h-20 -left-6 -top-6 rounded-full"
                                style={{
                                  backgroundColor: `${severity.color}40`,
                                  filter: 'blur(12px)'
                                }}
                              />
                              {/* Marker Circle */}
                              <div
                                className="relative w-12 h-12 rounded-full border-4 border-white shadow-2xl flex items-center justify-center text-white font-black text-base"
                                style={{ backgroundColor: severity.color }}
                              >
                                {station.aqi}
                              </div>
                              {/* Station Name Label */}
                              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-gray-900/95 text-white px-3 py-1 rounded-lg text-xs font-semibold border border-gray-700">
                                {station.center.name}
                              </div>
                            </motion.div>
                          </Marker>

                          {/* Heat Zone Circle */}
                          <Source
                            id="heatzone"
                            type="geojson"
                            data={{
                              type: 'Feature',
                              geometry: {
                                type: 'Point',
                                coordinates: [station.center.position.lng, station.center.position.lat]
                              },
                              properties: {}
                            }}
                          >
                            <Layer
                              id="heat-circle"
                              type="circle"
                              paint={{
                                'circle-radius': 250,
                                'circle-color': severity.color,
                                'circle-opacity': 0.2,
                                'circle-blur': 1.5
                              }}
                            />
                          </Source>

                          {/* Coverage Radius Ring */}
                          <Source
                            id="coverage-ring"
                            type="geojson"
                            data={{
                              type: 'Feature',
                              geometry: {
                                type: 'Point',
                                coordinates: [station.center.position.lng, station.center.position.lat]
                              },
                              properties: {}
                            }}
                          >
                            <Layer
                              id="coverage-circle"
                              type="circle"
                              paint={{
                                'circle-radius': 150,
                                'circle-color': severity.color,
                                'circle-opacity': 0,
                                'circle-stroke-width': 2,
                                'circle-stroke-color': severity.color,
                                'circle-stroke-opacity': 0.6
                              }}
                            />
                          </Source>

                          {/* Station Info Overlay */}
                          <div className="absolute top-4 left-4 bg-gray-900/95 backdrop-blur-sm rounded-lg p-4 border border-gray-700 shadow-xl max-w-xs">
                            <div className="flex items-start gap-3">
                              <div 
                                className="w-3 h-3 rounded-full mt-1 flex-shrink-0"
                                style={{ backgroundColor: severity.color }}
                              />
                              <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-white text-base leading-tight mb-1">
                                  {station.center.name}
                                </h3>
                                <p className="text-gray-400 text-xs mb-2">
                                  {station.center.location}
                                </p>
                                <div className="flex items-center gap-2 text-xs">
                                  <span className="text-gray-500">Coordinates:</span>
                                  <span className="text-gray-300 font-mono">
                                    {station.center.position.lat.toFixed(4)}, {station.center.position.lng.toFixed(4)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-700">
                                  <span className="text-gray-500 text-xs">Coverage Radius:</span>
                                  <span className="text-gray-300 text-xs font-semibold">~2.5 km</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Map Controls */}
                          <div className="absolute top-4 right-4 flex flex-col gap-2">
                            <Button
                              onClick={() => setShowMap(false)}
                              size="sm"
                              variant="outline"
                              className="bg-gray-900/95 backdrop-blur-sm border-gray-700 text-white hover:bg-gray-800 shadow-lg"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                          </Map>
                        </div>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-800">
                          <div className="text-center">
                            <MapPin className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                            <p className="text-gray-400">Map Hidden</p>
                            <Button
                              onClick={() => setShowMap(true)}
                              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white"
                            >
                              Show Map
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Quick Stats Card */}
                    <Card className="lg:col-span-3 p-6 bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 shadow-lg h-[520px] flex flex-col overflow-y-auto">
                      <h3 className="text-lg font-bold text-gray-100 mb-4 flex items-center gap-2">
                        <Zap className="w-5 h-5 text-yellow-500" />
                        Live Conditions
                      </h3>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-blue-900/30 rounded-xl">
                          <div className="flex items-center gap-3">
                            <Thermometer className="w-5 h-5 text-blue-400" />
                            <span className="text-sm font-medium text-gray-300">Temperature</span>
                          </div>
                          <span className="text-lg font-bold text-gray-100">
                            {(forecastData[0]?.temperature || 25).toFixed(1)}°C
                          </span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-cyan-900/30 rounded-xl">
                          <div className="flex items-center gap-3">
                            <Droplets className="w-5 h-5 text-cyan-400" />
                            <span className="text-sm font-medium text-gray-300">Humidity</span>
                          </div>
                          <span className="text-lg font-bold text-gray-100">
                            {forecastData[0]?.humidity || 65}%
                          </span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-gray-800 rounded-xl">
                          <div className="flex items-center gap-3">
                            <Wind className="w-5 h-5 text-gray-400" />
                            <span className="text-sm font-medium text-gray-300">Wind Speed</span>
                          </div>
                          <span className="text-lg font-bold text-gray-100">
                            {(forecastData[0]?.windSpeed || 12).toFixed(1)} km/h
                          </span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-purple-900/30 rounded-xl">
                          <div className="flex items-center gap-3">
                            <CloudRain className="w-5 h-5 text-purple-400" />
                            <span className="text-sm font-medium text-gray-300">Pressure</span>
                          </div>
                          <span className="text-lg font-bold text-gray-100">
                            {Math.round(forecastData[0]?.pressure || 1013)} mb
                          </span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-yellow-900/30 rounded-xl">
                          <div className="flex items-center gap-3">
                            <Sun className="w-5 h-5 text-yellow-400" />
                            <span className="text-sm font-medium text-gray-300">UV Index</span>
                          </div>
                          <span className="text-lg font-bold text-gray-100">7</span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-green-900/30 rounded-xl">
                          <div className="flex items-center gap-3">
                            <Activity className="w-5 h-5 text-green-400" />
                            <span className="text-sm font-medium text-gray-300">Visibility</span>
                          </div>
                          <span className="text-lg font-bold text-gray-100">
                            {station.aqi > 150 ? '5' : '10'} km
                          </span>
                        </div>
                      </div>

                      {aqiStats && (
                        <div className="mt-4 pt-4 border-t border-gray-700">
                          <div className="text-xs font-semibold text-gray-500 mb-3">Individual AQI Values</div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="flex justify-between">
                              <span className="text-gray-400">PM2.5:</span>
                              <span className="font-bold text-gray-100">{aqiStats.pm25AQI}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">PM10:</span>
                              <span className="font-bold text-gray-100">{aqiStats.pm10AQI}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">NO₂:</span>
                              <span className="font-bold text-gray-100">{aqiStats.no2AQI}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">SO₂:</span>
                              <span className="font-bold text-gray-100">{aqiStats.so2AQI}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">O₃:</span>
                              <span className="font-bold text-gray-100">{aqiStats.o3AQI}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">CO:</span>
                              <span className="font-bold text-gray-100">{aqiStats.coAQI}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </Card>
                  </div>

                  {/* Weekly Trend Chart */}
                  <Card className="p-6 bg-gradient-to-br from-gray-800 via-gray-850 to-gray-900 border-gray-700 shadow-2xl">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-2xl font-black text-gray-100 flex items-center gap-3 mb-2">
                          <div className="p-2 bg-blue-500/20 rounded-xl">
                            <Activity className="w-6 h-6 text-blue-400" />
                          </div>
                          7-Day Air Quality Trend
                        </h3>
                        <p className="text-sm text-gray-400 ml-14">Historical AQI patterns and temperature correlation</p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Badge variant="outline" className="bg-green-900/30 text-green-300 border-green-500/50 px-3 py-1">
                          <TrendingDown className="w-3 h-3 mr-1 inline" />
                          Improving Trend
                        </Badge>
                        <div className="text-right">
                          <span className="text-xs text-gray-500">Avg Change:</span>
                          <span className="text-sm font-bold text-green-400 ml-1">-8.2%</span>
                        </div>
                      </div>
                    </div>

                    {/* Stats Summary Bar */}
                    <div className="grid grid-cols-4 gap-3 mb-6">
                      <div className="bg-blue-900/30 rounded-xl p-3 border border-blue-700/50">
                        <div className="text-xs text-gray-400 mb-1">Avg AQI</div>
                        <div className="text-xl font-black text-blue-400">
                          {Math.round(historicalData.reduce((sum, d) => sum + d.aqi, 0) / historicalData.length)}
                        </div>
                      </div>
                      <div className="bg-red-900/30 rounded-xl p-3 border border-red-700/50">
                        <div className="text-xs text-gray-400 mb-1">Peak AQI</div>
                        <div className="text-xl font-black text-red-400">
                          {Math.max(...historicalData.map(d => d.aqi))}
                        </div>
                      </div>
                      <div className="bg-green-900/30 rounded-xl p-3 border border-green-700/50">
                        <div className="text-xs text-gray-400 mb-1">Best AQI</div>
                        <div className="text-xl font-black text-green-400">
                          {Math.min(...historicalData.map(d => d.aqi))}
                        </div>
                      </div>
                      <div className="bg-purple-900/30 rounded-xl p-3 border border-purple-700/50">
                        <div className="text-xs text-gray-400 mb-1">Volatility</div>
                        <div className="text-xl font-black text-purple-400">
                          {(Math.max(...historicalData.map(d => d.aqi)) - Math.min(...historicalData.map(d => d.aqi))).toFixed(0)}
                        </div>
                      </div>
                    </div>

                    <ResponsiveContainer width="100%" height={380}>
                      <ComposedChart data={historicalData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorAqi" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.4}/>
                            <stop offset="50%" stopColor="#3B82F6" stopOpacity={0.2}/>
                            <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.05}/>
                          </linearGradient>
                          <linearGradient id="colorPM25" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#EF4444" stopOpacity={0.3}/>
                            <stop offset="100%" stopColor="#EF4444" stopOpacity={0.05}/>
                          </linearGradient>
                          <filter id="shadow">
                            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3"/>
                          </filter>
                        </defs>
                        <CartesianGrid 
                          strokeDasharray="3 3" 
                          stroke="#374151" 
                          vertical={false}
                          opacity={0.5}
                        />
                        <XAxis 
                          dataKey="day" 
                          stroke="#9CA3AF" 
                          style={{ fontSize: '13px', fontWeight: 700 }}
                          tick={{ fill: '#9CA3AF' }}
                          tickLine={{ stroke: '#4B5563' }}
                        />
                        <YAxis 
                          yAxisId="left"
                          stroke="#3B82F6" 
                          style={{ fontSize: '13px', fontWeight: 700 }}
                          tick={{ fill: '#3B82F6' }}
                          tickLine={{ stroke: '#3B82F6' }}
                          label={{ value: 'AQI', angle: -90, position: 'insideLeft', fill: '#3B82F6', fontSize: 12, fontWeight: 700 }}
                        />
                        <YAxis 
                          yAxisId="right"
                          orientation="right"
                          stroke="#FCD34D" 
                          style={{ fontSize: '13px', fontWeight: 700 }}
                          tick={{ fill: '#FCD34D' }}
                          tickLine={{ stroke: '#FCD34D' }}
                          label={{ value: 'Temp (°C)', angle: 90, position: 'insideRight', fill: '#FCD34D', fontSize: 12, fontWeight: 700 }}
                        />
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: 'rgba(17, 24, 39, 0.98)',
                            border: '2px solid #3B82F6',
                            borderRadius: '16px',
                            padding: '16px',
                            boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                          }}
                          labelStyle={{
                            color: '#F9FAFB',
                            fontWeight: 'bold',
                            fontSize: '14px',
                            marginBottom: '8px'
                          }}
                          itemStyle={{
                            color: '#D1D5DB',
                            fontSize: '13px',
                            fontWeight: '600',
                            padding: '4px 0'
                          }}
                          cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                        />
                        <Legend 
                          wrapperStyle={{
                            paddingTop: '20px',
                            fontSize: '14px',
                            fontWeight: '700'
                          }}
                          iconType="circle"
                        />
                        <Area
                          yAxisId="left"
                          type="monotone"
                          dataKey="aqi"
                          fill="url(#colorAqi)"
                          stroke="#3B82F6"
                          strokeWidth={4}
                          name="Air Quality Index"
                          animationDuration={1500}
                          filter="url(#shadow)"
                        />
                        <Line
                          yAxisId="left"
                          type="monotone"
                          dataKey="pm25"
                          stroke="#EF4444"
                          strokeWidth={3}
                          dot={{ 
                            fill: '#EF4444', 
                            r: 5,
                            strokeWidth: 2,
                            stroke: '#1F2937'
                          }}
                          activeDot={{ 
                            r: 8,
                            stroke: '#EF4444',
                            strokeWidth: 3,
                            fill: '#FEE2E2'
                          }}
                          name="PM2.5 Level"
                          animationDuration={2000}
                        />
                        <Bar 
                          yAxisId="right"
                          dataKey="avgTemp" 
                          fill="#FCD34D" 
                          name="Avg Temperature"
                          radius={[8, 8, 0, 0]}
                          opacity={0.7}
                          animationDuration={2500}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>

                    {/* AQI Reference Scale */}
                    <div className="mt-6 pt-4 border-t border-gray-700">
                      <div className="text-xs text-gray-500 mb-3 font-semibold">AQI Reference Scale</div>
                      <div className="flex gap-2 flex-wrap">
                        {[
                          { label: 'Good', range: '0-50', color: 'bg-green-500' },
                          { label: 'Moderate', range: '51-100', color: 'bg-yellow-500' },
                          { label: 'Unhealthy SG', range: '101-150', color: 'bg-orange-500' },
                          { label: 'Unhealthy', range: '151-200', color: 'bg-red-500' },
                          { label: 'Very Unhealthy', range: '201-300', color: 'bg-purple-500' },
                          { label: 'Hazardous', range: '301+', color: 'bg-red-900' }
                        ].map((item) => (
                          <div key={item.label} className="flex items-center gap-2 bg-gray-900/50 px-3 py-1.5 rounded-lg">
                            <div className={`w-3 h-3 rounded-full ${item.color}`} />
                            <span className="text-xs text-gray-300 font-semibold">{item.label}</span>
                            <span className="text-xs text-gray-500">({item.range})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>

                </div>
              )}

              {/* Pollutants Tab */}
              {activeTab === 'pollutants' && (
                <div className="space-y-6">
                  {/* Summary Alert Banner */}
                  <div className={`p-4 rounded-xl border-l-4 ${
                    station.aqi > 300 ? 'bg-red-900/20 border-red-500' :
                    station.aqi > 200 ? 'bg-orange-900/20 border-orange-500' :
                    station.aqi > 100 ? 'bg-yellow-900/20 border-yellow-500' :
                    'bg-green-900/20 border-green-500'
                  }`}>
                    <div className="flex items-start gap-4">
                      <AlertTriangle className={`w-6 h-6 mt-1 ${
                        station.aqi > 300 ? 'text-red-400' :
                        station.aqi > 200 ? 'text-orange-400' :
                        station.aqi > 100 ? 'text-yellow-400' :
                        'text-green-400'
                      }`} />
                      <div className="flex-1">
                        <h4 className="font-bold text-lg text-gray-100 mb-2">
                          Air Quality Status: {station.aqi > 300 ? 'Hazardous' : station.aqi > 200 ? 'Very Unhealthy' : station.aqi > 100 ? 'Unhealthy' : 'Moderate'}
                        </h4>
                        <p className="text-sm text-gray-300">
                          {station.aqi > 300 ? 'Health alert: everyone may experience more serious health effects. Avoid outdoor activities.' :
                           station.aqi > 200 ? 'Everyone may begin to experience health effects. Limit prolonged outdoor exertion.' :
                           station.aqi > 100 ? 'Sensitive groups may experience health effects. General public less likely to be affected.' :
                           'Air quality is acceptable for most people. However, unusually sensitive people should consider limiting prolonged outdoor exertion.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Detailed Pollutant Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {POLLUTANTS.map((pollutant) => {
                      const value = station.pollutants[pollutant.id as keyof typeof station.pollutants];
                      const percentage = (value / pollutant.max) * 100;
                      const isSafe = value <= pollutant.safeLevel;
                      const exceedance = ((value - pollutant.safeLevel) / pollutant.safeLevel * 100).toFixed(1);
                      
                      // Health impact levels
                      const getHealthImpact = () => {
                        if (pollutant.id === 'pm25') {
                          if (value > 150) return { level: 'Severe', color: 'text-red-400', desc: 'Respiratory issues, heart problems' };
                          if (value > 55) return { level: 'High', color: 'text-orange-400', desc: 'Breathing discomfort' };
                          if (value > 35) return { level: 'Moderate', color: 'text-yellow-400', desc: 'Sensitive groups affected' };
                          return { level: 'Low', color: 'text-green-400', desc: 'Minimal health effects' };
                        }
                        if (pollutant.id === 'pm10') {
                          if (value > 250) return { level: 'Severe', color: 'text-red-400', desc: 'Eye irritation, respiratory issues' };
                          if (value > 150) return { level: 'High', color: 'text-orange-400', desc: 'Throat irritation' };
                          if (value > 50) return { level: 'Moderate', color: 'text-yellow-400', desc: 'Minor discomfort' };
                          return { level: 'Low', color: 'text-green-400', desc: 'Minimal health effects' };
                        }
                        if (pollutant.id === 'no2') {
                          if (value > 100) return { level: 'Severe', color: 'text-red-400', desc: 'Asthma attacks, lung damage' };
                          if (value > 53) return { level: 'High', color: 'text-orange-400', desc: 'Breathing difficulties' };
                          return { level: 'Low', color: 'text-green-400', desc: 'Minimal health effects' };
                        }
                        if (pollutant.id === 'so2') {
                          if (value > 75) return { level: 'High', color: 'text-orange-400', desc: 'Respiratory irritation' };
                          return { level: 'Low', color: 'text-green-400', desc: 'Minimal health effects' };
                        }
                        if (pollutant.id === 'o3') {
                          if (value > 125) return { level: 'Severe', color: 'text-red-400', desc: 'Chest pain, coughing' };
                          if (value > 70) return { level: 'High', color: 'text-orange-400', desc: 'Throat irritation' };
                          return { level: 'Low', color: 'text-green-400', desc: 'Minimal health effects' };
                        }
                        if (pollutant.id === 'co') {
                          if (value > 9) return { level: 'Severe', color: 'text-red-400', desc: 'Headaches, dizziness' };
                          if (value > 4.4) return { level: 'High', color: 'text-orange-400', desc: 'Reduced oxygen delivery' };
                          return { level: 'Low', color: 'text-green-400', desc: 'Minimal health effects' };
                        }
                        return { level: 'Low', color: 'text-green-400', desc: 'Minimal health effects' };
                      };

                      const healthImpact = getHealthImpact();
                      
                      return (
                        <Card key={pollutant.id} className="p-5 bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
                          <div className="space-y-4">
                            {/* Header */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div 
                                  className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
                                  style={{ backgroundColor: `${pollutant.color}20`, border: `2px solid ${pollutant.color}` }}
                                >
                                  <span className="font-bold text-lg" style={{ color: pollutant.color }}>
                                    {pollutant.name.substring(0, 2)}
                                  </span>
                                </div>
                                <div>
                                  <h4 className="font-bold text-lg text-gray-100">{pollutant.name}</h4>
                                  <p className="text-xs text-gray-400">
                                    {pollutant.id === 'pm25' ? 'Fine Particles' :
                                     pollutant.id === 'pm10' ? 'Coarse Particles' :
                                     pollutant.id === 'no2' ? 'Nitrogen Dioxide' :
                                     pollutant.id === 'so2' ? 'Sulfur Dioxide' :
                                     pollutant.id === 'o3' ? 'Ground Ozone' :
                                     'Carbon Monoxide'}
                                  </p>
                                </div>
                              </div>
                              {isSafe ? (
                                <CheckCircle2 className="w-6 h-6 text-green-400" />
                              ) : (
                                <AlertTriangle className="w-6 h-6 text-red-400" />
                              )}
                            </div>

                            {/* Value Display */}
                            <div className="text-center py-3 bg-gray-900 rounded-lg">
                              <div className="flex items-baseline justify-center gap-2">
                                <span className="text-4xl font-bold text-gray-100">
                                  {value.toFixed(1)}
                                </span>
                                <span className="text-sm text-gray-400">{pollutant.unit}</span>
                              </div>
                              {!isSafe && (
                                <p className="text-xs text-orange-400 mt-1">
                                  {exceedance}% above safe level
                                </p>
                              )}
                            </div>

                            {/* Progress Bar */}
                            <div className="space-y-2">
                              <div className="flex justify-between text-xs text-gray-400">
                                <span>Current</span>
                                <span>Safe: {pollutant.safeLevel} {pollutant.unit}</span>
                              </div>
                              <div className="relative w-full bg-gray-700 rounded-full h-4 overflow-hidden">
                                <div 
                                  className="h-4 rounded-full transition-all duration-500 relative"
                                  style={{ 
                                    width: `${Math.min(percentage, 100)}%`,
                                    backgroundColor: pollutant.color,
                                    boxShadow: `0 0 10px ${pollutant.color}50`
                                  }}
                                >
                                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-20" />
                                </div>
                                {/* Safe level marker */}
                                <div 
                                  className="absolute top-0 bottom-0 w-1 bg-green-400 shadow-lg"
                                  style={{ left: `${(pollutant.safeLevel / pollutant.max) * 100}%` }}
                                  title={`Safe level: ${pollutant.safeLevel}`}
                                />
                              </div>
                            </div>

                            {/* Health Impact */}
                            <div className="pt-3 border-t border-gray-700">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-gray-400">HEALTH IMPACT</span>
                                <Badge className={`${healthImpact.color} bg-gray-900`}>
                                  {healthImpact.level}
                                </Badge>
                              </div>
                              <p className="text-xs text-gray-400">{healthImpact.desc}</p>
                            </div>

                            {/* Source indicator */}
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                              <span>
                                {pollutant.id === 'pm25' || pollutant.id === 'pm10' ? 'Vehicular, dust, biomass' :
                                 pollutant.id === 'no2' ? 'Traffic emissions' :
                                 pollutant.id === 'so2' ? 'Industrial sources' :
                                 pollutant.id === 'o3' ? 'Photochemical reaction' :
                                 'Incomplete combustion'}
                              </span>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>

                  {/* Charts Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Radar Chart */}
                    <Card className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 shadow-xl">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-100 flex items-center gap-2">
                            <Target className="w-5 h-5 text-blue-400" />
                            Pollutant Balance Matrix
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">Normalized levels vs WHO guidelines</p>
                        </div>
                        <div className="flex items-center gap-2 bg-gray-900 px-3 py-1.5 rounded-lg">
                          <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                          <span className="text-xs font-semibold text-gray-300">Live Data</span>
                        </div>
                      </div>
                      
                      {/* Legend with detailed info */}
                      <div className="flex items-center justify-center gap-6 mb-4 pb-4 border-b border-gray-700">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full bg-blue-500/60 border-2 border-blue-400" />
                          <span className="text-xs font-semibold text-gray-300">Current Levels</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded-full bg-green-500/30 border-2 border-green-400" />
                          <span className="text-xs font-semibold text-gray-300">Safe Threshold</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded bg-red-500/20 border border-red-400" />
                          <span className="text-xs font-semibold text-gray-300">Danger Zone</span>
                        </div>
                      </div>

                      <ResponsiveContainer width="100%" height={350}>
                        <RadarChart data={radarData}>
                          <defs>
                            <filter id="glow">
                              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                              <feMerge>
                                <feMergeNode in="coloredBlur"/>
                                <feMergeNode in="SourceGraphic"/>
                              </feMerge>
                            </filter>
                          </defs>
                          <PolarGrid 
                            stroke="#374151" 
                            strokeWidth={1.5}
                            strokeDasharray="3 3"
                          />
                          <PolarAngleAxis 
                            dataKey="pollutant" 
                            tick={{ fill: '#D1D5DB', fontSize: 13, fontWeight: 700 }}
                          />
                          <PolarRadiusAxis 
                            angle={90} 
                            domain={[0, 120]} 
                            tick={{ fill: '#9CA3AF', fontSize: 11, fontWeight: 600 }}
                            tickFormatter={(value) => `${value}%`}
                          />
                          <Radar
                            name="Current Level"
                            dataKey="current"
                            stroke="#3B82F6"
                            fill="#3B82F6"
                            fillOpacity={0.65}
                            strokeWidth={3}
                            dot={{ r: 5, fill: '#3B82F6', strokeWidth: 2, stroke: '#ffffff' }}
                            activeDot={{ r: 7, stroke: '#3B82F6', strokeWidth: 3 }}
                          />
                          <Radar
                            name="Safe Threshold"
                            dataKey="safe"
                            stroke="#10B981"
                            fill="#10B981"
                            fillOpacity={0.25}
                            strokeWidth={2}
                            strokeDasharray="5 5"
                          />
                          <RechartsTooltip
                            contentStyle={{  
                              backgroundColor: 'rgba(17, 24, 39, 0.98)',
                              border: '2px solid #374151',
                              borderRadius: '12px',
                              padding: '12px 16px',
                              boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
                            }}
                            labelStyle={{ color: '#F3F4F6', fontWeight: 700, marginBottom: '8px' }}
                            itemStyle={{ color: '#D1D5DB', fontSize: '13px', fontWeight: 600 }}
                            formatter={(value: number, name: string) => [
                              `${value.toFixed(1)}%`,
                              name === 'current' ? 'Current' : 'Safe Level'
                            ]}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                      
                      {/* Summary Stats */}
                      <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-700">
                        <div className="text-center">
                          <p className="text-xs text-gray-400 mb-1">Avg Exceedance</p>
                          <p className="text-lg font-bold text-orange-400">
                            {((radarData.reduce((sum, p) => sum + Math.max(0, p.current - p.safe), 0) / radarData.length)).toFixed(1)}%
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-400 mb-1">Critical Count</p>
                          <p className="text-lg font-bold text-red-400">
                            {radarData.filter(p => p.current > 150).length}/6
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-400 mb-1">Safe Count</p>
                          <p className="text-lg font-bold text-green-400">
                            {radarData.filter(p => p.current <= p.safe).length}/6
                          </p>
                        </div>
                      </div>
                    </Card>

                    {/* Bar Chart - Comparison with Standards */}
                    <Card className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 shadow-xl">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-100 flex items-center gap-2">
                            <Gauge className="w-5 h-5 text-purple-400" />
                            WHO Standards Comparison
                          </h3>
                          <p className="text-sm text-gray-400 mt-1">Current concentration vs safe limits</p>
                        </div>
                      </div>

                      {/* Color Legend */}
                      <div className="flex items-center justify-center gap-4 mb-4 pb-4 border-b border-gray-700 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 rounded bg-green-500" />
                          <span className="text-xs text-gray-300">Safe (≤100%)</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 rounded bg-yellow-500" />
                          <span className="text-xs text-gray-300">Elevated (100-150%)</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 rounded bg-orange-500" />
                          <span className="text-xs text-gray-300">High (150-200%)</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 rounded bg-red-500" />
                          <span className="text-xs text-gray-300">Critical ({'>'}200%)</span>
                        </div>
                      </div>

                      <ResponsiveContainer width="100%" height={350}>
                        <ComposedChart 
                          data={POLLUTANTS.map(p => {
                            const current = ((station.pollutants[p.id as keyof typeof station.pollutants] / p.safeLevel) * 100);
                            const value = station.pollutants[p.id as keyof typeof station.pollutants];
                            return {
                              name: p.name,
                              current: current,
                              safe: 100,
                              value: value,
                              unit: p.unit,
                              safeLevel: p.safeLevel,
                              color: current > 200 ? '#EF4444' : current > 150 ? '#F97316' : current > 100 ? '#EAB308' : '#10B981'
                            };
                          })}
                          layout="vertical"
                          margin={{ left: 20, right: 30, top: 10, bottom: 10 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                          <XAxis 
                            type="number" 
                            stroke="#9CA3AF" 
                            tick={{ fontSize: 12, fontWeight: 600 }}
                            tickFormatter={(value) => `${value}%`}
                            label={{ value: 'Percentage of Safe Limit', position: 'bottom', fill: '#9CA3AF', fontSize: 12, offset: 0 }}
                          />
                          <YAxis 
                            dataKey="name" 
                            type="category" 
                            stroke="#9CA3AF" 
                            tick={{ fontSize: 13, fontWeight: 700, fill: '#D1D5DB' }} 
                            width={70}
                          />
                          <RechartsTooltip
                            contentStyle={{
                              backgroundColor: 'rgba(17, 24, 39, 0.98)',
                              border: '2px solid #374151',
                              borderRadius: '12px',
                              fontSize: '13px',
                              padding: '12px 16px',
                              boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
                            }}
                            labelStyle={{ color: '#F3F4F6', fontWeight: 700, marginBottom: '8px', fontSize: '14px' }}
                            formatter={(value: number, name: string, props: any) => {
                              if (name === 'current') {
                                return [
                                  <div key="tooltip" className="space-y-1">
                                    <div className="flex justify-between gap-4">
                                      <span className="text-gray-300">Current:</span>
                                      <span className="font-bold text-blue-400">{props.payload.value.toFixed(2)} {props.payload.unit}</span>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                      <span className="text-gray-300">Safe Limit:</span>
                                      <span className="font-bold text-green-400">{props.payload.safeLevel} {props.payload.unit}</span>
                                    </div>
                                    <div className="flex justify-between gap-4 pt-2 border-t border-gray-600">
                                      <span className="text-gray-300">Status:</span>
                                      <span className="font-bold" style={{ color: props.payload.color }}>
                                        {value.toFixed(1)}% of safe limit
                                      </span>
                                    </div>
                                  </div>,
                                  ''
                                ];
                              }
                              return null;
                            }}
                          />
                          {/* Reference line at 100% */}
                          <Line 
                            type="monotone" 
                            dataKey="safe" 
                            stroke="#10B981" 
                            strokeWidth={2} 
                            strokeDasharray="5 5"
                            dot={false}
                          />
                          <Bar 
                            dataKey="current" 
                            name="Current Level %" 
                            radius={[0, 8, 8, 0]}
                            label={{
                              position: 'right',
                              fill: '#F3F4F6',
                              fontSize: 11,
                              fontWeight: 700,
                              formatter: (value: number) => `${value.toFixed(0)}%`
                            }}
                          >
                            {POLLUTANTS.map((p, index) => {
                              const current = ((station.pollutants[p.id as keyof typeof station.pollutants] / p.safeLevel) * 100);
                              const color = current > 200 ? '#EF4444' : current > 150 ? '#F97316' : current > 100 ? '#EAB308' : '#10B981';
                              return <Cell key={`cell-${index}`} fill={color} />;
                            })}
                          </Bar>
                        </ComposedChart>
                      </ResponsiveContainer>

                      {/* Summary Stats */}
                      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-700">
                        <div className="bg-gray-900 rounded-lg p-3">
                          <p className="text-xs text-gray-400 mb-1">Highest Exceedance</p>
                          <p className="text-sm font-bold text-red-400">
                            {POLLUTANTS.map(p => ({
                              name: p.name,
                              percent: ((station.pollutants[p.id as keyof typeof station.pollutants] / p.safeLevel) * 100)
                            })).sort((a, b) => b.percent - a.percent)[0].name}: {POLLUTANTS.map(p => ({
                              name: p.name,
                              percent: ((station.pollutants[p.id as keyof typeof station.pollutants] / p.safeLevel) * 100)
                            })).sort((a, b) => b.percent - a.percent)[0].percent.toFixed(0)}%
                          </p>
                        </div>
                        <div className="bg-gray-900 rounded-lg p-3">
                          <p className="text-xs text-gray-400 mb-1">Compliant Pollutants</p>
                          <p className="text-sm font-bold text-green-400">
                            {POLLUTANTS.filter(p => station.pollutants[p.id as keyof typeof station.pollutants] <= p.safeLevel).length} of 6
                          </p>
                        </div>
                      </div>
                    </Card>
                  </div>

                  {/* 24-Hour Trend for Each Pollutant */}
                  <Card className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 shadow-xl">
                    <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-100 flex items-center gap-2">
                          <Activity className="w-5 h-5 text-green-400" />
                          24-Hour Pollutant Trends
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">Real-time concentration tracking</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-400" />
                        <span className="text-xs font-semibold text-gray-300">
                          Last updated: {new Date().toLocaleTimeString()}
                        </span>
                      </div>
                    </div>

                    {/* Interactive Legend with toggles */}
                    <div className="flex items-center justify-center gap-4 mb-4 pb-4 border-b border-gray-700 flex-wrap">
                      {[
                        { key: 'pm25', name: 'PM2.5', color: '#FF6B6B', unit: 'μg/m³' },
                        { key: 'pm10', name: 'PM10', color: '#FFA500', unit: 'μg/m³' },
                        { key: 'no2', name: 'NO₂', color: '#4ECDC4', unit: 'ppb' },
                        { key: 'so2', name: 'SO₂', color: '#FFE66D', unit: 'ppb' },
                        { key: 'o3', name: 'O₃', color: '#A8E6CF', unit: 'ppb' },
                        { key: 'co', name: 'CO', color: '#95E1D3', unit: 'ppm' }
                      ].map(item => {
                        const currentVal = station.pollutants[item.key as keyof typeof station.pollutants];
                        return (
                          <div key={item.key} className="flex items-center gap-2 bg-gray-900 px-3 py-1.5 rounded-lg">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                            <span className="text-xs font-semibold text-gray-200">{item.name}</span>
                            <span className="text-xs text-gray-400">({currentVal.toFixed(1)} {item.unit})</span>
                          </div>
                        );
                      })}
                    </div>

                    <ResponsiveContainer width="100%" height={450}>
                      <ComposedChart data={forecastData} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                        <defs>
                          {/* Gradient fills for area charts */}
                          <linearGradient id="colorPM25" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#FF6B6B" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#FF6B6B" stopOpacity={0.05}/>
                          </linearGradient>
                          <linearGradient id="colorPM10" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#FFA500" stopOpacity={0.25}/>
                            <stop offset="95%" stopColor="#FFA500" stopOpacity={0.05}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.5} />
                        <XAxis 
                          dataKey="shortHour" 
                          stroke="#9CA3AF" 
                          tick={{ fontSize: 12, fontWeight: 600 }}
                          label={{ value: 'Time (24-Hour Format)', position: 'bottom', fill: '#9CA3AF', fontSize: 12, offset: 0 }}
                        />
                        <YAxis 
                          stroke="#9CA3AF" 
                          tick={{ fontSize: 11, fontWeight: 600 }}
                          label={{ value: 'Concentration', angle: -90, position: 'insideLeft', fill: '#9CA3AF', fontSize: 12 }}
                        />
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: 'rgba(17, 24, 39, 0.98)',
                            border: '2px solid #374151',
                            borderRadius: '12px',
                            padding: '16px',
                            boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                            minWidth: '220px'
                          }}
                          labelStyle={{ 
                            color: '#F3F4F6', 
                            fontWeight: 700, 
                            marginBottom: '12px',
                            fontSize: '14px',
                            borderBottom: '1px solid #374151',
                            paddingBottom: '8px'
                          }}
                          formatter={(value: number, name: string) => {
                            const pollutantInfo: any = {
                              pm25: { label: 'PM2.5', unit: 'μg/m³', color: '#FF6B6B' },
                              pm10: { label: 'PM10', unit: 'μg/m³', color: '#FFA500' },
                              no2: { label: 'NO₂', unit: 'ppb', color: '#4ECDC4' },
                              so2: { label: 'SO₂', unit: 'ppb', color: '#FFE66D' },
                              o3: { label: 'O₃', unit: 'ppb', color: '#A8E6CF' },
                              co: { label: 'CO', unit: 'ppm', color: '#95E1D3' }
                            };
                            const info = pollutantInfo[name] || {};
                            return [
                              <span key="val" style={{ color: info.color, fontWeight: 700, fontSize: '13px' }}>
                                {typeof value === 'number' ? value.toFixed(2) : value} {info.unit}
                              </span>,
                              <span key="label" style={{ color: '#D1D5DB', fontSize: '12px' }}>
                                {info.label}
                              </span>
                            ];
                          }}
                        />
                        <Legend 
                          iconType="line" 
                          wrapperStyle={{ fontSize: '13px', fontWeight: 600, paddingTop: '20px' }}
                          iconSize={20}
                        />
                        {/* Area chart for PM2.5 to show prominence */}
                        <Area
                          type="monotone"
                          dataKey="pm25"
                          stroke="#FF6B6B"
                          fill="url(#colorPM25)"
                          strokeWidth={3}
                          name="PM2.5"
                          dot={{ r: 3, fill: '#FF6B6B', strokeWidth: 2, stroke: '#fff' }}
                          activeDot={{ r: 6, strokeWidth: 2 }}
                        />
                        {/* Lines for other pollutants */}
                        <Line 
                          type="monotone" 
                          dataKey="pm10" 
                          stroke="#FFA500" 
                          strokeWidth={2.5} 
                          dot={{ r: 2.5, fill: '#FFA500' }}
                          activeDot={{ r: 5, strokeWidth: 2 }}
                          name="PM10" 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="no2" 
                          stroke="#4ECDC4" 
                          strokeWidth={2.5} 
                          dot={{ r: 2.5, fill: '#4ECDC4' }}
                          activeDot={{ r: 5, strokeWidth: 2 }}
                          name="NO₂" 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="so2" 
                          stroke="#FFE66D" 
                          strokeWidth={2} 
                          dot={false}
                          name="SO₂"
                          strokeDasharray="3 3"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="o3" 
                          stroke="#A8E6CF" 
                          strokeWidth={2.5} 
                          dot={{ r: 2.5, fill: '#A8E6CF' }}
                          activeDot={{ r: 5, strokeWidth: 2 }}
                          name="O₃" 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="co" 
                          stroke="#95E1D3" 
                          strokeWidth={2} 
                          dot={false}
                          name="CO"
                          strokeDasharray="5 5"
                        />
                      </ComposedChart>
                    </ResponsiveContainer>

                    {/* Time Period Insights */}
                    <div className="grid grid-cols-3 gap-3 mt-6 pt-4 border-t border-gray-700">
                      <div className="bg-gradient-to-br from-red-900/20 to-red-800/10 border border-red-700/30 rounded-lg p-3">
                        <p className="text-xs text-red-300 mb-1 font-semibold">Peak Hours</p>
                        <p className="text-sm font-bold text-red-400">7-9 AM, 5-8 PM</p>
                        <p className="text-xs text-gray-400 mt-1">Rush hour traffic</p>
                      </div>
                      <div className="bg-gradient-to-br from-green-900/20 to-green-800/10 border border-green-700/30 rounded-lg p-3">
                        <p className="text-xs text-green-300 mb-1 font-semibold">Best Air Quality</p>
                        <p className="text-sm font-bold text-green-400">3-5 AM</p>
                        <p className="text-xs text-gray-400 mt-1">Minimal activity</p>
                      </div>
                      <div className="bg-gradient-to-br from-blue-900/20 to-blue-800/10 border border-blue-700/30 rounded-lg p-3">
                        <p className="text-xs text-blue-300 mb-1 font-semibold">Avg Trend</p>
                        <p className="text-sm font-bold text-blue-400">
                          {forecastData[forecastData.length - 1].aqi > forecastData[0].aqi ? '↗ Increasing' : '↘ Decreasing'}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">Last 24 hours</p>
                      </div>
                    </div>
                  </Card>

                  {/* Health Advisory Section - Enhanced */}
                  <Card className="p-6 bg-gradient-to-br from-blue-900/30 via-purple-900/20 to-pink-900/20 border-2 border-blue-600/50 shadow-2xl relative overflow-hidden">
                    {/* Animated background effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-pink-500/5 animate-pulse" />
                    
                    <div className="relative">
                      <div className="flex items-start gap-4 mb-6">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0 shadow-lg">
                          <Info className="w-7 h-7 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-2xl font-bold text-gray-100 mb-2 flex items-center gap-2">
                            Health Advisory & Recommendations
                            <Badge className="bg-red-500/90 text-white text-xs px-2 py-1 animate-pulse">
                              {station.aqi > 300 ? 'CRITICAL' : station.aqi > 200 ? 'SEVERE' : station.aqi > 100 ? 'CAUTION' : 'ACTIVE'}
                            </Badge>
                          </h4>
                          <p className="text-sm text-gray-300">
                            Real-time health guidance based on current AQI: <span className="font-bold text-orange-400">{station.aqi}</span>
                          </p>
                        </div>
                      </div>

                      {/* Main Advisory Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        {/* Sensitive Groups */}
                        <div className="bg-gradient-to-br from-red-900/30 to-red-800/20 border-2 border-red-600/40 rounded-xl p-4 shadow-lg">
                          <div className="flex items-center gap-2 mb-3">
                            <Eye className="w-5 h-5 text-red-400" />
                            <h5 className="text-base font-bold text-red-300">Sensitive Groups</h5>
                            <Badge className="ml-auto bg-red-500/20 text-red-300 text-xs">High Risk</Badge>
                          </div>
                          <ul className="space-y-2.5">
                            {[
                              { text: 'Children: Keep indoors, avoid outdoor play' },
                              { text: 'Elderly: Minimize physical exertion' },
                              { text: 'Respiratory patients: Use prescribed medications' },
                              { text: 'Cardiac patients: Stay in controlled environment' },
                              { text: 'Pregnant women: Avoid outdoor exposure' }
                            ].map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm text-gray-200">
                                <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 flex-shrink-0" />
                                <span>{item.text}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* General Public */}
                        <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/20 border-2 border-blue-600/40 rounded-xl p-4 shadow-lg">
                          <div className="flex items-center gap-2 mb-3">
                            <Zap className="w-5 h-5 text-blue-400" />
                            <h5 className="text-base font-bold text-blue-300">General Public</h5>
                            <Badge className="ml-auto bg-blue-500/20 text-blue-300 text-xs">Moderate Risk</Badge>
                          </div>
                          <ul className="space-y-2.5">
                            {[
                              { text: 'Wear N95/N99 masks when outdoors' },
                              { text: 'Keep windows and doors closed' },
                              { text: 'Use air purifiers with HEPA filters' },
                              { text: 'Avoid strenuous outdoor activities' },
                              { text: 'Stay hydrated, monitor AQI regularly' }
                            ].map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm text-gray-200">
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0" />
                                <span>{item.text}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Additional Health Tips */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="bg-gradient-to-br from-green-900/20 to-green-800/10 border border-green-600/30 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Leaf className="w-4 h-4 text-green-400" />
                            <h6 className="text-xs font-bold text-green-300">INDOOR PLANTS</h6>
                          </div>
                          <p className="text-xs text-gray-300">Use air-purifying plants like Snake Plant, Peace Lily</p>
                        </div>
                        <div className="bg-gradient-to-br from-orange-900/20 to-orange-800/10 border border-orange-600/30 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Thermometer className="w-4 h-4 text-orange-400" />
                            <h6 className="text-xs font-bold text-orange-300">IMMUNE SUPPORT</h6>
                          </div>
                          <p className="text-xs text-gray-300">Vitamin C, antioxidants, warm fluids to boost immunity</p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-900/20 to-purple-800/10 border border-purple-600/30 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Activity className="w-4 h-4 text-purple-400" />
                            <h6 className="text-xs font-bold text-purple-300">MONITOR AQI</h6>
                          </div>
                          <p className="text-xs text-gray-300">Check air quality before outdoor activities</p>
                        </div>
                      </div>

                      {/* Emergency Contact */}
                      {station.aqi > 300 && (
                        <div className="mt-4 bg-red-900/30 border-2 border-red-500 rounded-lg p-4">
                          <div className="flex items-center gap-3">
                            <AlertTriangle className="w-6 h-6 text-red-400 animate-pulse" />
                            <div>
                              <p className="text-sm font-bold text-red-300">EMERGENCY ADVISORY</p>
                              <p className="text-xs text-gray-300 mt-1">
                                Air quality is hazardous. If experiencing breathing difficulties, chest pain, or dizziness, seek immediate medical attention. Call emergency services or visit nearest hospital.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              )}

              {/* Forecast Tab */}
              {activeTab === 'forecast' && (
                <div className="space-y-6">
                  {/* Header Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="p-4 bg-gradient-to-br from-blue-900/40 to-blue-800/30 border-blue-700/50 shadow-lg">
                      <div className="flex items-center justify-between mb-2">
                        <Clock className="w-5 h-5 text-blue-400" />
                        <Badge className="bg-blue-500/20 text-blue-300 text-xs">Next 24h</Badge>
                      </div>
                      <div className="text-2xl font-bold text-blue-400">
                        {Math.round(forecastData.reduce((sum, d) => sum + d.aqi, 0) / forecastData.length)}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">Avg Forecast AQI</div>
                    </Card>

                    <Card className="p-4 bg-gradient-to-br from-red-900/40 to-red-800/30 border-red-700/50 shadow-lg">
                      <div className="flex items-center justify-between mb-2">
                        <TrendingUp className="w-5 h-5 text-red-400" />
                        <Badge className="bg-red-500/20 text-red-300 text-xs">Peak</Badge>
                      </div>
                      <div className="text-2xl font-bold text-red-400">
                        {Math.max(...forecastData.map(d => d.aqi))}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        at {forecastData.find(d => d.aqi === Math.max(...forecastData.map(x => x.aqi)))?.hour}
                      </div>
                    </Card>

                    <Card className="p-4 bg-gradient-to-br from-green-900/40 to-green-800/30 border-green-700/50 shadow-lg">
                      <div className="flex items-center justify-between mb-2">
                        <TrendingDown className="w-5 h-5 text-green-400" />
                        <Badge className="bg-green-500/20 text-green-300 text-xs">Low</Badge>
                      </div>
                      <div className="text-2xl font-bold text-green-400">
                        {Math.min(...forecastData.map(d => d.aqi))}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        at {forecastData.find(d => d.aqi === Math.min(...forecastData.map(x => x.aqi)))?.hour}
                      </div>
                    </Card>

                    <Card className="p-4 bg-gradient-to-br from-purple-900/40 to-purple-800/30 border-purple-700/50 shadow-lg">
                      <div className="flex items-center justify-between mb-2">
                        <Wind className="w-5 h-5 text-purple-400" />
                        <Badge className="bg-purple-500/20 text-purple-300 text-xs">Avg</Badge>
                      </div>
                      <div className="text-2xl font-bold text-purple-400">
                        {Math.round(forecastData.reduce((sum, d) => sum + d.windSpeed, 0) / forecastData.length)} km/h
                      </div>
                      <div className="text-xs text-gray-400 mt-1">Wind Speed</div>
                    </Card>
                  </div>

                  {/* Main AQI Forecast Chart */}
                  <Card className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 shadow-xl">
                    <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-100 flex items-center gap-2">
                          <Activity className="w-6 h-6 text-blue-400" />
                          24-Hour AQI Forecast
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">Predicted air quality index with confidence bands</p>
                      </div>
                      <div className="flex gap-2 bg-gray-900 rounded-xl p-1.5 border border-gray-700">
                        {(['hourly', 'daily', 'weekly'] as const).map((range) => (
                          <button
                            key={range}
                            onClick={() => setSelectedTimeRange(range)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                              selectedTimeRange === range
                                ? 'bg-blue-600 text-white shadow-lg'
                                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                            }`}
                          >
                            {range.charAt(0).toUpperCase() + range.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* AQI Color Scale Legend */}
                    <div className="flex items-center justify-center gap-3 mb-6 pb-4 border-b border-gray-700 flex-wrap">
                      {[
                        { label: 'Good', range: '0-50', color: '#10B981' },
                        { label: 'Moderate', range: '51-100', color: '#F59E0B' },
                        { label: 'USG', range: '101-150', color: '#F97316' },
                        { label: 'Unhealthy', range: '151-200', color: '#EF4444' },
                        { label: 'Very Unhealthy', range: '201-300', color: '#B91C1C' },
                        { label: 'Hazardous', range: '301+', color: '#7F1D1D' }
                      ].map(item => (
                        <div key={item.label} className="flex items-center gap-1.5">
                          <div className="w-3 h-3 rounded" style={{ backgroundColor: item.color }} />
                          <span className="text-xs text-gray-300">{item.label}</span>
                          <span className="text-xs text-gray-500">({item.range})</span>
                        </div>
                      ))}
                    </div>

                    <ResponsiveContainer width="100%" height={450}>
                      <ComposedChart data={forecastData} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                        <defs>
                          <linearGradient id="colorAqiForecast" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.05}/>
                          </linearGradient>
                          <linearGradient id="colorPM25Forecast" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#FF6B6B" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#FF6B6B" stopOpacity={0.05}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.5} />
                        <XAxis 
                          dataKey="shortHour" 
                          stroke="#9CA3AF" 
                          tick={{ fontSize: 12, fontWeight: 600 }}
                          label={{ value: 'Time', position: 'bottom', fill: '#9CA3AF', fontSize: 12, offset: 0 }}
                        />
                        <YAxis 
                          yAxisId="left"
                          stroke="#3B82F6" 
                          tick={{ fontSize: 11, fontWeight: 600 }}
                          label={{ value: 'AQI', angle: -90, position: 'insideLeft', fill: '#3B82F6', fontSize: 12 }}
                        />
                        <YAxis 
                          yAxisId="right"
                          orientation="right"
                          stroke="#FF6B6B" 
                          tick={{ fontSize: 11, fontWeight: 600 }}
                          label={{ value: 'PM2.5 (μg/m³)', angle: 90, position: 'insideRight', fill: '#FF6B6B', fontSize: 12 }}
                        />
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: 'rgba(17, 24, 39, 0.98)',
                            border: '2px solid #374151',
                            borderRadius: '12px',
                            padding: '16px',
                            boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                            minWidth: '240px'
                          }}
                          labelStyle={{ 
                            color: '#F3F4F6', 
                            fontWeight: 700, 
                            marginBottom: '12px',
                            fontSize: '14px',
                            borderBottom: '1px solid #374151',
                            paddingBottom: '8px'
                          }}
                          formatter={(value: number, name: string) => {
                            const labels: any = {
                              aqi: ['AQI', '#3B82F6'],
                              pm25: ['PM2.5', '#FF6B6B'],
                              temperature: ['Temperature', '#FCD34D'],
                              humidity: ['Humidity', '#60A5FA'],
                              windSpeed: ['Wind Speed', '#A78BFA']
                            };
                            const [label, color] = labels[name] || [name, '#9CA3AF'];
                            return [
                              <span key="val" style={{ color, fontWeight: 700 }}>
                                {typeof value === 'number' ? value.toFixed(1) : value}
                                {name === 'temperature' ? '°C' : name === 'humidity' ? '%' : name === 'windSpeed' ? ' km/h' : ''}
                              </span>,
                              label
                            ];
                          }}
                        />
                        <Legend 
                          wrapperStyle={{ fontSize: '13px', fontWeight: 600, paddingTop: '20px' }}
                          iconType="line"
                          iconSize={20}
                        />
                        
                        {/* Reference lines for AQI thresholds */}
                        <Line 
                          type="monotone" 
                          dataKey={() => 50} 
                          stroke="#10B981" 
                          strokeWidth={1} 
                          strokeDasharray="5 5" 
                          dot={false}
                          yAxisId="left"
                          name="Good Threshold"
                          opacity={0.3}
                        />
                        <Line 
                          type="monotone" 
                          dataKey={() => 100} 
                          stroke="#F59E0B" 
                          strokeWidth={1} 
                          strokeDasharray="5 5" 
                          dot={false}
                          yAxisId="left"
                          name="Moderate Threshold"
                          opacity={0.3}
                        />
                        
                        <Area
                          type="monotone"
                          dataKey="aqi"
                          yAxisId="left"
                          stroke="#3B82F6"
                          strokeWidth={3}
                          fill="url(#colorAqiForecast)"
                          name="AQI Forecast"
                          dot={{ r: 4, fill: '#3B82F6', strokeWidth: 2, stroke: '#fff' }}
                          activeDot={{ r: 6, strokeWidth: 2 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="pm25"
                          yAxisId="right"
                          stroke="#FF6B6B"
                          strokeWidth={2.5}
                          dot={{ r: 3, fill: '#FF6B6B' }}
                          activeDot={{ r: 5 }}
                          name="PM2.5"
                        />
                        <Line
                          type="monotone"
                          dataKey="temperature"
                          yAxisId="left"
                          stroke="#FCD34D"
                          strokeWidth={2}
                          dot={false}
                          strokeDasharray="3 3"
                          name="Temperature"
                        />
                      </ComposedChart>
                    </ResponsiveContainer>

                    {/* Forecast Insights */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-gray-700">
                      <div className="text-center">
                        <p className="text-xs text-gray-400 mb-1">Peak Period</p>
                        <p className="text-sm font-bold text-orange-400">
                          {forecastData.findIndex(d => d.aqi === Math.max(...forecastData.map(x => x.aqi))) >= 7 && 
                           forecastData.findIndex(d => d.aqi === Math.max(...forecastData.map(x => x.aqi))) <= 9
                            ? 'Morning Rush' 
                            : forecastData.findIndex(d => d.aqi === Math.max(...forecastData.map(x => x.aqi))) >= 17 && 
                              forecastData.findIndex(d => d.aqi === Math.max(...forecastData.map(x => x.aqi))) <= 19
                            ? 'Evening Rush' 
                            : 'Midday'}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-400 mb-1">Trend</p>
                        <p className="text-sm font-bold text-blue-400">
                          {forecastData[forecastData.length - 1].aqi > forecastData[0].aqi ? '↗ Worsening' : '↘ Improving'}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-400 mb-1">Unhealthy Hours</p>
                        <p className="text-sm font-bold text-red-400">
                          {forecastData.filter(d => d.aqi > 150).length} hrs
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-400 mb-1">Good Hours</p>
                        <p className="text-sm font-bold text-green-400">
                          {forecastData.filter(d => d.aqi <= 50).length} hrs
                        </p>
                      </div>
                    </div>
                  </Card>

                  {/* Hourly Breakdown Cards */}
                  <Card className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 shadow-xl">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-xl font-bold text-gray-100">Hourly Forecast Breakdown</h3>
                        <p className="text-sm text-gray-400 mt-1">Next 12 hours detailed predictions</p>
                      </div>
                      <Badge className="bg-blue-900/50 text-blue-300 px-3 py-1">
                        Updated: {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                      {forecastData.slice(0, 12).map((hour, idx) => {
                        const aqiColor = hour.aqi > 200 ? 'from-red-900/50 to-red-800/30 border-red-700' :
                                        hour.aqi > 150 ? 'from-orange-900/50 to-orange-800/30 border-orange-700' :
                                        hour.aqi > 100 ? 'from-yellow-900/50 to-yellow-800/30 border-yellow-700' :
                                        hour.aqi > 50 ? 'from-green-900/50 to-green-800/30 border-green-700' :
                                        'from-blue-900/50 to-blue-800/30 border-blue-700';
                        const textColor = hour.aqi > 200 ? 'text-red-400' :
                                         hour.aqi > 150 ? 'text-orange-400' :
                                         hour.aqi > 100 ? 'text-yellow-400' :
                                         hour.aqi > 50 ? 'text-green-400' :
                                         'text-blue-400';
                        
                        return (
                          <div 
                            key={idx}
                            className={`p-4 bg-gradient-to-br ${aqiColor} rounded-xl border shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300`}
                          >
                            <div className="text-center mb-3">
                              <div className="text-xs font-bold text-gray-300 mb-1">{hour.hour}</div>
                              <div className={`text-3xl font-black ${textColor} mb-1`}>
                                {Math.round(hour.aqi)}
                              </div>
                              <div className="text-xs text-gray-400">AQI</div>
                            </div>
                            
                            <div className="space-y-2 pt-3 border-t border-gray-700">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-400 flex items-center gap-1">
                                  <div className="w-2 h-2 rounded-full bg-red-400" />
                                  PM2.5
                                </span>
                                <span className="font-bold text-gray-200">{Math.round(hour.pm25)}</span>
                              </div>
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-400 flex items-center gap-1">
                                  <Thermometer className="w-3 h-3" />
                                  Temp
                                </span>
                                <span className="font-bold text-gray-200">{Math.round(hour.temperature)}°C</span>
                              </div>
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-400 flex items-center gap-1">
                                  <Droplets className="w-3 h-3" />
                                  Humid
                                </span>
                                <span className="font-bold text-gray-200">{Math.round(hour.humidity)}%</span>
                              </div>
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-400 flex items-center gap-1">
                                  <Wind className="w-3 h-3" />
                                  Wind
                                </span>
                                <span className="font-bold text-gray-200">{Math.round(hour.windSpeed)} km/h</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>

                  {/* Multi-Pollutant Comparison */}
                  <Card className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-100 flex items-center gap-2">
                          <Activity className="w-6 h-6 text-purple-400" />
                          Multi-Pollutant Forecast
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">Comprehensive pollutant concentration trends</p>
                      </div>
                    </div>

                    {/* Pollutant Legend */}
                    <div className="flex items-center justify-center gap-4 mb-6 pb-4 border-b border-gray-700 flex-wrap">
                      {[
                        { key: 'pm25', name: 'PM2.5', color: '#FF6B6B', unit: 'μg/m³' },
                        { key: 'pm10', name: 'PM10', color: '#FFA500', unit: 'μg/m³' },
                        { key: 'no2', name: 'NO₂', color: '#4ECDC4', unit: 'ppb' },
                        { key: 'so2', name: 'SO₂', color: '#FFE66D', unit: 'ppb' },
                        { key: 'o3', name: 'O₃', color: '#A8E6CF', unit: 'ppb' },
                        { key: 'co', name: 'CO', color: '#95E1D3', unit: 'ppm' }
                      ].map(item => (
                        <div key={item.key} className="flex items-center gap-2 bg-gray-900 px-3 py-1.5 rounded-lg">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-xs font-semibold text-gray-200">{item.name}</span>
                          <span className="text-xs text-gray-500">({item.unit})</span>
                        </div>
                      ))}
                    </div>

                    <ResponsiveContainer width="100%" height={400}>
                      <LineChart data={forecastData.slice(0, 12)} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.5} />
                        <XAxis 
                          dataKey="shortHour" 
                          stroke="#9CA3AF" 
                          tick={{ fontSize: 12, fontWeight: 600 }}
                          label={{ value: 'Time', position: 'bottom', fill: '#9CA3AF', fontSize: 12, offset: 0 }}
                        />
                        <YAxis 
                          stroke="#9CA3AF" 
                          tick={{ fontSize: 11, fontWeight: 600 }}
                          label={{ value: 'Concentration', angle: -90, position: 'insideLeft', fill: '#9CA3AF', fontSize: 12 }}
                        />
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: 'rgba(17, 24, 39, 0.98)',
                            border: '2px solid #374151',
                            borderRadius: '12px',
                            padding: '16px',
                            boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                            minWidth: '220px'
                          }}
                          labelStyle={{ 
                            color: '#F3F4F6', 
                            fontWeight: 700, 
                            marginBottom: '12px',
                            fontSize: '14px',
                            borderBottom: '1px solid #374151',
                            paddingBottom: '8px'
                          }}
                          formatter={(value: number, name: string) => {
                            const labels: any = {
                              pm25: ['PM2.5 (μg/m³)', '#FF6B6B'],
                              pm10: ['PM10 (μg/m³)', '#FFA500'],
                              no2: ['NO₂ (ppb)', '#4ECDC4'],
                              so2: ['SO₂ (ppb)', '#FFE66D'],
                              o3: ['O₃ (ppb)', '#A8E6CF'],
                              co: ['CO (ppm)', '#95E1D3']
                            };
                            const [label, color] = labels[name] || [name, '#9CA3AF'];
                            return [
                              <span key="val" style={{ color, fontWeight: 700, fontSize: '13px' }}>
                                {typeof value === 'number' ? value.toFixed(2) : value}
                              </span>,
                              label
                            ];
                          }}
                        />
                        <Legend 
                          wrapperStyle={{ fontSize: '13px', fontWeight: 600, paddingTop: '20px' }}
                          iconType="line"
                          iconSize={20}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="pm25" 
                          stroke="#FF6B6B" 
                          strokeWidth={3} 
                          dot={{ r: 4, fill: '#FF6B6B', strokeWidth: 2, stroke: '#fff' }} 
                          activeDot={{ r: 6, strokeWidth: 2 }}
                          name="PM2.5"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="pm10" 
                          stroke="#FFA500" 
                          strokeWidth={2.5} 
                          dot={{ r: 3, fill: '#FFA500' }} 
                          activeDot={{ r: 5, strokeWidth: 2 }}
                          name="PM10"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="no2" 
                          stroke="#4ECDC4" 
                          strokeWidth={2.5} 
                          dot={{ r: 3, fill: '#4ECDC4' }} 
                          activeDot={{ r: 5, strokeWidth: 2 }}
                          name="NO₂"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="so2" 
                          stroke="#FFE66D" 
                          strokeWidth={2} 
                          dot={false}
                          strokeDasharray="3 3"
                          name="SO₂"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="o3" 
                          stroke="#A8E6CF" 
                          strokeWidth={2.5} 
                          dot={{ r: 3, fill: '#A8E6CF' }} 
                          activeDot={{ r: 5, strokeWidth: 2 }}
                          name="O₃"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="co" 
                          stroke="#95E1D3" 
                          strokeWidth={2} 
                          dot={false}
                          strokeDasharray="5 5"
                          name="CO"
                        />
                      </LineChart>
                    </ResponsiveContainer>

                    {/* Pollutant Stats */}
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mt-6 pt-6 border-t border-gray-700">
                      {[
                        { name: 'PM2.5', color: 'text-red-400', bg: 'from-red-900/20 to-red-800/10', border: 'border-red-700/30' },
                        { name: 'PM10', color: 'text-orange-400', bg: 'from-orange-900/20 to-orange-800/10', border: 'border-orange-700/30' },
                        { name: 'NO₂', color: 'text-cyan-400', bg: 'from-cyan-900/20 to-cyan-800/10', border: 'border-cyan-700/30' },
                        { name: 'SO₂', color: 'text-yellow-400', bg: 'from-yellow-900/20 to-yellow-800/10', border: 'border-yellow-700/30' },
                        { name: 'O₃', color: 'text-green-400', bg: 'from-green-900/20 to-green-800/10', border: 'border-green-700/30' },
                        { name: 'CO', color: 'text-teal-400', bg: 'from-teal-900/20 to-teal-800/10', border: 'border-teal-700/30' }
                      ].map((item, idx) => {
                        const key = ['pm25', 'pm10', 'no2', 'so2', 'o3', 'co'][idx];
                        const avgVal = forecastData.slice(0, 12).reduce((sum, d) => {
                          const val = d[key as keyof typeof d];
                          return sum + (typeof val === 'number' ? val : 0);
                        }, 0) / 12;
                        return (
                          <div key={item.name} className={`bg-gradient-to-br ${item.bg} border ${item.border} rounded-lg p-3 text-center`}>
                            <p className="text-xs text-gray-400 mb-1">{item.name} Avg</p>
                            <p className={`text-lg font-bold ${item.color}`}>
                              {typeof avgVal === 'number' ? avgVal.toFixed(1) : avgVal}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </Card>

                  {/* Monthly Trends - Enhanced */}
                  <Card className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 shadow-xl">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-xl font-bold text-gray-100 flex items-center gap-2">
                          <TrendingUp className="w-6 h-6 text-green-400" />
                          12-Month Air Quality Trend
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">Historical analysis with seasonal patterns</p>
                      </div>
                      <Badge className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 py-1.5 shadow-lg">
                        Annual Report
                      </Badge>
                    </div>

                    <ResponsiveContainer width="100%" height={380}>
                      <ComposedChart data={monthlyData} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                        <defs>
                          <linearGradient id="monthlyGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.5}/>
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.5} />
                        <XAxis 
                          dataKey="month" 
                          stroke="#9CA3AF" 
                          tick={{ fontSize: 12, fontWeight: 600 }}
                          angle={-45}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis 
                          yAxisId="left"
                          stroke="#3B82F6" 
                          tick={{ fontSize: 11, fontWeight: 600 }}
                          label={{ value: 'AQI', angle: -90, position: 'insideLeft', fill: '#3B82F6', fontSize: 12 }}
                        />
                        <YAxis 
                          yAxisId="right"
                          orientation="right"
                          stroke="#9CA3AF" 
                          tick={{ fontSize: 11, fontWeight: 600 }}
                          label={{ value: 'Days', angle: 90, position: 'insideRight', fill: '#9CA3AF', fontSize: 12 }}
                        />
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: 'rgba(17, 24, 39, 0.98)',
                            border: '2px solid #374151',
                            borderRadius: '12px',
                            padding: '16px',
                            boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                            minWidth: '240px'
                          }}
                          labelStyle={{ 
                            color: '#F3F4F6', 
                            fontWeight: 700, 
                            marginBottom: '12px',
                            fontSize: '14px',
                            borderBottom: '1px solid #374151',
                            paddingBottom: '8px'
                          }}
                          formatter={(value: number, name: string) => {
                            const labels: any = {
                              aqi: ['Avg AQI', '#3B82F6'],
                              avgGood: ['Good Days', '#10B981'],
                              avgModerate: ['Moderate Days', '#F59E0B'],
                              avgUnhealthy: ['Unhealthy Days', '#EF4444']
                            };
                            const [label, color] = labels[name] || [name, '#9CA3AF'];
                            return [
                              <span key="val" style={{ color, fontWeight: 700 }}>
                                {typeof value === 'number' ? value.toFixed(0) : value}
                              </span>,
                              label
                            ];
                          }}
                        />
                        <Legend 
                          wrapperStyle={{ fontSize: '13px', fontWeight: 600, paddingTop: '10px' }}
                          iconSize={16}
                        />
                        <Area
                          type="monotone"
                          dataKey="aqi"
                          yAxisId="left"
                          fill="url(#monthlyGradient)"
                          stroke="#3B82F6"
                          strokeWidth={3}
                          name="Avg AQI"
                          dot={{ r: 4, fill: '#3B82F6', strokeWidth: 2, stroke: '#fff' }}
                          activeDot={{ r: 6, strokeWidth: 2 }}
                        />
                        <Bar 
                          dataKey="avgGood" 
                          yAxisId="right"
                          stackId="days" 
                          fill="#10B981" 
                          name="Good Days"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar 
                          dataKey="avgModerate" 
                          yAxisId="right"
                          stackId="days" 
                          fill="#F59E0B" 
                          name="Moderate Days"
                        />
                        <Bar 
                          dataKey="avgUnhealthy" 
                          yAxisId="right"
                          stackId="days" 
                          fill="#EF4444" 
                          name="Unhealthy Days"
                          radius={[4, 4, 0, 0]}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                    
                    {/* Monthly Statistics */}
                    <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 bg-gradient-to-br from-green-900/30 to-green-800/20 border border-green-700/40 rounded-xl">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle2 className="w-4 h-4 text-green-400" />
                          <div className="text-xs text-green-300 font-semibold">Best Month</div>
                        </div>
                        <div className="text-2xl font-black text-green-400">
                          {monthlyData.reduce((min, curr) => curr.aqi < min.aqi ? curr : min, monthlyData[0]).month}
                        </div>
                        <div className="text-xs text-gray-400 mt-2 flex items-center justify-between">
                          <span>AQI:</span>
                          <span className="font-bold text-green-300">{Math.min(...monthlyData.map(m => m.aqi))}</span>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-gradient-to-br from-red-900/30 to-red-800/20 border border-red-700/40 rounded-xl">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="w-4 h-4 text-red-400" />
                          <div className="text-xs text-red-300 font-semibold">Worst Month</div>
                        </div>
                        <div className="text-2xl font-black text-red-400">
                          {monthlyData.reduce((max, curr) => curr.aqi > max.aqi ? curr : max, monthlyData[0]).month}
                        </div>
                        <div className="text-xs text-gray-400 mt-2 flex items-center justify-between">
                          <span>AQI:</span>
                          <span className="font-bold text-red-300">{Math.max(...monthlyData.map(m => m.aqi))}</span>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-gradient-to-br from-blue-900/30 to-blue-800/20 border border-blue-700/40 rounded-xl">
                        <div className="flex items-center gap-2 mb-2">
                          <Activity className="w-4 h-4 text-blue-400" />
                          <div className="text-xs text-blue-300 font-semibold">Annual Avg</div>
                        </div>
                        <div className="text-2xl font-black text-blue-400">
                          {Math.round(monthlyData.reduce((sum, m) => sum + m.aqi, 0) / monthlyData.length)}
                        </div>
                        <div className="text-xs text-gray-400 mt-2">
                          Past 12 months
                        </div>
                      </div>

                      <div className="p-4 bg-gradient-to-br from-purple-900/30 to-purple-800/20 border border-purple-700/40 rounded-xl">
                        <div className="flex items-center gap-2 mb-2">
                          <Sun className="w-4 h-4 text-purple-400" />
                          <div className="text-xs text-purple-300 font-semibold">Good Days</div>
                        </div>
                        <div className="text-2xl font-black text-purple-400">
                          {monthlyData.reduce((sum, m) => sum + m.avgGood, 0)}
                        </div>
                        <div className="text-xs text-gray-400 mt-2">
                          Total in year
                        </div>
                      </div>
                    </div>

                    {/* Seasonal Insights */}
                    <div className="mt-6 p-4 bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-700/30 rounded-xl">
                      <div className="flex items-start gap-3">
                        <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <h4 className="text-sm font-bold text-gray-100 mb-2">Seasonal Pattern Analysis</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-300">
                            <div>
                              <span className="font-semibold text-orange-400">Winter (Nov-Feb):</span> Highest pollution levels due to lower temperatures and stubble burning
                            </div>
                            <div>
                              <span className="font-semibold text-blue-400">Monsoon (Jul-Sep):</span> Best air quality from rain washing out pollutants
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              )}

              {/* Sources Tab - Pollution Source Analysis */}
              {activeTab === 'sources' && sourceAnalysis && (
                <div className="space-y-6">
                  {/* Header Section with Primary Source */}
                  <Card className="p-8 bg-gradient-to-br from-gray-800 via-orange-900/20 to-red-900/30 border-orange-700/50 shadow-2xl">
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl shadow-lg">
                            <Factory className="w-7 h-7 text-white" />
                          </div>
                          <div>
                            <h3 className="text-2xl font-black text-gray-100">
                              Pollution Source Analysis
                            </h3>
                            <p className="text-sm text-gray-400 mt-1">
                              AI-powered source identification using CPCB pollutant data & meteorological factors
                            </p>
                          </div>
                        </div>
                        <Badge className={`px-4 py-2 text-sm font-bold ${getConfidenceBadgeColor(sourceAnalysis.primarySource.confidence)}`}>
                          {sourceAnalysis.primarySource.confidence} Confidence
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="bg-gray-900/60 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
                          <div className="text-xs text-gray-500 mb-1">Primary Source:</div>
                          <div className="text-xl font-black text-white">
                            {sourceAnalysis.primarySource.name}
                          </div>
                          <div className="text-sm text-gray-400 mt-1">
                            {formatPercentage(sourceAnalysis.primarySource.percentage)}% contribution
                          </div>
                        </div>
                        <div className="bg-gray-900/60 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
                          <div className="text-xs text-gray-500 mb-1">Impact Level:</div>
                          <Badge className={getImpactLevelColor(sourceAnalysis.primarySource.impactLevel)}>
                            {sourceAnalysis.primarySource.impactLevel}
                          </Badge>
                          <div className="text-sm text-gray-400 mt-2">
                            Trend: {(() => {
                              const trendInfo = getTrendInfo(sourceAnalysis.primarySource.trend);
                              const TrendIcon = trendInfo.icon === 'TrendingUp' ? TrendingUp : 
                                              trendInfo.icon === 'TrendingDown' ? TrendingDown : Minus;
                              return (
                                <span className={trendInfo.color}>
                                  <TrendIcon className="w-3 h-3 inline mr-1" />
                                  {sourceAnalysis.primarySource.trend}
                                </span>
                              );
                            })()}
                          </div>
                        </div>
                        <div className="bg-gray-900/60 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
                          <div className="text-xs text-gray-500 mb-1">Analysis Time:</div>
                          <div className="text-sm font-semibold text-gray-300">
                            {sourceAnalysis.timestamp.toLocaleTimeString()}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {sourceAnalysis.timestamp.toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Meteorological Conditions */}
                    <div className="mb-6 p-4 bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-700">
                      <h4 className="font-bold text-gray-100 mb-3 flex items-center gap-2">
                        <CloudRain className="w-5 h-5 text-cyan-400" />
                        Meteorological Conditions
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        <div className="flex items-center gap-2">
                          <Thermometer className="w-4 h-4 text-orange-400" />
                          <div>
                            <div className="text-xs text-gray-500">Temperature</div>
                            <div className="text-sm font-bold text-gray-200">{sourceAnalysis.meteorological.temperature.toFixed(1)}°C</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Droplet className="w-4 h-4 text-blue-400" />
                          <div>
                            <div className="text-xs text-gray-500">Humidity</div>
                            <div className="text-sm font-bold text-gray-200">{sourceAnalysis.meteorological.humidity}%</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Wind className="w-4 h-4 text-green-400" />
                          <div>
                            <div className="text-xs text-gray-500">Wind Speed</div>
                            <div className="text-sm font-bold text-gray-200">{sourceAnalysis.meteorological.windSpeed.toFixed(1)} km/h</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Navigation className="w-4 h-4 text-purple-400" />
                          <div>
                            <div className="text-xs text-gray-500">Direction</div>
                            <div className="text-sm font-bold text-gray-200">{sourceAnalysis.meteorological.windDirection}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Gauge className="w-4 h-4 text-yellow-400" />
                          <div>
                            <div className="text-xs text-gray-500">Dispersion</div>
                            <div className="text-sm font-bold text-gray-200">
                              {(sourceAnalysis.meteorological.dispersionIndex * 100).toFixed(0)}%
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Main Sources Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      {topSources.map((source, index) => {
                        const getIconComponent = () => {
                          switch (source.icon) {
                            case 'Car': return Car;
                            case 'Factory': return Factory;
                            case 'Building': return Building;
                            case 'Wind': return Wind;
                            case 'Leaf': return Leaf;
                            case 'Cloud': return CloudFog;
                            default: return Factory;
                          }
                        };
                        const IconComponent = getIconComponent();
                        const priorityLabels = ['Primary Source', 'Secondary Source', 'Tertiary Source'];
                        const trendInfo = getTrendInfo(source.trend);
                        const TrendIcon = trendInfo.icon === 'TrendingUp' ? TrendingUp : 
                                        trendInfo.icon === 'TrendingDown' ? TrendingDown : Minus;
                        
                        return (
                          <div 
                            key={source.name}
                            className="bg-gradient-to-br from-gray-900 p-5 rounded-2xl border-2 shadow-xl hover:shadow-2xl transition-all hover:scale-105"
                            style={{ 
                              borderColor: `${source.color}80`,
                              background: `linear-gradient(to bottom right, #111827, ${source.color}20)`
                            }}
                          >
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div 
                                  className="p-2 rounded-xl"
                                  style={{ backgroundColor: `${source.color}33` }}
                                >
                                  <IconComponent className="w-6 h-6" style={{ color: source.color }} />
                                </div>
                                <div>
                                  <span className="font-black text-gray-100 text-lg block">{source.name}</span>
                                  <span className="text-xs text-gray-400">{priorityLabels[index]}</span>
                                </div>
                              </div>
                            </div>
                            <div className="relative w-full bg-gray-800 rounded-full h-3 mb-3 overflow-hidden">
                              <div 
                                className="absolute top-0 left-0 h-full rounded-full shadow-lg transition-all duration-1000"
                                style={{ 
                                  width: `${source.percentage}%`,
                                  background: `linear-gradient(to right, ${source.color}, ${source.color}CC)`
                                }}
                              >
                                <div className="absolute inset-0 bg-white/20 animate-pulse" />
                              </div>
                            </div>
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-3xl font-black" style={{ color: source.color }}>
                                {formatPercentage(source.percentage)}%
                              </span>
                              <div className="flex flex-col gap-1">
                                <Badge className={getConfidenceBadgeColor(source.confidence)}>
                                  {source.confidence}
                                </Badge>
                                <Badge className={getImpactLevelColor(source.impactLevel)}>
                                  {source.impactLevel}
                                </Badge>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 mb-3">
                              <TrendIcon className={`w-4 h-4 ${trendInfo.color}`} />
                              <span className={`text-sm font-semibold ${trendInfo.color}`}>
                                {source.trend}
                              </span>
                            </div>
                            <div className="mt-3 pt-3 border-t border-gray-700/50">
                              <div className="text-xs text-gray-400 space-y-1">
                                <div className="flex justify-between">
                                  <span>Peak Hours:</span>
                                  <span className="text-gray-300 font-semibold">
                                    {sourceAnalysis.details.peakHours || 'Variable'}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Main Pollutants:</span>
                                  <span className="text-gray-300 font-semibold">
                                    {sourceAnalysis.details.mainPollutants.slice(0, 2).join(', ')}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* All Sources Breakdown */}
                    <div className="mb-6 bg-gray-900/60 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
                      <h4 className="font-bold text-gray-100 mb-3 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-blue-400" />
                        Complete Source Breakdown
                      </h4>
                      <div className="space-y-2">
                        {sourceAnalysis.sources.map((source) => {
                          const getIconComponent = () => {
                            switch (source.icon) {
                              case 'Car': return Car;
                              case 'Factory': return Factory;
                              case 'Building': return Building;
                              case 'Wind': return Wind;
                              case 'Leaf': return Leaf;
                              case 'Cloud': return CloudFog;
                              default: return Factory;
                            }
                          };
                          const IconComponent = getIconComponent();
                          
                          return (
                            <div key={source.name} className="flex items-center gap-3">
                              <IconComponent className="w-4 h-4" style={{ color: source.color }} />
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-sm font-semibold text-gray-300">{source.name}</span>
                                  <span className="text-sm font-bold" style={{ color: source.color }}>
                                    {formatPercentage(source.percentage)}%
                                  </span>
                                </div>
                                <div className="w-full bg-gray-800 rounded-full h-2">
                                  <div 
                                    className="h-2 rounded-full transition-all duration-500"
                                    style={{ 
                                      width: `${source.percentage}%`,
                                      backgroundColor: source.color
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Detailed Analysis */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <div className="bg-gray-900/60 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
                        <div className="flex items-center gap-2 mb-3">
                          <Info className="w-5 h-5 text-blue-400" />
                          <h4 className="font-bold text-gray-100">Source Details</h4>
                        </div>
                        <div className="space-y-2 text-sm text-gray-300">
                          <div>
                            <span className="text-gray-500">Peak Activity:</span>
                            <span className="ml-2 font-semibold">{sourceAnalysis.details.peakHours}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Main Pollutants:</span>
                            <span className="ml-2 font-semibold">{sourceAnalysis.details.mainPollutants.join(', ')}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Nearby Factors:</span>
                            <div className="mt-1 text-gray-400 text-xs">{sourceAnalysis.details.nearbyFactors}</div>
                          </div>
                          {sourceAnalysis.details.seasonalImpact && (
                            <div>
                              <span className="text-gray-500">Seasonal Impact:</span>
                              <div className="mt-1 text-gray-400 text-xs">{sourceAnalysis.details.seasonalImpact}</div>
                            </div>
                          )}
                          {sourceAnalysis.details.weatherInfluence && (
                            <div>
                              <span className="text-gray-500">Weather Influence:</span>
                              <div className="mt-1 text-gray-400 text-xs">{sourceAnalysis.details.weatherInfluence}</div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="bg-gray-900/60 backdrop-blur-sm p-4 rounded-xl border border-gray-700">
                        <div className="flex items-center gap-2 mb-3">
                          <AlertTriangle className="w-5 h-5 text-yellow-400" />
                          <h4 className="font-bold text-gray-100">Key Insights</h4>
                        </div>
                        <ul className="space-y-2 text-sm text-gray-300">
                          <li className="flex items-start gap-2">
                            <span className="text-yellow-400 mt-0.5">•</span>
                            <span>
                              {sourceAnalysis.primarySource.percentage > 50 
                                ? `${sourceAnalysis.primarySource.name} is the dominant source, contributing over half of the pollution.`
                                : 'Multiple sources are contributing to pollution levels.'}
                            </span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="text-yellow-400 mt-0.5">•</span>
                            <span>
                              Weather conditions show {sourceAnalysis.meteorological.dispersionIndex > 0.6 ? 'good' : sourceAnalysis.meteorological.dispersionIndex > 0.3 ? 'moderate' : 'poor'} dispersion capability.
                            </span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="text-yellow-400 mt-0.5">•</span>
                            <span>
                              {sourceAnalysis.primarySource.trend === 'Increasing' 
                                ? 'Source contribution is increasing - immediate action recommended.'
                                : sourceAnalysis.primarySource.trend === 'Decreasing'
                                ? 'Source contribution is decreasing - current measures are effective.'
                                : 'Source contribution is stable - maintain current monitoring.'}
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Recommendations */}
                    <div className="bg-gradient-to-br from-green-900/30 to-blue-900/30 p-5 rounded-xl border border-green-700/50">
                      <div className="flex items-center gap-2 mb-4">
                        <CheckCircle2 className="w-6 h-6 text-green-400" />
                        <h4 className="font-bold text-gray-100 text-lg">Mitigation Recommendations</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {sourceAnalysis.recommendations.map((rec, idx) => (
                          <div key={idx} className="flex items-start gap-3 p-3 bg-gray-900/60 rounded-lg">
                            <div className="p-1.5 bg-green-500/20 rounded-lg mt-0.5">
                              <CheckCircle2 className="w-4 h-4 text-green-400" />
                            </div>
                            <span className="text-gray-300 text-sm flex-1">{rec}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                </div>
              )}

            </div>
          </div>

          {/* Custom Scrollbar Styles */}
          <style>{`
            .custom-scrollbar::-webkit-scrollbar {
              width: 10px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
              background: rgba(243, 244, 246, 0.5);
              border-radius: 10px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
              background: linear-gradient(180deg, #3B82F6, #06B6D4);
              border-radius: 10px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
              background: linear-gradient(180deg, #2563EB, #0891B2);
            }
          `}</style>
        </motion.div>
      </motion.div>
      )}
    </AnimatePresence>
  );
}

export default DetailedStationModal;
