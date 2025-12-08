import { useRef, useEffect, useState, useMemo } from 'react';
import Map, { Marker, Popup, Layer, Source, NavigationControl, FullscreenControl, ScaleControl } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { motion } from 'framer-motion';
import { DataCenterReading, getPollutionSeverity } from '@/services/cpcbPollution';
import { Wind, Thermometer, Map as MapIcon, Filter, Clock, Layers, Activity } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface MapboxPollutionMapProps {
  dataReadings: DataCenterReading[];
  selectedCenter: DataCenterReading | null;
  onCenterSelect: (center: DataCenterReading) => void;
  selectedPollutant: string;
  onPollutantChange: (pollutant: string) => void;
  selectedTimeRange: string;
  onTimeRangeChange: (range: string) => void;
  showHeatmap: boolean;
  onHeatmapChange: (show: boolean) => void;
  showBufferRings: boolean;
  onBufferRingsChange: (show: boolean) => void;
  showStationLabels: boolean;
  onStationLabelsChange: (show: boolean) => void;
  showWindDirection: boolean;
  onWindDirectionChange: (show: boolean) => void;
  showIndustrialZones: boolean;
  onIndustrialZonesChange: (show: boolean) => void;
  showTrafficZones: boolean;
  onTrafficZonesChange: (show: boolean) => void;
  isLoadingHistorical: boolean;
  isConnected: boolean;
  apiResponseTime: number;
  lastUpdateTime: Date;
  activeStationsCount: number;
  totalStationsCount: number;
}

const MAPBOX_TOKEN = 'REDACTED';

// Simplified map styles
const MAP_STYLES = [
  { id: 'dark', name: 'Dark', style: 'mapbox://styles/mapbox/dark-v11' },
  { id: 'satellite', name: 'Satellite', style: 'mapbox://styles/mapbox/satellite-streets-v12' },
  { id: 'streets', name: 'Streets', style: 'mapbox://styles/mapbox/streets-v12' },
  { id: 'outdoors', name: 'Outdoors', style: 'mapbox://styles/mapbox/outdoors-v12' },
];

// Pollutant options
const POLLUTANTS = [
  { id: 'pm25', name: 'PM2.5', color: '#FF6B6B' },
  { id: 'pm10', name: 'PM10', color: '#FFA500' },
  { id: 'no2', name: 'NO₂', color: '#4ECDC4' },
  { id: 'so2', name: 'SO₂', color: '#FFE66D' },
  { id: 'o3', name: 'O₃', color: '#A8E6CF' },
  { id: 'co', name: 'CO', color: '#95E1D3' }
];

const TIME_RANGES = [
  { id: 'live', name: 'Live' },
  { id: '1h', name: '1H' },
  { id: '6h', name: '6H' },
  { id: '24h', name: '24H' }
];

