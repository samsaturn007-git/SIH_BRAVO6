import { motion, AnimatePresence } from 'framer-motion';
import { DataCenterReading, getPollutionSeverity } from '@/services/cpcbPollution';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  X,
  Wind,
  MapPin,
  Bell,
  Share2,
  FileText,
  Search,
  Navigation,
  Download,
  TrendingUp,
  TrendingDown,
  Activity,
  Calendar,
  Clock,
  AlertTriangle,
  Info,
  ChevronRight,
  Eye,
  EyeOff,
  Thermometer,
  Droplets,
  CloudRain,
  Sun,
  Moon,
  Users,
  Building,
  Car,
  Factory,
  Leaf,
  Heart,
  Minus
} from 'lucide-react';
import { useState, useMemo } from 'react';
import Map, { Marker, Source, Layer } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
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
  Legend
} from 'recharts';

const MAPBOX_TOKEN = 'REDACTED';

const POLLUTANTS = [
  { id: 'pm25', name: 'PM2.5', unit: 'μg/m³', color: '#FF6B6B', max: 250 },
  { id: 'pm10', name: 'PM10', unit: 'μg/m³', color: '#FFA500', max: 350 },
  { id: 'no2', name: 'NO₂', unit: 'ppb', color: '#4ECDC4', max: 200 },
  { id: 'so2', name: 'SO₂', unit: 'ppb', color: '#FFE66D', max: 80 },
  { id: 'o3', name: 'O₃', unit: 'ppb', color: '#A8E6CF', max: 180 },
  { id: 'co', name: 'CO', unit: 'ppm', color: '#95E1D3', max: 10 }
];

interface DetailedStationModalProps {
  station: DataCenterReading | null;
  onClose: () => void;
}

// Generate realistic forecast data
const generateForecastData = (currentAQI: number) => {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  return hours.map(hour => {
    const variation = Math.sin(hour / 4) * 15 + (Math.random() - 0.5) * 10;
    return {
      hour: `${hour.toString().padStart(2, '0')}:00`,
      aqi: Math.max(10, Math.min(300, currentAQI + variation)),
      formatted: hour,
      pm25: Math.max(5, currentAQI * 0.4 + (Math.random() - 0.5) * 20),
      pm10: Math.max(10, currentAQI * 0.6 + (Math.random() - 0.5) * 30),
      no2: Math.max(5, 30 + (Math.random() - 0.5) * 15),
      temperature: 25 + Math.sin(hour / 3) * 5,
      humidity: 60 + Math.sin(hour / 4) * 15
    };
  });
};

// Generate historical data for trends
const generateHistoricalData = (currentAQI: number) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map(day => ({
    day,
    aqi: Math.max(10, currentAQI + (Math.random() - 0.5) * 40),
    pm25: Math.max(5, currentAQI * 0.4 + (Math.random() - 0.5) * 20),
    pm10: Math.max(10, currentAQI * 0.6 + (Math.random() - 0.5) * 30),
    avgTemp: 22 + (Math.random() - 0.5) * 8
  }));
};

// Generate pollutant comparison data
const generatePollutantRadar = (station: DataCenterReading) => {
  return [
    { pollutant: 'PM2.5', value: (station.pollutants.pm25 / 250) * 100, fullMark: 100 },
    { pollutant: 'PM10', value: (station.pollutants.pm10 / 350) * 100, fullMark: 100 },
    { pollutant: 'NO₂', value: (station.pollutants.no2 / 200) * 100, fullMark: 100 },
    { pollutant: 'SO₂', value: (station.pollutants.so2 / 80) * 100, fullMark: 100 },
    { pollutant: 'O₃', value: (station.pollutants.o3 / 180) * 100, fullMark: 100 },
    { pollutant: 'CO', value: (station.pollutants.co / 10) * 100, fullMark: 100 }
  ];
};



