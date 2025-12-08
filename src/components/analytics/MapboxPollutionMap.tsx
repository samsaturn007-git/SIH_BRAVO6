import { useRef, useEffect, useState, useMemo } from 'react';
import Map, { Marker, Popup, Layer, Source, NavigationControl, FullscreenControl, ScaleControl } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { motion } from 'framer-motion';
import { DataCenterReading, getPollutionSeverity } from '@/services/cpcbPollution';
import { Wind, Thermometer, Map as MapIcon, Layers as LayersIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface MapboxPollutionMapProps {
  dataReadings: DataCenterReading[];
  selectedCenter: DataCenterReading | null;
  onCenterSelect: (center: DataCenterReading) => void;
  selectedPollutant: string;
  showHeatmap: boolean;
  showBufferRings: boolean;
}

const MAPBOX_TOKEN = 'REDACTED';

// Custom map styles with different themes
const MAP_STYLES = [
  { id: 'dark', name: 'Dark', style: 'mapbox://styles/mapbox/dark-v11', icon: '🌙' },
  { id: 'satellite', name: 'Satellite', style: 'mapbox://styles/mapbox/satellite-streets-v12', icon: '🛰️' },
  { id: 'streets', name: 'Streets', style: 'mapbox://styles/mapbox/streets-v12', icon: '🗺️' },
  { id: 'outdoors', name: 'Outdoors', style: 'mapbox://styles/mapbox/outdoors-v12', icon: '🏞️' },
  { id: 'navigationNight', name: 'Navigation', style: 'mapbox://styles/mapbox/navigation-night-v1', icon: '🧭' },
];

// Delhi NCR boundary (approximate polygon covering Delhi, Noida, Gurgaon, Ghaziabad, Faridabad)
const DELHI_NCR_BOUNDARY = {
  type: 'Feature' as const,
  geometry: {
    type: 'Polygon' as const,
    coordinates: [[
      [76.8, 28.4],     // Southwest
      [76.8, 28.9],     // Northwest
      [77.6, 28.9],     // Northeast
      [77.6, 28.4],     // Southeast
      [76.8, 28.4]      // Close polygon
    ]]
  },
  properties: {
    name: 'Delhi NCR Region'
  }
};

export function MapboxPollutionMap({
  dataReadings,
  selectedCenter,
  onCenterSelect,
  showHeatmap,
  showBufferRings
}: MapboxPollutionMapProps) {
  const mapRef = useRef<any>(null);
  const [viewState, setViewState] = useState({
    longitude: 77.2090,
    latitude: 28.6139,
    zoom: 10,
    pitch: 45,
    bearing: 0
  });
  const [hoveredStation, setHoveredStation] = useState<DataCenterReading | null>(null);
  const [mapStyle, setMapStyle] = useState(MAP_STYLES[0].style);
  const [show3D, setShow3D] = useState(true);
  const [showDelhiNCR, setShowDelhiNCR] = useState(true);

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

  // Fly to selected center
  useEffect(() => {
    if (selectedCenter && mapRef.current) {
      mapRef.current.flyTo({
        center: [selectedCenter.center.position.lng, selectedCenter.center.position.lat],
        zoom: 13,
        duration: 2000,
        pitch: 60,
        essential: true
      });
    }
  }, [selectedCenter]);

  // Add 3D buildings layer
  useEffect(() => {
    if (!mapRef.current || !show3D) return;

    const map = mapRef.current.getMap();

    map.on('load', () => {
      // Add 3D buildings
      if (!map.getLayer('3d-buildings')) {
        const layers = map.getStyle().layers;
        const labelLayerId = layers.find(
          (layer: any) => layer.type === 'symbol' && layer.layout['text-field']
        )?.id;

        map.addLayer(
          {
            id: '3d-buildings',
            source: 'composite',
            'source-layer': 'building',
            filter: ['==', 'extrude', 'true'],
            type: 'fill-extrusion',
            minzoom: 15,
            paint: {
              'fill-extrusion-color': '#1e293b',
              'fill-extrusion-height': [
                'interpolate',
                ['linear'],
                ['zoom'],
                15,
                0,
                15.05,
                ['get', 'height']
              ],
              'fill-extrusion-base': [
                'interpolate',
                ['linear'],
                ['zoom'],
                15,
                0,
                15.05,
                ['get', 'min_height']
              ],
              'fill-extrusion-opacity': 0.6
            }
          },
          labelLayerId
        );
      }
    });
  }, [show3D]);

  return (
    <div className="relative w-full h-[700px] rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700/50 ring-1 ring-blue-500/20">
      {/* Enhanced Map Style Selector */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-3 shadow-2xl">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <MapIcon className="w-4 h-4 text-blue-400" />
            </div>
            <span className="text-xs font-semibold text-white">Map Style</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {MAP_STYLES.map((style) => (
              <button
                key={style.id}
                onClick={() => setMapStyle(style.style)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-all flex items-center gap-2 ${mapStyle === style.style
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/30'
                  : 'bg-slate-800/80 text-gray-400 hover:bg-slate-700/80 hover:text-white'
                  }`}
              >
                <span>{style.icon}</span>
                <span>{style.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Layer Controls */}
        <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-3 shadow-2xl">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <LayersIcon className="w-4 h-4 text-purple-400" />
            </div>
            <span className="text-xs font-semibold text-white">Layers</span>
          </div>
          <div className="space-y-2">
            <button
              onClick={() => setShow3D(!show3D)}
              className={`w-full px-3 py-2 rounded-xl text-xs font-medium transition-all ${show3D
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                : 'bg-slate-800/80 text-gray-400 hover:bg-slate-700/80'
                }`}
            >
              {show3D ? '3D Buildings On' : '3D Buildings Off'}
            </button>
            <button
              onClick={() => setShowDelhiNCR(!showDelhiNCR)}
              className={`w-full px-3 py-2 rounded-xl text-xs font-medium transition-all ${showDelhiNCR
                ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                : 'bg-slate-800/80 text-gray-400 hover:bg-slate-700/80'
                }`}
            >
              {showDelhiNCR ? 'NCR Region On' : 'NCR Region Off'}
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-6 left-4 z-10 bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-4 shadow-2xl">
        <h4 className="text-white font-bold text-sm mb-3 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
          AQI Scale
        </h4>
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
                className="w-5 h-5 rounded-full shadow-lg"
                style={{
                  backgroundColor: item.color,
                  boxShadow: `0 0 10px ${item.color}60`
                }}
              />
              <span className="text-xs font-medium text-white min-w-[90px]">{item.label}</span>
              <span className="text-xs text-gray-400 ml-auto font-mono">{item.range}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Enhanced Stats Badge */}
      <div className="absolute top-4 right-4 z-10 bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-4 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              {dataReadings.length}
            </div>
            <div className="text-xs text-gray-400 font-medium">Stations</div>
          </div>
          <div className="w-px h-10 bg-gradient-to-b from-transparent via-slate-700/50 to-transparent"></div>
          <div className="text-center">
            <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-400">
              {Math.round(dataReadings.reduce((sum, r) => sum + r.aqi, 0) / dataReadings.length || 0)}
            </div>
            <div className="text-xs text-gray-400 font-medium">Avg AQI</div>
          </div>
        </div>
      </div>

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
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.95 }}
                animate={{
                  scale: isSelected ? 1.5 : 1,
                }}
                onHoverStart={() => setHoveredStation(reading)}
                onHoverEnd={() => setHoveredStation(null)}
              >
                {/* Outer Pulse Ring - Enhanced */}
                <div
                  className="absolute inset-0 rounded-full animate-ping"
                  style={{
                    backgroundColor: severity.color,
                    opacity: 0.6,
                    animationDuration: '2s',
                    width: '80px',
                    height: '80px',
                    left: '-10px',
                    top: '-10px'
                  }}
                />

                {/* Secondary Pulse - More Prominent */}
                <div
                  className="absolute inset-0 rounded-full animate-pulse"
                  style={{
                    backgroundColor: severity.color,
                    opacity: 0.3,
                    transform: 'scale(2)',
                    animationDuration: '3s'
                  }}
                />

                {/* Main Marker with Enhanced Gradient */}
                <div
                  className="relative w-16 h-16 rounded-full flex items-center justify-center shadow-2xl border-4 border-white/50 backdrop-blur-sm"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${severity.color}ff, ${severity.color}aa)`,
                    boxShadow: `0 0 50px ${severity.color}aa, 0 0 100px ${severity.color}60, 0 4px 20px rgba(0,0,0,0.5), inset 0 2px 10px rgba(255,255,255,0.4)`
                  }}
                >
                  <div className="text-white font-black text-lg drop-shadow-2xl">
                    {reading.aqi}
                  </div>

                  {/* Inner Glow */}
                  <div
                    className="absolute inset-2 rounded-full opacity-40"
                    style={{
                      background: `radial-gradient(circle, rgba(255,255,255,0.8), transparent 70%)`
                    }}
                  />
                </div>

                {/* Selection Ring with Enhanced Animation */}
                {isSelected && (
                  <>
                    <div
                      className="absolute inset-0 rounded-full border-4 animate-pulse"
                      style={{
                        borderColor: severity.color,
                        transform: 'scale(2)',
                        boxShadow: `0 0 30px ${severity.color}`,
                        animationDuration: '1s'
                      }}
                    />
                    <div
                      className="absolute inset-0 rounded-full border-2 animate-ping"
                      style={{
                        borderColor: severity.color,
                        transform: 'scale(2.3)',
                        animationDuration: '1.5s'
                      }}
                    />
                    {/* Rotating Ring */}
                    <div
                      className="absolute inset-0 rounded-full border-2 border-dashed animate-spin"
                      style={{
                        borderColor: `${severity.color}80`,
                        transform: 'scale(2.5)',
                        animationDuration: '4s'
                      }}
                    />
                  </>
                )}
              </motion.div>
            </Marker>
          );
        })}

        {/* Enhanced Hover Popup */}
        {hoveredStation && !selectedCenter && (
          <Popup
            longitude={hoveredStation.center.position.lng}
            latitude={hoveredStation.center.position.lat}
            anchor="top"
            closeButton={false}
            closeOnClick={false}
            className="pollution-popup"
          >
            <div className="bg-slate-900/98 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-4 min-w-[240px] shadow-2xl">
              <h4 className="font-bold text-white text-base mb-1 flex items-center gap-2">
                {hoveredStation.center.name}
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              </h4>
              <p className="text-xs text-gray-400 mb-3 font-medium">
                {hoveredStation.center.district}
              </p>

              <div className="flex items-center gap-2 mb-3">
                <Badge
                  className="text-sm font-bold px-3 py-1"
                  style={{
                    background: `linear-gradient(135deg, ${getPollutionSeverity(hoveredStation.aqi).color}20, ${getPollutionSeverity(hoveredStation.aqi).color}30)`,
                    color: getPollutionSeverity(hoveredStation.aqi).color,
                    borderColor: `${getPollutionSeverity(hoveredStation.aqi).color}60`,
                    borderWidth: '2px',
                    boxShadow: `0 0 15px ${getPollutionSeverity(hoveredStation.aqi).color}40`
                  }}
                >
                  AQI: {hoveredStation.aqi}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2 bg-slate-800/50 rounded-lg p-2">
                  <Wind className="w-4 h-4 text-cyan-400" />
                  <div>
                    <div className="text-gray-400 text-[10px]">Wind</div>
                    <div className="text-white font-semibold">{hoveredStation.windSpeed.toFixed(1)} m/s</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-slate-800/50 rounded-lg p-2">
                  <Thermometer className="w-4 h-4 text-red-400" />
                  <div>
                    <div className="text-gray-400 text-[10px]">Temp</div>
                    <div className="text-white font-semibold">{hoveredStation.temperature.toFixed(1)}°C</div>
                  </div>
                </div>
              </div>
            </div>
          </Popup>
        )}
      </Map>

      {/* Loading Overlay */}
      {
        dataReadings.length === 0 && (
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-white font-medium">Loading pollution data...</p>
            </div>
          </div>
        )
      }
    </div >
  );
}