export function MapboxPollutionMap({
  dataReadings,
  selectedCenter,
  onCenterSelect,
  selectedPollutant,
  onPollutantChange,
  selectedTimeRange,
  onTimeRangeChange,
  showHeatmap,
  onHeatmapChange,
  showBufferRings,
  onBufferRingsChange,
  showStationLabels,
  onStationLabelsChange,
  showWindDirection,
  onWindDirectionChange,
  showIndustrialZones,
  onIndustrialZonesChange,
  showTrafficZones,
  onTrafficZonesChange,
  isLoadingHistorical,
  isConnected,
  apiResponseTime,
  lastUpdateTime,
  activeStationsCount,
  totalStationsCount
}: MapboxPollutionMapProps) {
  const mapRef = useRef<any>(null);
  const [viewState, setViewState] = useState({
    longitude: 77.2090,
    latitude: 28.6139,
    zoom: 9.5,
    pitch: 0,
    bearing: 0
  });
  const [hoveredStation, setHoveredStation] = useState<DataCenterReading | null>(null);
  const [mapStyle, setMapStyle] = useState(MAP_STYLES[0].style);
  const [isInitialized, setIsInitialized] = useState(false);

  // Generate heatmap data
  const heatmapData = useMemo(() => {
    if (!showHeatmap || dataReadings.length === 0) return null;

    const features = dataReadings.map(reading => ({
      type: 'Feature' as const,
      properties: {
        aqi: reading.aqi,
        intensity: reading.aqi / 500 // Normalize to 0-1
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [reading.center.position.lng, reading.center.position.lat]
      }
    }));

    return {
      type: 'FeatureCollection' as const,
      features
    };
  }, [dataReadings, showHeatmap]);

  // Generate buffer rings data
  const bufferData = useMemo(() => {
    if (!showBufferRings || dataReadings.length === 0) return null;

    const features = dataReadings.map(reading => {
      const severity = getPollutionSeverity(reading.aqi);
      return {
        type: 'Feature' as const,
        properties: {
          aqi: reading.aqi,
          color: severity.color,
          name: reading.center.name
        },
        geometry: {
          type: 'Point' as const,
          coordinates: [reading.center.position.lng, reading.center.position.lat]
        }
      };
    });

    return {
      type: 'FeatureCollection' as const,
      features
    };
  }, [dataReadings, showBufferRings]);

  // Generate zone type data for highlighting industrial and traffic areas
  const zoneTypeData = useMemo(() => {
    if (dataReadings.length === 0) return { industrial: null, traffic: null };

    const industrialFeatures = dataReadings
      .filter(r => r.center.type === 'industrial')
      .map(reading => ({
        type: 'Feature' as const,
        properties: {
          name: reading.center.name,
          aqi: reading.aqi
        },
        geometry: {
          type: 'Point' as const,
          coordinates: [reading.center.position.lng, reading.center.position.lat]
        }
      }));

    const trafficFeatures = dataReadings
      .filter(r => r.center.type === 'traffic')
      .map(reading => ({
        type: 'Feature' as const,
        properties: {
          name: reading.center.name,
          aqi: reading.aqi
        },
        geometry: {
          type: 'Point' as const,
          coordinates: [reading.center.position.lng, reading.center.position.lat]
        }
      }));

    return {
      industrial: industrialFeatures.length > 0 ? {
        type: 'FeatureCollection' as const,
        features: industrialFeatures
      } : null,
      traffic: trafficFeatures.length > 0 ? {
        type: 'FeatureCollection' as const,
        features: trafficFeatures
      } : null
    };
  }, [dataReadings]);

  // Initial fly to Delhi NCR on component mount
  useEffect(() => {
    if (mapRef.current && !isInitialized) {
      setTimeout(() => {
        mapRef.current.flyTo({
          center: [77.2090, 28.6139],
          zoom: 9.5,
          duration: 2000,
          essential: true,
          curve: 1.2
        });
        setIsInitialized(true);
      }, 500);
    }
  }, [isInitialized]);

  // Fly to selected center with smooth animation
  useEffect(() => {
    if (selectedCenter && mapRef.current) {
      mapRef.current.flyTo({
        center: [selectedCenter.center.position.lng, selectedCenter.center.position.lat],
        zoom: 14,
        duration: 1500,
        pitch: 0,
        bearing: 0,
        essential: true,
        curve: 1.5
      });
    }
  }, [selectedCenter]);

  return (
    <div className="space-y-4">
      {/* Compact Controls Bar - Above Map */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-center gap-3 bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-xl p-3 shadow-lg flex-wrap"
      >
        {/* Map Style Selector */}
        <div className="flex items-center gap-2">
          <MapIcon className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-semibold text-gray-400">Style:</span>
          <div className="flex gap-1">
            {MAP_STYLES.map((style) => (
              <motion.button
                key={style.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setMapStyle(style.style)}
                className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                  mapStyle === style.style
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50'
                }`}
              >
                {style.name}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Vertical Divider */}
        <div className="h-6 w-px bg-slate-600/50" />

        {/* Pollutant Selector */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-semibold text-gray-400">Pollutant:</span>
          <div className="flex gap-1">
            {POLLUTANTS.map((pollutant) => (
              <motion.button
                key={pollutant.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onPollutantChange(pollutant.id)}
                className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                  selectedPollutant === pollutant.id
                    ? 'text-white shadow-md'
                    : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50'
                }`}
                style={selectedPollutant === pollutant.id ? { 
                  backgroundColor: pollutant.color 
                } : {}}
              >
                {pollutant.name}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Vertical Divider */}
        <div className="h-6 w-px bg-slate-600/50" />

        {/* Time Range Selector */}
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-green-400" />
          <span className="text-xs font-semibold text-gray-400">Range:</span>
          <div className="flex gap-1">
            {TIME_RANGES.map((range) => (
              <motion.button
                key={range.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onTimeRangeChange(range.id)}
                disabled={isLoadingHistorical && range.id !== 'live'}
                className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                  selectedTimeRange === range.id
                    ? 'bg-green-500 text-white shadow-md'
                    : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50 disabled:opacity-40 disabled:cursor-not-allowed'
                }`}
              >
                {range.name}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Vertical Divider */}
        <div className="h-6 w-px bg-slate-600/50" />

        {/* Map Layers Toggle */}
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold text-gray-400">Layers:</span>
          <div className="flex gap-1">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onHeatmapChange(!showHeatmap)}
              className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                showHeatmap
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50'
              }`}
            >
              Heat
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onBufferRingsChange(!showBufferRings)}
              className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                showBufferRings
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50'
              }`}
            >
              Rings
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onStationLabelsChange(!showStationLabels)}
              className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                showStationLabels
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50'
              }`}
            >
              Labels
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onWindDirectionChange(!showWindDirection)}
              className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                showWindDirection
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50'
              }`}
            >
              Wind
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onIndustrialZonesChange(!showIndustrialZones)}
              className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                showIndustrialZones
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50'
              }`}
            >
              Industry
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onTrafficZonesChange(!showTrafficZones)}
              className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                showTrafficZones
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50'
              }`}
            >
              Traffic
            </motion.button>
          </div>
        </div>

        {/* Vertical Divider */}
        <div className="h-6 w-px bg-slate-600/50" />

        {/* Network Status Indicator */}
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-semibold text-gray-400">Status:</span>
          <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
            }`} />
            <span className="text-xs text-gray-300">
              {activeStationsCount}/{totalStationsCount}
            </span>
            {apiResponseTime && (
              <span className="text-xs text-gray-400 ml-1">
                {apiResponseTime}ms
              </span>
            )}
            {lastUpdateTime && (
              <span className="text-xs text-gray-500 ml-1">
                • {new Date(lastUpdateTime).toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
      </motion.div>

      {/* Map Canvas */}
      <div className="relative w-full h-[700px] rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700/50 ring-1 ring-blue-500/20">
        {/* Compact Info Panel */}
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute top-4 left-4 z-10 bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-xl p-3 shadow-xl hover:shadow-2xl transition-shadow duration-300"
        >
          <div className="flex items-center gap-3">
            <div className="text-center">
              <div className="text-2xl font-black text-blue-400">
                {dataReadings.length}
              </div>
              <div className="text-[10px] text-gray-400 font-medium">Stations</div>
            </div>
            <div className="w-px h-10 bg-slate-700/50" />
            <div className="text-center">
              <div className="text-2xl font-black text-green-400">
                {Math.round(dataReadings.reduce((sum, r) => sum + r.aqi, 0) / dataReadings.length || 0)}
              </div>
              <div className="text-[10px] text-gray-400 font-medium">Avg AQI</div>
            </div>
            <div className="w-px h-10 bg-slate-700/50" />
            <div className="text-center">
              <div className="text-2xl font-black text-red-400">
                {dataReadings.filter(r => r.aqi > 150).length}
              </div>
              <div className="text-[10px] text-gray-400 font-medium">Critical</div>
            </div>
          </div>
        </motion.div>

        <Map
          ref={mapRef}
          {...viewState}
          onMove={(evt) => setViewState(evt.viewState)}
          mapStyle={mapStyle}
          mapboxAccessToken={MAPBOX_TOKEN}
          style={{ width: '100%', height: '100%' }}
          attributionControl={false}
        >
          {/* Navigation Controls */}
          <NavigationControl />
          <FullscreenControl />
          <ScaleControl />

          {/* Heatmap Layer */}
          {showHeatmap && heatmapData && (
            <Source type="geojson" data={heatmapData}>
              <Layer
                id="heatmap"
                type="heatmap"
                paint={{
                  'heatmap-weight': ['interpolate', ['linear'], ['get', 'intensity'], 0, 0, 1, 1],
                  'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 1, 9, 3],
                  'heatmap-color': [
                    'interpolate',
                    ['linear'],
                    ['heatmap-density'],
                    0, 'rgba(0, 228, 0, 0)',
                    0.2, 'rgb(0, 228, 0)',
                    0.4, 'rgb(255, 255, 0)',
                    0.6, 'rgb(255, 126, 0)',
                    0.8, 'rgb(255, 0, 0)',
                    1, 'rgb(143, 63, 151)'
                  ],
                  'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 2, 9, 20],
                  'heatmap-opacity': 0.6
                }}
              />
            </Source>
          )}

          {/* Buffer Rings */}
          {showBufferRings && bufferData && (
          <Source type="geojson" data={bufferData}>
            <Layer
              id="buffer-rings"
              type="circle"
              paint={{
                'circle-radius': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  8, 10,
                  12, 30,
                  16, 60
                ],
                'circle-color': ['get', 'color'],
                'circle-opacity': 0.1,
                'circle-stroke-width': 2,
                'circle-stroke-color': ['get', 'color'],
                'circle-stroke-opacity': 0.3
              }}
            />
          </Source>
        )}

        {/* Industrial Zones Highlight */}
        {showIndustrialZones && zoneTypeData.industrial && (
          <Source type="geojson" data={zoneTypeData.industrial}>
            <Layer
              id="industrial-zones"
              type="circle"
              paint={{
                'circle-radius': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  8, 15,
                  12, 40,
                  16, 80
                ],
                'circle-color': '#FF6B00',
                'circle-opacity': 0.15,
                'circle-stroke-width': 3,
                'circle-stroke-color': '#FF6B00',
                'circle-stroke-opacity': 0.6
              }}
            />
          </Source>
        )}

        {/* Traffic Zones Highlight */}
        {showTrafficZones && zoneTypeData.traffic && (
          <Source type="geojson" data={zoneTypeData.traffic}>
            <Layer
              id="traffic-zones"
              type="circle"
              paint={{
                'circle-radius': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  8, 15,
                  12, 40,
                  16, 80
                ],
                'circle-color': '#FFEB3B',
                'circle-opacity': 0.15,
                'circle-stroke-width': 3,
                'circle-stroke-color': '#FFEB3B',
                'circle-stroke-opacity': 0.6
              }}
            />
          </Source>
        )}

        {/* Station Markers */}
        {dataReadings.map((reading) => {
          const severity = getPollutionSeverity(reading.aqi);
          const isSelected = selectedCenter?.center.id === reading.center.id;

          return (
            <Marker
              key={reading.center.id}
              longitude={reading.center.position.lng}
              latitude={reading.center.position.lat}
              onClick={(e: any) => {
                e.originalEvent.stopPropagation();
                onCenterSelect(reading);
              }}
            >
              <motion.div
                className="relative cursor-pointer"
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.95 }}
                animate={{
                  scale: isSelected ? 1.2 : 1,
                }}
                transition={{ duration: 0.2 }}
                onHoverStart={() => setHoveredStation(reading)}
                onHoverEnd={() => setHoveredStation(null)}
              >
                {/* Subtle Pulse Animation */}
                <motion.div
                  className="absolute inset-0 rounded-full"
                  animate={{
                    scale: [1, 1.8, 1],
                    opacity: [0.5, 0, 0.5]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  style={{
                    backgroundColor: severity.color,
                  }}
                />

                {/* Main Marker */}
                <div
                  className="relative w-12 h-12 rounded-full flex items-center justify-center shadow-xl border-3 border-white/30 backdrop-blur-sm transition-all duration-200"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${severity.color}ff, ${severity.color}aa)`,
                    boxShadow: `0 0 30px ${severity.color}aa, 0 0 60px ${severity.color}60`
                  }}
                >
                  <div className="text-white font-bold text-sm drop-shadow-lg">
                    {reading.aqi}
                  </div>
                </div>

                {/* Selection Ring */}
                {isSelected && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-3"
                    animate={{
                      scale: [1.6, 1.8, 1.6],
                      opacity: [0.8, 0.5, 0.8]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{
                      borderColor: severity.color,
                      boxShadow: `0 0 20px ${severity.color}`
                    }}
                  />
                )}

                {/* Station Label */}
                {showStationLabels && (
                  <div 
                    className="absolute top-full mt-1 left-1/2 transform -translate-x-1/2 whitespace-nowrap"
                    style={{ pointerEvents: 'none' }}
                  >
                    <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/50 rounded px-2 py-1 shadow-lg">
                      <span className="text-[10px] font-semibold text-white">
                        {reading.center.name}
                      </span>
                    </div>
                  </div>
                )}

                {/* Wind Direction Indicator */}
                {showWindDirection && (
                  <motion.div
                    className="absolute"
                    style={{
                      top: '-20px',
                      left: '50%',
                      transform: `translateX(-50%) rotate(${reading.windDirection}deg)`,
                    }}
                    animate={{
                      y: [0, -5, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <Wind 
                      className="w-4 h-4 text-cyan-400 drop-shadow-lg" 
                      strokeWidth={2.5}
                    />
                    <div 
                      className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-[8px] font-bold text-cyan-400 whitespace-nowrap bg-slate-900/80 px-1 rounded"
                      style={{ pointerEvents: 'none' }}
                    >
                      {reading.windSpeed} km/h
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </Marker>
          );
        })}

        {/* Hover Popup */}
        {hoveredStation && !selectedCenter && (
          <Popup
            longitude={hoveredStation.center.position.lng}
            latitude={hoveredStation.center.position.lat}
            anchor="top"
            closeButton={false}
            closeOnClick={false}
            className="pollution-popup"
          >
            <div className="bg-slate-900/98 backdrop-blur-xl border border-slate-700/50 rounded-xl p-3 min-w-[200px] shadow-2xl">
              <h4 className="font-bold text-white text-sm mb-1">
                {hoveredStation.center.name}
              </h4>
              <p className="text-xs text-gray-400 mb-2 font-medium">
                {hoveredStation.center.district}
              </p>

              <div className="flex items-center gap-2 mb-2">
                <Badge
                  className="text-xs font-bold px-2 py-0.5"
                  style={{
                    background: `linear-gradient(135deg, ${getPollutionSeverity(hoveredStation.aqi).color}20, ${getPollutionSeverity(hoveredStation.aqi).color}30)`,
                    color: getPollutionSeverity(hoveredStation.aqi).color,
                    borderColor: `${getPollutionSeverity(hoveredStation.aqi).color}60`,
                    borderWidth: '1px'
                  }}
                >
                  AQI: {hoveredStation.aqi}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1 bg-slate-800/50 rounded p-1.5">
                  <Wind className="w-3 h-3 text-cyan-400" />
                  <div>
                    <div className="text-gray-400 text-[10px]">Wind</div>
                    <div className="text-white font-semibold text-xs">{hoveredStation.windSpeed.toFixed(1)} m/s</div>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-slate-800/50 rounded p-1.5">
                  <Thermometer className="w-3 h-3 text-red-400" />
                  <div>
                    <div className="text-gray-400 text-[10px]">Temp</div>
                    <div className="text-white font-semibold text-xs">{hoveredStation.temperature.toFixed(1)}°C</div>
                  </div>
                </div>
              </div>
            </div>
          </Popup>
        )}
      </Map>

      {/* Loading Overlay */}
      {dataReadings.length === 0 && (
        <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white font-medium">Loading pollution data...</p>
          </div>
        </div>
      )}
      </div>

      {/* AQI Legend - Below Map */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-xl p-4 shadow-lg"
      >
        <h4 className="text-white font-bold text-sm mb-3 flex items-center gap-2">
          <motion.div 
            className="w-2 h-2 rounded-full bg-blue-500"
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          AQI Scale & Health Impact
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { range: '0-50', color: '#00E400', label: 'Good', impact: 'Safe for everyone' },
            { range: '51-100', color: '#FFFF00', label: 'Moderate', impact: 'Acceptable quality' },
            { range: '101-150', color: '#FF7E00', label: 'Unhealthy', impact: 'Sensitive groups affected' },
            { range: '151-200', color: '#FF0000', label: 'Very Unhealthy', impact: 'Health warnings' },
            { range: '200+', color: '#8F3F97', label: 'Hazardous', impact: 'Emergency conditions' }
          ].map((item, idx) => (
            <motion.div 
              key={idx} 
              whileHover={{ 
                scale: 1.03,
                y: -2,
                transition: { duration: 0.2 }
              }}
              className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/30 hover:bg-slate-900/50 transition-all cursor-pointer"
            >
              <div
                className="w-5 h-5 rounded-full shadow-lg flex-shrink-0"
                style={{
                  backgroundColor: item.color,
                  boxShadow: `0 0 10px ${item.color}60`
                }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{item.label}</span>
                  <span className="text-[10px] text-gray-400 font-mono">{item.range}</span>
                </div>
                <div className="text-[10px] text-gray-500 truncate">{item.impact}</div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {/* Gradient Bar */}
        <div className="mt-3 pt-3 border-t border-slate-700/50">
          <div 
            className="h-2 rounded-full overflow-hidden"
            style={{
              background: 'linear-gradient(to right, #00E400, #FFFF00, #FF7E00, #FF0000, #8F3F97)'
            }}
          />
          <div className="flex justify-between mt-1.5 text-[10px] text-gray-500 font-mono">
            <span>0</span>
            <span>100</span>
            <span>200</span>
            <span>300</span>
            <span>400</span>
            <span>500+</span>
          </div>
        </div>

        {/* Active Layer Indicators */}
        {(showIndustrialZones || showTrafficZones || showStationLabels || showWindDirection) && (
          <div className="mt-3 pt-3 border-t border-slate-700/50">
            <h5 className="text-xs font-semibold text-gray-400 mb-2">Active Layers</h5>
            <div className="flex flex-wrap gap-2">
              {showIndustrialZones && (
                <div className="flex items-center gap-1.5 bg-orange-500/10 border border-orange-500/30 rounded-lg px-2 py-1">
                  <div className="w-3 h-3 rounded-full bg-orange-500/40 border-2 border-orange-500" />
                  <span className="text-xs font-medium text-orange-400">Industrial Zones</span>
                </div>
              )}
              {showTrafficZones && (
                <div className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-2 py-1">
                  <div className="w-3 h-3 rounded-full bg-yellow-500/40 border-2 border-yellow-500" />
                  <span className="text-xs font-medium text-yellow-400">Traffic Zones</span>
                </div>
              )}
              {showStationLabels && (
                <div className="flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/30 rounded-lg px-2 py-1">
                  <MapIcon className="w-3 h-3 text-blue-400" />
                  <span className="text-xs font-medium text-blue-400">Station Labels</span>
                </div>
              )}
              {showWindDirection && (
                <div className="flex items-center gap-1.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg px-2 py-1">
                  <Wind className="w-3 h-3 text-cyan-400" />
                  <span className="text-xs font-medium text-cyan-400">Wind Direction</span>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