export function DetailedStationModal({ station, onClose }: DetailedStationModalProps) {
  const [selectedTimeRange, setSelectedTimeRange] = useState<'hourly' | 'daily' | 'weekly' | 'monthly'>('hourly');
  const [isWatchlisted, setIsWatchlisted] = useState(false);
  const [selectedPollutantOverlay, setSelectedPollutantOverlay] = useState<string | null>('pm25');
  const [showViewOptions, setShowViewOptions] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'pollutants' | 'forecast' | 'health'>('overview');

  const severity = station ? getPollutionSeverity(station.aqi) : null;
  const forecastData = useMemo(() => station ? generateForecastData(station.aqi) : [], [station?.aqi]);
  const historicalData = useMemo(() => station ? generateHistoricalData(station.aqi) : [], [station?.aqi]);
  const radarData = useMemo(() => station ? generatePollutantRadar(station) : [], [station]);

  const maxForecastAQI = forecastData.length > 0 ? Math.max(...forecastData.map(d => d.aqi)) : 100;

  if (!station || !severity) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/90 backdrop-blur-md z-[9999] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
          className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-3xl max-w-[95vw] w-full max-h-[95vh] overflow-hidden shadow-2xl relative z-[10000]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Content with Scroll */}
          <div className="h-full overflow-y-auto custom-scrollbar bg-white">
            {/* Header with Logo and Actions */}
            <div className="relative bg-white border-b border-gray-200 px-8 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Wind className="w-6 h-6 text-blue-600" />
                    <span className="text-xl font-bold text-gray-900">BreatheairMind</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-600 hover:text-gray-900"
                  >
                    <Search className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-600 hover:text-gray-900"
                  >
                    <Bell className="w-5 h-5" />
                  </Button>
                  <Button
                    onClick={onClose}
                    variant="ghost"
                    size="sm"
                    className="text-gray-600 hover:text-gray-900"
                  >
                    <X className="w-6 h-6" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Main Content Grid */}
            <div className="p-8 space-y-6">
              {/* Top Section: Map + Location Info */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Map View - Takes 2 columns */}
                <Card className="lg:col-span-2 relative overflow-hidden bg-white border-gray-200 h-[500px]">
                  {/* View Options Sidebar */}
                  <div className="absolute top-4 left-4 z-10 bg-white rounded-xl shadow-lg border border-gray-200 p-4 w-48">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-semibold text-gray-700">View Options</span>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <X className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Pollutant Filters */}
                    <div className="space-y-3">
                      <div className="text-xs font-semibold text-gray-500 mb-2">Pollutant</div>
                      {POLLUTANTS.slice(0, 4).map((pollutant) => (
                        <button
                          key={pollutant.id}
                          onClick={() => setSelectedPollutantOverlay(selectedPollutantOverlay === pollutant.id ? null : pollutant.id)}
                          className="flex items-center justify-between w-full text-sm text-gray-700 hover:bg-gray-50 p-2 rounded-lg transition-colors"
                        >
                          <span>{pollutant.name}</span>
                          <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                            selectedPollutantOverlay === pollutant.id ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
                          }`}>
                            {selectedPollutantOverlay === pollutant.id && (
                              <div className="w-2 h-2 bg-white rounded-sm" />
                            )}
                          </div>
                        </button>
                      ))}

                      <div className="border-t border-gray-200 my-3"></div>

                      <div className="text-xs font-semibold text-gray-500 mb-2">AQI Color Area</div>
                      <button className="flex items-center justify-between w-full text-sm text-gray-700 hover:bg-gray-50 p-2 rounded-lg transition-colors">
                        <span>Show Heatmap</span>
                        <div className="w-4 h-4 rounded border-2 border-blue-600 bg-blue-600 flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-sm" />
                        </div>
                      </button>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" className="flex-1 text-xs">
                          Cancel
                        </Button>
                        <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs">
                          Apply
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Map */}
                  <Map
                    mapboxAccessToken={MAPBOX_TOKEN}
                    longitude={station.center.position.lng}
                    latitude={station.center.position.lat}
                    zoom={11}
                    style={{ width: '100%', height: '100%' }}
                    mapStyle="mapbox://styles/mapbox/light-v11"
                  >
                    {/* Station Marker */}
                    <Marker
                      longitude={station.center.position.lng}
                      latitude={station.center.position.lat}
                    >
                      <div className="relative">
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                          className="absolute inset-0 w-12 h-12 -left-2 -top-2 rounded-full"
                          style={{
                            backgroundColor: `${severity.color}40`,
                            filter: 'blur(8px)'
                          }}
                        />
                        <div
                          className="relative w-8 h-8 rounded-full border-4 border-white shadow-xl flex items-center justify-center text-white font-bold"
                          style={{ backgroundColor: severity.color }}
                        >
                          <MapPin className="w-5 h-5" />
                        </div>
                      </div>
                    </Marker>

                    {/* Heat Circle */}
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
                          'circle-radius': 150,
                          'circle-color': severity.color,
                          'circle-opacity': 0.2,
                          'circle-blur': 1
                        }}
                      />
                    </Source>

                    {/* Pollutant Overlays */}
                    {selectedPollutantOverlay && (
                      <>
                        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg border border-gray-200 px-4 py-2">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ 
                              backgroundColor: POLLUTANTS.find(p => p.id === selectedPollutantOverlay)?.color 
                            }} />
                            <div>
                              <div className="text-xs text-gray-500">
                                {POLLUTANTS.find(p => p.id === selectedPollutantOverlay)?.name}
                              </div>
                              <div className="text-sm font-bold text-gray-900">
                                {station.pollutants[selectedPollutantOverlay as keyof typeof station.pollutants].toFixed(1)}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg border border-gray-200 px-4 py-2">
                          <div className="text-xs text-gray-500 mb-1">PM2.5</div>
                          <div className="text-2xl font-bold text-gray-900 mb-1">
                            {station.pollutants.pm25.toFixed(2)}
                          </div>
                          <div className="text-xs text-gray-500">μg/m3</div>
                        </div>
                      </>
                    )}
                  </Map>

                  {/* Map Controls */}
                  <div className="absolute bottom-4 left-4 flex flex-col gap-2">
                    <Button size="sm" className="bg-white hover:bg-gray-50 text-gray-700 shadow-lg border border-gray-200 w-10 h-10 p-0">
                      <Navigation className="w-5 h-5" />
                    </Button>
                    <Button size="sm" className="bg-white hover:bg-gray-50 text-gray-700 shadow-lg border border-gray-200 w-10 h-10 p-0">
                      +
                    </Button>
                    <Button size="sm" className="bg-white hover:bg-gray-50 text-gray-700 shadow-lg border border-gray-200 w-10 h-10 p-0">
                      −
                    </Button>
                  </div>

                  {/* Search Location */}
                  <div className="absolute top-4 right-4 bg-white rounded-xl shadow-lg border border-gray-200 px-4 py-2 flex items-center gap-2 min-w-[250px]">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={`${station.center.location}, United States`}
                      readOnly
                      className="text-sm text-gray-700 bg-transparent border-none outline-none flex-1"
                    />
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full w-8 h-8 p-0">
                      <Search className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>

                {/* Location Info + AQI Gauge - Takes 1 column */}
                <div className="space-y-6">
                  {/* Location Card */}
                  <Card className="p-6 bg-white border-gray-200">
                    <div className="flex items-start gap-2 mb-4">
                      <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                          {station.center.name}
                        </h3>
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <span className="inline-block w-5 h-4 rounded-sm bg-blue-600"></span>
                          United States
                        </p>
                      </div>
                    </div>

                    {/* AQI Gauge */}
                    <div className="flex items-center justify-center my-8">
                      <div className="relative w-48 h-48">
                        {/* Circular Progress */}
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="96"
                            cy="96"
                            r="80"
                            stroke="#e5e7eb"
                            strokeWidth="16"
                            fill="none"
                          />
                          <circle
                            cx="96"
                            cy="96"
                            r="80"
                            stroke={severity.color}
                            strokeWidth="16"
                            fill="none"
                            strokeDasharray={`${(station.aqi / 500) * 502} 502`}
                            strokeLinecap="round"
                            className="transition-all duration-1000"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <div className="text-5xl font-black text-gray-900">
                            {station.aqi}
                          </div>
                          <div className="text-sm text-gray-500 mt-1">AQI</div>
                        </div>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                      <span className="text-sm font-semibold" style={{ color: severity.color }}>
                        {severity.level}
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => setIsWatchlisted(!isWatchlisted)}
                        variant="outline"
                        className={`flex-1 ${isWatchlisted ? 'bg-blue-50 border-blue-600 text-blue-600' : 'border-gray-300 text-gray-700'}`}
                      >
                        <Bell className={`w-4 h-4 mr-2 ${isWatchlisted ? 'fill-current' : ''}`} />
                        Watchlist
                      </Button>
                      <Button variant="ghost" size="sm" className="text-gray-600">
                        <Bell className="w-5 h-5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-gray-600">
                        <Share2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </Card>
                </div>
              </div>

              {/* Air Quality Forecast */}
              <Card className="p-6 bg-white border-gray-200">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">
                    Air Quality Forecast
                  </h3>
                  <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                    {(['hourly', 'daily', 'monthly', 'yearly'] as const).map((range) => (
                      <button
                        key={range}
                        onClick={() => setSelectedTimeRange(range)}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                          selectedTimeRange === range
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {range.charAt(0).toUpperCase() + range.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Forecast Graph */}
                <div className="relative h-80 bg-gradient-to-b from-green-50 to-transparent rounded-xl p-6">
                  {/* Current AQI Indicator */}
                  <div className="absolute top-6 right-6 bg-white rounded-lg shadow-md border border-gray-200 px-4 py-2">
                    <div className="text-xs text-gray-500 mb-1">
                      Thu Aug 11, 2023
                    </div>
                    <div className="flex items-baseline gap-2">
                      <div className="text-2xl font-bold text-green-600">
                        {station.aqi}
                      </div>
                      <div className="text-sm text-gray-500">AQI</div>
                    </div>
                  </div>

                  {/* Graph area with smooth curve */}
                  <div className="relative h-full">
                    {/* Grid lines */}
                    <div className="absolute inset-0">
                      {[0, 25, 50, 75, 100].map((percent) => (
                        <div
                          key={percent}
                          className="absolute w-full border-t border-gray-200"
                          style={{ top: `${percent}%` }}
                        />
                      ))}
                    </div>

                    {/* SVG Line Chart */}
                    <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="#10b981" stopOpacity="0.05" />
                        </linearGradient>
                      </defs>
                      
                      {/* Area under curve */}
                      <path
                        d={`M 0,${100 - (forecastData[0]?.aqi || 0) / maxForecastAQI * 100} ${forecastData.map((d, i) => 
                          `L ${(i / (forecastData.length - 1)) * 100},${100 - (d.aqi / maxForecastAQI * 100)}`
                        ).join(' ')} L 100,100 L 0,100 Z`}
                        fill="url(#areaGradient)"
                        vectorEffect="non-scaling-stroke"
                      />
                      
                      {/* Line */}
                      <path
                        d={`M 0,${100 - (forecastData[0]?.aqi || 0) / maxForecastAQI * 100} ${forecastData.map((d, i) => 
                          `L ${(i / (forecastData.length - 1)) * 100},${100 - (d.aqi / maxForecastAQI * 100)}`
                        ).join(' ')}`}
                        stroke="#10b981"
                        strokeWidth="3"
                        fill="none"
                        vectorEffect="non-scaling-stroke"
                      />
                      
                      {/* Data points */}
                      {forecastData.map((d, i) => (
                        <circle
                          key={i}
                          cx={`${(i / (forecastData.length - 1)) * 100}%`}
                          cy={`${100 - (d.aqi / maxForecastAQI * 100)}%`}
                          r="4"
                          fill="#10b981"
                          stroke="white"
                          strokeWidth="2"
                        />
                      ))}
                      
                      {/* Highlighted point */}
                      <circle
                        cx="50%"
                        cy={`${100 - (forecastData[12]?.aqi || 0) / maxForecastAQI * 100}%`}
                        r="6"
                        fill="#10b981"
                        stroke="white"
                        strokeWidth="3"
                      />
                    </svg>

                    {/* Dotted forecast line */}
                    <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                      <path
                        d={`M 50,${100 - (forecastData[12]?.aqi || 0) / maxForecastAQI * 100} ${forecastData.slice(12).map((d, i) => 
                          `L ${(50 + (i / (forecastData.length - 13)) * 50)},${100 - (d.aqi / maxForecastAQI * 100)}`
                        ).join(' ')}`}
                        stroke="#fbbf24"
                        strokeWidth="2"
                        strokeDasharray="5,5"
                        fill="none"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  </div>

                  {/* X-axis labels */}
                  <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-gray-500 px-6">
                    {['04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00'].map((time, idx) => (
                      <span key={idx}>{time}</span>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Health Tips Button */}
              <div className="flex justify-between items-center">
                <Button
                  variant="outline"
                  className="border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Health Tips
                </Button>
                <Button
                  onClick={onClose}
                  variant="ghost"
                  size="sm"
                  className="text-gray-600"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Custom Scrollbar Styles */}
          <style>{`
            .custom-scrollbar::-webkit-scrollbar {
              width: 8px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
              background: rgba(243, 244, 246, 0.5);
              border-radius: 10px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
              background: rgba(156, 163, 175, 0.5);
              border-radius: 10px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
              background: rgba(107, 114, 128, 0.7);
            }
          `}</style>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default DetailedStationModal;
