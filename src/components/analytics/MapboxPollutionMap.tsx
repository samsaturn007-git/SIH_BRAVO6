import { useRef, useEffect, useState, useMemo } from 'react';
import Map, { Marker, Popup, Layer, Source } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { motion } from 'framer-motion';
import { DataCenterReading, getPollutionSeverity } from '@/services/cpcbPollution';
import { Wind, Thermometer, Filter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface MapboxPollutionMapProps {
  dataReadings: DataCenterReading[];
  selectedCenter?: DataCenterReading | null;
  onCenterSelect?: (center: DataCenterReading) => void;
}

const MAPBOX_TOKEN = 'REDACTED';

const MAP_STYLES = [
  { id: 'dark', name: 'Dark', style: 'mapbox://styles/mapbox/dark-v11', icon: '🌑' },
  { id: 'light', name: 'Light', style: 'mapbox://styles/mapbox/light-v11', icon: '☀️' },
  { id: 'streets', name: 'Streets', style: 'mapbox://styles/mapbox/streets-v12', icon: '🗺️' },
  { id: 'satellite', name: 'Satellite', style: 'mapbox://styles/mapbox/satellite-streets-v12', icon: '🛰️' },
];

const POLLUTANTS = [
  { id: 'pm25', name: 'PM2.5', color: '#FF6B6B' },
  { id: 'pm10', name: 'PM10', color: '#FFA500' },
  { id: 'no2', name: 'NO₂', color: '#4ECDC4' },
  { id: 'so2', name: 'SO₂', color: '#FFE66D' },
  { id: 'o3', name: 'O₃', color: '#A8E6CF' },
  { id: 'co', name: 'CO', color: '#95E1D3' }
];

export function MapboxPollutionMap({
  dataReadings,
  selectedCenter: externalSelectedCenter,
  onCenterSelect: externalOnCenterSelect,
}: MapboxPollutionMapProps) {
  const mapRef = useRef<any>(null);
  const [viewState, setViewState] = useState({
    longitude: 77.2090,
    latitude: 28.6139,
    zoom: 10,
    pitch: 0,
    bearing: 0
  });
  const [hoveredStation, setHoveredStation] = useState<DataCenterReading | null>(null);
  const [mapStyle, setMapStyle] = useState(MAP_STYLES[0].style);
  const [selectedCenter, setSelectedCenter] = useState<DataCenterReading | null>(externalSelectedCenter || null);
  const [selectedPollutant, setSelectedPollutant] = useState('pm25');
  const [showHeatmap, setShowHeatmap] = useState(true);

  const onCenterSelect = (center: DataCenterReading) => {
    setSelectedCenter(center);
    externalOnCenterSelect?.(center);
  };

  // Sync external selected center
  useEffect(() => {
    if (externalSelectedCenter !== undefined) {
      setSelectedCenter(externalSelectedCenter);
    }
  }, [externalSelectedCenter]);

  // Generate heatmap data
  const heatmapData = useMemo(() => {
    if (!showHeatmap || dataReadings.length === 0) return null;

    const features = dataReadings.map(reading => ({
      type: 'Feature' as const,
      properties: {
        aqi: reading.aqi,
        intensity: reading.aqi / 500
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

  // Handle map resize
  useEffect(() => {
    const handleResize = () => {
      if (mapRef.current) {
        mapRef.current.resize();
      }
    };

    window.addEventListener('resize', handleResize);
    const timer = setTimeout(handleResize, 100);

    const mapContainer = mapRef.current?.getContainer()?.parentElement;
    let resizeObserver: ResizeObserver | null = null;
    
    if (mapContainer) {
      resizeObserver = new ResizeObserver(() => {
        setTimeout(() => {
          if (mapRef.current) {
            mapRef.current.resize();
          }
        }, 300);
      });
      resizeObserver.observe(mapContainer);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timer);
      resizeObserver?.disconnect();
    };
  }, []);

  // Fly to selected center
  useEffect(() => {
    if (selectedCenter && mapRef.current) {
      mapRef.current.flyTo({
        center: [selectedCenter.center.position.lng, selectedCenter.center.position.lat],
        zoom: 14,
        duration: 1500,
        essential: true
      });
    }
  }, [selectedCenter]);

  return (
    <div className="relative w-full h-full bg-slate-950">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-6 py-4 bg-gradient-to-b from-slate-950/90 to-transparent backdrop-blur-sm">
        <div className="flex items-center gap-6">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">Delhi-NCR Air Quality</h1>
            <p className="text-sm text-gray-400">Real-time monitoring • {dataReadings.length} stations</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-4 py-2 bg-slate-800/50 backdrop-blur-md rounded-lg border border-slate-700/50">
              <div className="text-xs text-gray-400 mb-0.5">Avg AQI</div>
              <div className="text-xl font-bold text-green-400">
                {Math.round(dataReadings.reduce((sum, r) => sum + r.aqi, 0) / dataReadings.length || 0)}
              </div>
            </div>
            <div className="px-4 py-2 bg-slate-800/50 backdrop-blur-md rounded-lg border border-slate-700/50">
              <div className="text-xs text-gray-400 mb-0.5">Critical</div>
              <div className="text-xl font-bold text-red-400">
                {dataReadings.filter(r => r.aqi > 150).length}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {MAP_STYLES.map((style) => (
            <motion.button
              key={style.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setMapStyle(style.style)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                mapStyle === style.style
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                  : 'bg-slate-800/50 text-gray-300 hover:bg-slate-700/50 border border-slate-700/50'
              }`}
            >
              <span className="mr-2">{style.icon}</span>
              {style.name}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Pollutant Selector - Bottom Left */}
      <div className="absolute bottom-6 left-6 z-10 bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-xl p-4 shadow-xl max-w-xs">
        <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <Filter className="w-4 h-4 text-purple-400" />
          Pollutant View
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {POLLUTANTS.map((pollutant) => (
            <motion.button
              key={pollutant.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedPollutant(pollutant.id)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                selectedPollutant === pollutant.id
                  ? 'text-white shadow-md'
                  : 'bg-slate-800/50 text-gray-300 hover:bg-slate-700/50'
              }`}
              style={selectedPollutant === pollutant.id ? { 
                backgroundColor: pollutant.color 
              } : {}}
            >
              {pollutant.name}
            </motion.button>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-slate-700/50">
          <label className="flex items-center justify-between cursor-pointer group">
            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Heatmap</span>
            <div 
              onClick={() => setShowHeatmap(!showHeatmap)}
              className={`w-12 h-6 rounded-full transition-all ${showHeatmap ? 'bg-blue-500' : 'bg-slate-700'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform mt-0.5 ${showHeatmap ? 'ml-6' : 'ml-0.5'}`} />
            </div>
          </label>
        </div>
      </div>

      {/* Legend - Bottom Right */}
      <div className="absolute bottom-6 right-6 z-10 bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-xl p-4 shadow-xl max-w-sm">
        <h4 className="text-sm font-semibold text-white mb-3">AQI Scale</h4>
        <div className="space-y-2">
          {[
            { range: '0-50', color: '#00E400', label: 'Good' },
            { range: '51-100', color: '#FFFF00', label: 'Moderate' },
            { range: '101-150', color: '#FF7E00', label: 'Unhealthy' },
            { range: '151-200', color: '#FF0000', label: 'Very Unhealthy' },
            { range: '200+', color: '#8F3F97', label: 'Hazardous' }
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div
                className="w-4 h-4 rounded-full flex-shrink-0"
                style={{
                  backgroundColor: item.color,
                  boxShadow: `0 0 10px ${item.color}60`
                }}
              />
              <div className="flex-1 flex items-center justify-between">
                <span className="text-sm font-medium text-white">{item.label}</span>
                <span className="text-xs text-gray-400 font-mono">{item.range}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Map Canvas */}
      <div className="absolute inset-0 w-full h-full">
        <Map
          ref={mapRef}
          {...viewState}
          onMove={(evt) => setViewState(evt.viewState)}
          mapStyle={mapStyle}
          mapboxAccessToken={MAPBOX_TOKEN}
          style={{ width: '100%', height: '100%' }}
          attributionControl={false}
        >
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
                  'heatmap-opacity': 0.7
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
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.95 }}
                  animate={{ scale: isSelected ? 1.3 : 1 }}
                  onHoverStart={() => setHoveredStation(reading)}
                  onHoverEnd={() => setHoveredStation(null)}
                >
                  <div
                    className="relative w-14 h-14 rounded-full flex items-center justify-center shadow-2xl border-2 border-white/30"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${severity.color}ff, ${severity.color}aa)`,
                      boxShadow: `0 0 30px ${severity.color}aa, 0 0 60px ${severity.color}60`
                    }}
                  >
                    <div className="text-white font-bold text-sm drop-shadow-lg">
                      {reading.aqi}
                    </div>
                  </div>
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
            >
              <div className="bg-slate-900/98 backdrop-blur-xl border border-slate-700/50 rounded-xl p-3 min-w-[200px]">
                <h4 className="font-bold text-white text-sm mb-1">
                  {hoveredStation.center.name}
                </h4>
                <p className="text-xs text-gray-400 mb-2">
                  {hoveredStation.center.district}
                </p>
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
                <div className="grid grid-cols-2 gap-2 text-xs mt-2">
                  <div className="flex items-center gap-1">
                    <Wind className="w-3 h-3 text-cyan-400" />
                    <span className="text-white">{hoveredStation.windSpeed.toFixed(1)} m/s</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Thermometer className="w-3 h-3 text-red-400" />
                    <span className="text-white">{hoveredStation.temperature.toFixed(1)}°C</span>
                  </div>
                </div>
              </div>
            </Popup>
          )}
        </Map>

        {/* Loading Overlay */}
        {dataReadings.length === 0 && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-white font-medium text-lg">Loading pollution data...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
