import { useState, useEffect, useMemo } from 'react';
import Map, { Source, Layer, Marker, Popup, NavigationControl, FullscreenControl, ScaleControl } from 'react-map-gl';
import type { LayerProps } from 'react-map-gl';
import {
  XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  Area, AreaChart, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip as RechartsTooltip
} from 'recharts';
import {
  Cloud, Droplets, Wind, TrendingUp, TrendingDown,
  Activity, Zap, AlertTriangle, CheckCircle, Info,
  Maximize2, Minimize2, Eye, EyeOff, Layers, MapPin,
  Map as MapIcon, Gauge, Sparkles, Target, ChevronLeft, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = 'REDACTED';

// Delhi NCR boundary
const DELHI_NCR_BOUNDARY = {
  type: 'Feature' as const,
  geometry: {
    type: 'Polygon' as const,
    coordinates: [[
      [76.8, 28.4],
      [76.8, 28.9],
      [77.6, 28.9],
      [77.6, 28.4],
      [76.8, 28.4]
    ]]
  },
  properties: { name: 'Delhi NCR Region' }
};

// Enhanced sensor markers with more data
const sensors = [
  { id: 1, name: 'North West Station', lat: 28.80, lng: 77.10, color: '#ef4444', status: 'critical', aqi: 165, temp: 28 },
  { id: 2, name: 'Central Delhi', lat: 28.65, lng: 77.20, color: '#ef4444', status: 'critical', aqi: 158, temp: 30 },
  { id: 3, name: 'North East Hub', lat: 28.75, lng: 77.32, color: '#f59e0b', status: 'moderate', aqi: 142, temp: 29 },
  { id: 4, name: 'South West Zone', lat: 28.52, lng: 77.10, color: '#3b82f6', status: 'good', aqi: 95, temp: 27 },
  { id: 5, name: 'South East Area', lat: 28.55, lng: 77.32, color: '#eab308', status: 'moderate', aqi: 128, temp: 28 },
];

// Enhanced regions with more detail
const regions = [
  { id: 'north-west', name: 'North West', health: 35, color: '#ef4444', coordinates: [[77.05, 28.75], [77.15, 28.75], [77.15, 28.85], [77.05, 28.85]], population: '2.5M' },
  { id: 'central', name: 'Central', health: 42, color: '#ef4444', coordinates: [[77.15, 28.60], [77.25, 28.60], [77.25, 28.70], [77.15, 28.70]], population: '1.8M' },
  { id: 'north-east', name: 'North East', health: 48, color: '#f59e0b', coordinates: [[77.25, 28.70], [77.40, 28.70], [77.40, 28.80], [77.25, 28.80]], population: '3.2M' },
  { id: 'south-west', name: 'South West', health: 75, color: '#3b82f6', coordinates: [[77.05, 28.45], [77.15, 28.45], [77.15, 28.60], [77.05, 28.60]], population: '1.5M' },
  { id: 'south-east', name: 'South East', health: 62, color: '#eab308', coordinates: [[77.25, 28.50], [77.40, 28.50], [77.40, 28.60], [77.25, 28.60]], population: '2.1M' },
];

export function EnhancedEnvironmentalMap() {
  const [selectedSensor, setSelectedSensor] = useState<typeof sensors[0] | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<typeof regions[0] | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mapStyle, setMapStyle] = useState('dark');
  const [showDelhiNCR, setShowDelhiNCR] = useState(true);
  const [show3D, setShow3D] = useState(true);
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true);

  const [viewState, setViewState] = useState({
    longitude: 77.22,
    latitude: 28.65,
    zoom: 10,
    pitch: 45,
    bearing: 0
  });

  // Real-time data simulation (for future use)
  useEffect(() => {
    const interval = setInterval(() => {
      // Placeholder for real-time updates
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Enhanced chart data
  const environmentalTrendData = useMemo(() => [
    { time: '00:00', aqi: 145, temp: 24, humidity: 65 },
    { time: '04:00', aqi: 138, temp: 22, humidity: 70 },
    { time: '08:00', aqi: 165, temp: 26, humidity: 62 },
    { time: '12:00', aqi: 172, temp: 32, humidity: 55 },
    { time: '16:00', aqi: 168, temp: 31, humidity: 58 },
    { time: '20:00', aqi: 155, temp: 27, humidity: 63 },
    { time: 'Now', aqi: 158, temp: 28, humidity: 65 },
  ], []);

  const pollutantsRadarData = useMemo(() => [
    { pollutant: 'PM2.5', value: 85, max: 100 },
    { pollutant: 'PM10', value: 92, max: 100 },
    { pollutant: 'NO₂', value: 78, max: 100 },
    { pollutant: 'SO₂', value: 65, max: 100 },
    { pollutant: 'CO', value: 95, max: 100 },
    { pollutant: 'O₃', value: 72, max: 100 },
  ], []);

  const co2EmissionsData = useMemo(() => [
    { name: 'Transport', value: 45, change: +12 },
    { name: 'Industry', value: 35, change: -5 },
    { name: 'Buildings', value: 28, change: +8 },
    { name: 'Agriculture', value: 15, change: -2 },
  ], []);

  // GeoJSON for regions
  const regionsGeoJSON = useMemo(() => ({
    type: 'FeatureCollection' as const,
    features: regions.map(region => ({
      type: 'Feature' as const,
      properties: {
        id: region.id,
        name: region.name,
        health: region.health,
        color: region.color,
        population: region.population
      },
      geometry: {
        type: 'Polygon' as const,
        coordinates: [[...region.coordinates, region.coordinates[0]]]
      }
    }))
  }), []);

  const regionLayerStyle: LayerProps = {
    id: 'regions',
    type: 'fill',
    paint: {
      'fill-color': ['get', 'color'],
      'fill-opacity': showHeatmap ? 0.5 : 0.2,
      'fill-outline-color': ['get', 'color']
    }
  };

  const regionBorderStyle: LayerProps = {
    id: 'region-borders',
    type: 'line',
    paint: {
      'line-color': ['get', 'color'],
      'line-width': 3,
      'line-opacity': 0.9
    }
  };

  const getHealthStatus = (health: number) => {
    if (health >= 70) return { label: 'Good', color: 'text-green-400', icon: CheckCircle };
    if (health >= 50) return { label: 'Moderate', color: 'text-yellow-400', icon: Info };
    return { label: 'Poor', color: 'text-red-400', icon: AlertTriangle };
  };

  const mapStyleOptions = [
    { id: 'dark', label: 'Dark', style: 'mapbox://styles/mapbox/dark-v11', icon: '🌙' },
    { id: 'satellite', label: 'Satellite', style: 'mapbox://styles/mapbox/satellite-streets-v12', icon: '🛰️' },
    { id: 'streets', label: 'Streets', style: 'mapbox://styles/mapbox/streets-v12', icon: '🗺️' },
    { id: 'outdoors', label: 'Outdoors', style: 'mapbox://styles/mapbox/outdoors-v12', icon: '🏞️' },
    { id: 'navigation', label: 'Navigation', style: 'mapbox://styles/mapbox/navigation-night-v1', icon: '🧭' },
  ];

  const currentMapStyle = mapStyleOptions.find(s => s.id === mapStyle)?.style || mapStyleOptions[0].style;

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden text-white flex bg-slate-950">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950/20 to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.15),transparent_60%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,rgba(168,85,247,0.12),transparent_60%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,rgba(34,197,94,0.08),transparent_60%)]"></div>
      </div>

      {/* Animated Grid Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(148, 163, 184, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(148, 163, 184, 0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}></div>
      </div>

      {/* Enhanced Left Sidebar with Glassmorphism */}
      <AnimatePresence>
        {leftSidebarOpen && (
          <motion.div
            initial={{ x: -400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -400, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="relative w-80 bg-slate-900/40 backdrop-blur-2xl border-r border-white/10 shadow-2xl overflow-hidden">
            {/* Glassmorphism overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none"></div>
            
            <div className="relative h-full p-5 space-y-4 overflow-y-auto custom-scrollbar">
        {/* Header with Live Indicator */}
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-xl bg-blue-500/20 backdrop-blur-sm border border-blue-400/30">
                <Gauge className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h2 className="text-xl font-black bg-gradient-to-r from-blue-400 via-cyan-400 to-green-400 bg-clip-text text-transparent">
                  Map View
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50"></div>
              <span className="text-xs text-slate-300 font-medium">Live Environmental Data</span>
            </div>
          </div>
        </div>

        {/* Overall Health Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-xl p-5 border border-white/10 shadow-xl hover:shadow-2xl hover:bg-white/8 transition-all">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-slate-300 font-semibold flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-400" />
                Overall Health Index
              </span>
              <Activity className="w-4 h-4 text-blue-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-6xl font-black bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                58
              </span>
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 font-medium">/ 100</span>
                <div className="flex items-center gap-1 text-red-400 text-xs font-semibold">
                  <TrendingDown className="w-3 h-3" />
                  <span>-5%</span>
                </div>
              </div>
            </div>
            <div className="mt-4 h-2.5 bg-slate-800/50 rounded-full overflow-hidden shadow-inner">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '58%' }}
                transition={{ duration: 1, delay: 0.3 }}
                className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full shadow-lg"
              />
            </div>
          </div>
        </motion.div>

        {/* Regional Breakdown */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-white mb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-purple-400" />
            Regional Status
            <span className="ml-auto text-xs font-normal text-slate-400">5 Zones</span>
          </h3>
          {regions.map((region, idx) => {
            const status = getHealthStatus(region.health);
            const StatusIcon = status.icon;
            return (
              <motion.button
                key={region.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                onClick={() => setSelectedRegion(region)}
                className={`w-full p-3 rounded-xl transition-all hover:scale-[1.02] ${
                  selectedRegion?.id === region.id
                    ? 'bg-blue-500/20 backdrop-blur-sm border-blue-400/50 shadow-lg shadow-blue-500/20'
                    : 'bg-white/5 backdrop-blur-sm hover:bg-white/10 border-white/10 hover:border-white/20'
                } border`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full shadow-lg"
                      style={{
                        backgroundColor: region.color,
                        boxShadow: `0 0 10px ${region.color}60`
                      }}
                    />
                    <span className="font-bold text-xs text-white">{region.name}</span>
                  </div>
                  <StatusIcon className={`w-4 h-4 ${status.color}`} />
                </div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-slate-400 font-medium">{region.population} residents</span>
                  <span className={`font-bold text-base ${status.color}`}>{region.health}%</span>
                </div>
                <div className="h-1.5 bg-slate-800/50 rounded-full overflow-hidden shadow-inner">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${region.health}%` }}
                    transition={{ duration: 1, delay: idx * 0.1 + 0.3 }}
                    className="h-full rounded-full shadow-lg"
                    style={{
                      backgroundColor: region.color,
                      boxShadow: `0 0 8px ${region.color}80`
                    }}
                  />
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* 24h Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="rounded-2xl bg-slate-800/50 p-5 border border-slate-700/50 hover:border-slate-600/50 transition-all shadow-lg hover:shadow-xl">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            24-Hour Trend
            <span className="ml-auto text-xs font-normal text-slate-400">AQI History</span>
          </h3>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={environmentalTrendData}>
                <defs>
                  <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#94a3b8' }} stroke="#475569" />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} stroke="#475569" />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '12px', padding: '8px' }}
                  labelStyle={{ color: '#cbd5e1', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="aqi" stroke="#3b82f6" fillOpacity={1} fill="url(#aqiGradient)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* CO₂ Emissions by Sector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="rounded-2xl bg-slate-800/50 p-5 border border-slate-700/50 hover:border-slate-600/50 transition-all shadow-lg hover:shadow-xl">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-orange-400" />
              CO₂ Emissions
            </h3>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-400" />
              <span className="text-xs font-bold text-orange-400">425.8 Gg</span>
            </div>
          </div>
          <div className="space-y-4">
            {co2EmissionsData.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.5 + idx * 0.1 }}
                className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-300 font-medium">{item.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-white font-bold">{item.value}%</span>
                    <span className={`flex items-center gap-1 text-xs font-semibold ${
                      item.change > 0 ? 'text-red-400' : 'text-green-400'
                    }`}>
                      {item.change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {Math.abs(item.change)}%
                    </span>
                  </div>
                </div>
                <div className="h-2.5 bg-slate-700/50 rounded-full overflow-hidden shadow-inner">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.value}%` }}
                    transition={{ duration: 1, delay: 0.6 + idx * 0.1 }}
                    className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full shadow-lg"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CO₂ Emissions by Sector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="rounded-2xl bg-white/5 backdrop-blur-xl p-4 border border-white/10 hover:border-white/20 transition-all shadow-lg hover:shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-orange-400" />
              CO₂ Emissions
            </h3>
            <div className="flex items-center gap-2">
              <Sparkles className="w-3 h-3 text-orange-400" />
              <span className="text-xs font-bold text-orange-400">425.8 Gg</span>
            </div>
          </div>
          <div className="space-y-3">
            {co2EmissionsData.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.5 + idx * 0.05 }}
                className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-white font-bold">{item.value}%</span>
                    <span className={`flex items-center gap-0.5 text-xs font-semibold ${
                      item.change > 0 ? 'text-red-400' : 'text-green-400'
                    }`}>
                      {item.change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {Math.abs(item.change)}%
                    </span>
                  </div>
                </div>
                <div className="h-2 bg-slate-800/50 rounded-full overflow-hidden shadow-inner">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.value}%` }}
                    transition={{ duration: 1, delay: 0.6 + idx * 0.05 }}
                    className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full shadow-lg"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
            </div>

            {/* Toggle Button */}
            <button
              onClick={() => setLeftSidebarOpen(false)}
              className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-12 bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-r-xl flex items-center justify-center hover:bg-slate-800/60 transition-all shadow-xl z-50"
            >
              <ChevronLeft className="w-4 h-4 text-slate-300" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Left Sidebar Toggle (when closed) */}
      {!leftSidebarOpen && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setLeftSidebarOpen(true)}
          className="absolute left-0 top-1/2 -translate-y-1/2 w-8 h-16 bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-r-xl flex items-center justify-center hover:bg-slate-800/60 transition-all shadow-xl z-50"
        >
          <ChevronRight className="w-5 h-5 text-slate-300" />
        </motion.button>
      )}

      {/* Enhanced Center Map */}
      <div className="flex-1 relative">
        {/* Floating Top Controls */}
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-10 flex gap-3">
          {/* Map Style Selector */}
          <div className="bg-slate-900/40 backdrop-blur-2xl rounded-2xl p-2 border border-white/10 shadow-2xl">
            <div className="flex items-center gap-2 mb-2 px-2">
              <MapIcon className="w-3 h-3 text-blue-400" />
              <span className="text-xs font-semibold text-white">Style</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {mapStyleOptions.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setMapStyle(style.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                    mapStyle === style.id
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>{style.icon}</span>
                  <span className="hidden sm:inline">{style.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Layer Toggles */}
          <div className="flex gap-2 bg-slate-900/40 backdrop-blur-2xl rounded-2xl p-2 border border-white/10 shadow-2xl">
            <button
              onClick={() => setShowHeatmap(!showHeatmap)}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-2 text-xs font-medium ${
                showHeatmap
                  ? 'bg-purple-500/30 text-purple-300 border border-purple-400/50'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {showHeatmap ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              <span>Heatmap</span>
            </button>
            <button
              onClick={() => setShow3D(!show3D)}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-2 text-xs font-medium ${
                show3D
                  ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-400/50'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>3D</span>
            </button>
            <button
              onClick={() => setShowDelhiNCR(!showDelhiNCR)}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-2 text-xs font-medium ${
                showDelhiNCR
                  ? 'bg-green-500/30 text-green-300 border border-green-400/50'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <MapPin className="w-3 h-3" />
              <span>NCR</span>
            </button>
          </div>
        </div>

        {/* Map */}
        <Map
          {...viewState}
          onMove={(evt) => setViewState(evt.viewState)}
          mapStyle={currentMapStyle}
          mapboxAccessToken={MAPBOX_TOKEN}
          style={{ width: '100%', height: '100%' }}
        >
          {/* Navigation Controls */}
          <NavigationControl />
          <FullscreenControl />
          <ScaleControl />

          {/* Delhi NCR Region Highlight */}
          {showDelhiNCR && (
            <Source type="geojson" data={DELHI_NCR_BOUNDARY}>
              <Layer
                id="delhi-ncr-fill"
                type="fill"
                paint={{
                  'fill-color': '#3B82F6',
                  'fill-opacity': 0.05
                }}
              />
              <Layer
                id="delhi-ncr-border"
                type="line"
                paint={{
                  'line-color': '#3B82F6',
                  'line-width': 3,
                  'line-opacity': 0.8,
                  'line-dasharray': [2, 2]
                }}
              />
            </Source>
          )}

          <Source id="regions" type="geojson" data={regionsGeoJSON}>
            <Layer {...regionLayerStyle} />
            <Layer {...regionBorderStyle} />
          </Source>

          {/* Enhanced Sensor Markers */}
          {sensors.map((sensor) => (
            <Marker
              key={sensor.id}
              longitude={sensor.lng}
              latitude={sensor.lat}
              anchor="center"
            >
              <button
                onClick={() => setSelectedSensor(sensor)}
                className="relative group cursor-pointer"
              >
                {/* Multi-layer pulsing rings */}
                <div className="absolute inset-0 animate-ping" style={{ animationDuration: '2s' }}>
                  <div
                    className="w-14 h-14 rounded-full opacity-40"
                    style={{ backgroundColor: sensor.color }}
                  />
                </div>
                <div className="absolute inset-0 animate-pulse" style={{ animationDuration: '3s' }}>
                  <div
                    className="w-14 h-14 rounded-full opacity-30"
                    style={{ backgroundColor: sensor.color }}
                  />
                </div>

                {/* Main marker with gradient */}
                <div
                  className="relative w-14 h-14 rounded-full flex items-center justify-center shadow-2xl border-4 border-white/40 backdrop-blur-sm transition-transform group-hover:scale-125"
                  style={{
                    background: `linear-gradient(135deg, ${sensor.color}dd, ${sensor.color}ff)`,
                    boxShadow: `0 0 40px ${sensor.color}90, 0 0 80px ${sensor.color}50`
                  }}
                >
                  <Activity className="w-6 h-6 text-white drop-shadow-lg" />
                </div>

                {/* Floating label with animation */}
                <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:-translate-y-1">
                  <div className="bg-slate-900/98 backdrop-blur-xl px-4 py-2 rounded-xl border border-slate-700/50 shadow-2xl">
                    <div className="text-sm font-bold text-white mb-0.5">{sensor.name}</div>
                    <div className="text-xs text-slate-400 flex items-center gap-2">
                      <span>AQI: <span className="font-bold text-white">{sensor.aqi}</span></span>
                      <span className="w-1 h-1 rounded-full bg-slate-600"></span>
                      <span>{sensor.temp}°C</span>
                    </div>
                  </div>
                </div>
              </button>
            </Marker>
          ))}

          {/* Sensor Popup */}
          {selectedSensor && (
            <Popup
              longitude={selectedSensor.lng}
              latitude={selectedSensor.lat}
              anchor="bottom"
              onClose={() => setSelectedSensor(null)}
              closeButton={false}
              className="sensor-popup"
            >
              <div className="bg-slate-900/98 backdrop-blur-xl rounded-2xl p-5 border border-slate-700/50 shadow-2xl min-w-[300px]">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-black text-white text-lg mb-1">{selectedSensor.name}</h3>
                    <span className={`text-xs px-3 py-1.5 rounded-full font-bold ${
                      selectedSensor.status === 'critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                      selectedSensor.status === 'moderate' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                      'bg-green-500/20 text-green-400 border border-green-500/30'
                    }`}>
                      {selectedSensor.status.toUpperCase()}
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedSensor(null)}
                    className="text-slate-400 hover:text-white p-1 hover:bg-slate-800/50 rounded-lg transition-all"
                  >
                    ✕
                  </button>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl">
                    <span className="text-sm text-slate-400 font-medium">AQI Level</span>
                    <span className="font-black text-white text-2xl">{selectedSensor.aqi}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl">
                    <span className="text-sm text-slate-400 font-medium">Temperature</span>
                    <span className="font-black text-white text-2xl">{selectedSensor.temp}°C</span>
                  </div>
                  <div className="h-2.5 bg-slate-700/50 rounded-full overflow-hidden mt-4 shadow-inner">
                    <div
                      className="h-full rounded-full shadow-lg"
                      style={{
                        width: `${(selectedSensor.aqi / 200) * 100}%`,
                        background: `linear-gradient(90deg, ${selectedSensor.color}dd, ${selectedSensor.color}ff)`,
                        boxShadow: `0 0 10px ${selectedSensor.color}80`
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </Popup>
          )}
        </Map>

        {/* Enhanced Map Controls */}
        <div className="absolute bottom-6 left-6 flex flex-col gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setViewState(prev => ({ ...prev, zoom: prev.zoom + 0.5 }))}
            className="w-12 h-12 bg-slate-900/40 backdrop-blur-2xl rounded-xl flex items-center justify-center hover:bg-slate-800/60 transition-all border border-white/10 shadow-xl hover:shadow-2xl hover:border-blue-400/50"
          >
            <span className="text-2xl font-light text-white">+</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setViewState(prev => ({ ...prev, zoom: prev.zoom - 0.5 }))}
            className="w-12 h-12 bg-slate-900/40 backdrop-blur-2xl rounded-xl flex items-center justify-center hover:bg-slate-800/60 transition-all border border-white/10 shadow-xl hover:shadow-2xl hover:border-blue-400/50"
          >
            <span className="text-2xl font-light text-white">−</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setViewState(prev => ({ ...prev, pitch: prev.pitch === 0 ? 45 : 0 }))}
            className="w-12 h-12 bg-slate-900/40 backdrop-blur-2xl rounded-xl flex items-center justify-center hover:bg-slate-800/60 transition-all border border-white/10 shadow-xl hover:shadow-2xl hover:border-purple-400/50"
          >
            <Layers className="w-5 h-5 text-purple-400" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="w-12 h-12 bg-slate-900/40 backdrop-blur-2xl rounded-xl flex items-center justify-center hover:bg-slate-800/60 transition-all border border-white/10 shadow-xl hover:shadow-2xl hover:border-cyan-400/50"
          >
            <Wind className="w-5 h-5 text-cyan-400" />
          </motion.button>
        </div>

        {/* Legend */}
        <div className="absolute bottom-6 right-6 bg-slate-900/40 backdrop-blur-2xl rounded-2xl p-4 border border-white/10 shadow-2xl">
          <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
            Air Quality Index
          </h4>
          <div className="space-y-2">
            {[
              { label: 'Good', color: '#3b82f6', range: '0-50' },
              { label: 'Moderate', color: '#eab308', range: '51-100' },
              { label: 'Unhealthy', color: '#f59e0b', range: '101-150' },
              { label: 'Very Unhealthy', color: '#ef4444', range: '151-200' },
              { label: 'Hazardous', color: '#7f1d1d', range: '200+' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-xs">
                <div
                  className="w-4 h-4 rounded-lg shadow-lg"
                  style={{
                    backgroundColor: item.color,
                    boxShadow: `0 0 8px ${item.color}60`
                  }}
                />
                <span className="text-white font-semibold flex-1 min-w-[80px]">{item.label}</span>
                <span className="text-slate-400 font-mono text-xs">{item.range}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Enhanced Right Sidebar with Glassmorphism */}
      <AnimatePresence>
        {rightSidebarOpen && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="relative w-80 bg-slate-900/40 backdrop-blur-2xl border-l border-white/10 shadow-2xl overflow-hidden">
            {/* Glassmorphism overlay */}
            <div className="absolute inset-0 bg-gradient-to-bl from-white/5 to-transparent pointer-events-none"></div>
            
            <div className="relative h-full p-5 space-y-4 overflow-y-auto custom-scrollbar">
        {/* Weather Conditions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-2xl bg-gradient-to-br from-blue-900/20 to-cyan-900/20 backdrop-blur-sm p-5 border border-blue-400/20 shadow-lg hover:shadow-xl transition-all">
          <h3 className="text-xs font-bold text-white mb-4 flex items-center gap-2">
            <Cloud className="w-4 h-4 text-blue-400" />
            Current Conditions
            <div className="ml-auto flex items-center gap-1">
              <div className="w-1 h-1 bg-blue-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-blue-400 font-medium">Live</span>
            </div>
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="p-2.5 bg-blue-500/10 backdrop-blur-sm rounded-xl mb-2">
                <Cloud className="w-8 h-8 mx-auto text-blue-400" />
              </div>
              <div className="text-2xl font-black text-white">28°</div>
              <div className="text-xs text-slate-400 mt-1 font-medium">Temperature</div>
            </div>
            <div className="text-center">
              <div className="p-2.5 bg-cyan-500/10 backdrop-blur-sm rounded-xl mb-2">
                <Droplets className="w-8 h-8 mx-auto text-cyan-400" />
              </div>
              <div className="text-2xl font-black text-white">65%</div>
              <div className="text-xs text-slate-400 mt-1 font-medium">Humidity</div>
            </div>
            <div className="text-center">
              <div className="p-2.5 bg-slate-500/10 backdrop-blur-sm rounded-xl mb-2">
                <Wind className="w-8 h-8 mx-auto text-slate-400" />
              </div>
              <div className="text-2xl font-black text-white">12</div>
              <div className="text-xs text-slate-400 mt-1 font-medium">km/h Wind</div>
            </div>
          </div>
        </motion.div>

        {/* Pollutants Radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="rounded-2xl bg-white/5 backdrop-blur-xl p-4 border border-white/10 hover:border-white/20 transition-all shadow-lg hover:shadow-xl">
          <h3 className="text-xs font-bold text-white mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-green-400" />
            Pollutant Levels
            <span className="ml-auto text-xs font-normal text-slate-400">Real-time</span>
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={pollutantsRadarData}>
                <PolarGrid stroke="#475569" />
                <PolarAngleAxis dataKey="pollutant" tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Radar name="Current" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} strokeWidth={2} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '12px', padding: '8px' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Air Quality Forecast */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="rounded-2xl bg-white/5 backdrop-blur-xl p-4 border border-white/10 hover:border-white/20 transition-all shadow-lg hover:shadow-xl">
          <h3 className="text-xs font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-yellow-400" />
            7-Day Forecast
            <span className="ml-auto text-xs font-normal text-slate-400">Prediction</span>
          </h3>
          <div className="space-y-3">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => {
              const aqi = 145 + (Math.random() * 30 - 15);
              const color = aqi > 150 ? '#ef4444' : aqi > 100 ? '#f59e0b' : '#3b82f6';
              return (
                <motion.div
                  key={day}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.4 + idx * 0.04 }}
                  className="flex items-center justify-between hover:bg-white/5 p-2 rounded-xl transition-all">
                  <span className="text-xs text-white font-bold w-12">{day}</span>
                  <div className="flex-1 mx-3 h-2 bg-slate-800/50 rounded-full overflow-hidden shadow-inner">
                    <div
                      className="h-full rounded-full shadow-lg transition-all"
                      style={{
                        width: `${(aqi / 200) * 100}%`,
                        backgroundColor: color,
                        boxShadow: `0 0 8px ${color}80`
                      }}
                    ></div>
                  </div>
                  <span className="text-xs font-black w-12 text-right" style={{ color }}>
                    {Math.round(aqi)}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-gradient-to-br from-green-900/20 to-emerald-900/20 backdrop-blur-sm p-4 border border-green-400/20 hover:shadow-lg hover:shadow-green-500/10 transition-all">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-green-500/20 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-400" />
              </div>
              <span className="text-xs text-slate-400 font-semibold">Good Areas</span>
            </div>
            <div className="text-3xl font-black text-green-400 mb-1">12</div>
            <div className="flex items-center gap-1 text-xs text-green-400">
              <TrendingUp className="w-3 h-3" />
              <span className="font-semibold">+3 this week</span>
            </div>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-red-900/20 to-rose-900/20 backdrop-blur-sm p-4 border border-red-400/20 hover:shadow-lg hover:shadow-red-500/10 transition-all">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-red-500/20 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-red-400" />
              </div>
              <span className="text-xs text-slate-400 font-semibold">Critical Zones</span>
            </div>
            <div className="text-3xl font-black text-red-400 mb-1">8</div>
            <div className="flex items-center gap-1 text-xs text-red-400">
              <TrendingDown className="w-3 h-3" />
              <span className="font-semibold">-2 this week</span>
            </div>
          </div>
        </motion.div>

        {/* Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="rounded-2xl bg-gradient-to-br from-purple-900/15 to-pink-900/15 backdrop-blur-sm p-4 border border-purple-400/20 hover:border-purple-400/30 transition-all shadow-lg hover:shadow-xl">
          <h3 className="text-xs font-bold text-white mb-3 flex items-center gap-2">
            <Info className="w-4 h-4 text-purple-400" />
            Health Advisory
            <span className="ml-auto text-xs font-normal text-slate-400">Updated</span>
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-start gap-2 p-2.5 bg-purple-500/5 rounded-xl hover:bg-purple-500/10 transition-all">
              <span className="text-yellow-400 mt-0.5 font-bold">•</span>
              <span className="flex-1">Limit outdoor activities during peak hours (8-10 AM, 5-7 PM)</span>
            </li>
            <li className="flex items-start gap-2 p-2.5 bg-purple-500/5 rounded-xl hover:bg-purple-500/10 transition-all">
              <span className="text-yellow-400 mt-0.5 font-bold">•</span>
              <span className="flex-1">Use air purifiers indoors, especially in critical zones</span>
            </li>
            <li className="flex items-start gap-2 p-2.5 bg-purple-500/5 rounded-xl hover:bg-purple-500/10 transition-all">
              <span className="text-yellow-400 mt-0.5 font-bold">•</span>
              <span className="flex-1">Wear N95 masks when AQI exceeds 150</span>
            </li>
          </ul>
        </motion.div>
            </div>

            {/* Toggle Button */}
            <button
              onClick={() => setRightSidebarOpen(false)}
              className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-12 bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-l-xl flex items-center justify-center hover:bg-slate-800/60 transition-all shadow-xl z-50"
            >
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right Sidebar Toggle (when closed) */}
      {!rightSidebarOpen && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setRightSidebarOpen(true)}
          className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-16 bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-l-xl flex items-center justify-center hover:bg-slate-800/60 transition-all shadow-xl z-50"
        >
          <ChevronLeft className="w-5 h-5 text-slate-300" />
        </motion.button>
      )}

      {/* Custom Styles */}
      <style>{`
        .sensor-popup .mapboxgl-popup-content {
          background: transparent !important;
          padding: 0 !important;
          box-shadow: none !important;
        }
        .sensor-popup .mapboxgl-popup-tip {
          display: none;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(100, 116, 139, 0.5);
          border-radius: 10px;
          backdrop-filter: blur(10px);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(148, 163, 184, 0.7);
        }
      `}</style>
    </div>
  );
}
