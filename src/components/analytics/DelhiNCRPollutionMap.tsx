import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { MapPin, Maximize2, Minimize2, Layers as LayersIcon } from 'lucide-react';
import { DataCenterReading, getPollutionSeverity } from '@/services/cpcbPollution';

interface DelhiNCRPollutionMapProps {
  dataReadings: DataCenterReading[];
  selectedCenter: DataCenterReading | null;
  onCenterSelect: (center: DataCenterReading) => void;
  selectedPollutant: string;
  showHeatmap: boolean;
  showBufferRings: boolean;
}

export function DelhiNCRPollutionMap({
  dataReadings,
  selectedCenter,
  onCenterSelect,
  selectedPollutant,
  showHeatmap,
  showBufferRings
}: DelhiNCRPollutionMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.CircleMarker[]>([]);
  const buffersRef = useRef<L.Circle[]>([]);
  const heatLayerRef = useRef<L.LayerGroup | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Delhi-NCR center coordinates
    const delhiCenter: [number, number] = [28.6139, 77.2090];

    const map = L.map(mapRef.current, {
      center: delhiCenter,
      zoom: 10,
      zoomControl: false,
      attributionControl: false,
      preferCanvas: true
    });

    // Custom dark theme tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(map);

    // Add zoom control to top-right
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Add custom attribution
    L.control.attribution({
      position: 'bottomright',
      prefix: '<a href="https://leafletjs.com/">Leaflet</a>'
    }).addTo(map);

    // Initialize heat layer
    heatLayerRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update markers when data changes
  useEffect(() => {
    if (!mapInstanceRef.current || dataReadings.length === 0) return;

    const map = mapInstanceRef.current;

    // Clear existing markers and buffers
    markersRef.current.forEach(marker => marker.remove());
    buffersRef.current.forEach(buffer => buffer.remove());
    markersRef.current = [];
    buffersRef.current = [];

    // Add new markers
    dataReadings.forEach((reading, index) => {
      const { center, aqi } = reading;
      const severity = getPollutionSeverity(aqi);
      const isSelected = selectedCenter?.center.id === center.id;

      // Buffer rings
      if (showBufferRings) {
        const buffer = L.circle([center.position.lat, center.position.lng], {
          radius: center.coverageRadius,
          fillColor: severity.color,
          fillOpacity: 0.05,
          color: severity.color,
          weight: 1,
          opacity: 0.3,
          className: 'pulse-ring'
        }).addTo(map);

        buffersRef.current.push(buffer);

        buffer.on('click', () => {
          onCenterSelect(reading);
        });
      }

      // Main marker with pulse animation
      const marker = L.circleMarker([center.position.lat, center.position.lng], {
        radius: isSelected ? 14 : 10,
        fillColor: severity.color,
        color: '#fff',
        weight: isSelected ? 3 : 2,
        opacity: 1,
        fillOpacity: 0.9,
        className: isSelected ? 'marker-pulse selected' : 'marker-pulse'
      }).addTo(map);

      // Animated appearance delay
      setTimeout(() => {
        marker.setStyle({ fillOpacity: 0.9 });
      }, index * 50);

      // Popup content
      const popupContent = `
        <div class="pollution-popup">
          <div class="popup-header" style="border-color: ${severity.color}">
            <h3>${center.name}</h3>
            <span class="popup-district">${center.district}</span>
          </div>
          <div class="popup-body">
            <div class="aqi-display" style="color: ${severity.color}">
              <div class="aqi-value">${aqi}</div>
              <div class="aqi-label">AQI</div>
            </div>
            <div class="aqi-level" style="background-color: ${severity.color}20; color: ${severity.color}">
              ${severity.level}
            </div>
            <div class="pollutants-grid">
              <div class="pollutant-item">
                <span class="pollutant-label">PM2.5</span>
                <span class="pollutant-value">${reading.pollutants.pm25.toFixed(0)}</span>
              </div>
              <div class="pollutant-item">
                <span class="pollutant-label">PM10</span>
                <span class="pollutant-value">${reading.pollutants.pm10.toFixed(0)}</span>
              </div>
              <div class="pollutant-item">
                <span class="pollutant-label">NO₂</span>
                <span class="pollutant-value">${reading.pollutants.no2.toFixed(0)}</span>
              </div>
              <div class="pollutant-item">
                <span class="pollutant-label">SO₂</span>
                <span class="pollutant-value">${reading.pollutants.so2.toFixed(0)}</span>
              </div>
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent, {
        maxWidth: 300,
        className: 'custom-popup'
      });

      marker.on('click', () => {
        onCenterSelect(reading);
      });

      marker.on('mouseover', function(this: L.CircleMarker) {
        this.setStyle({
          radius: 12,
          weight: 3
        });
      });

      marker.on('mouseout', function(this: L.CircleMarker) {
        if (!isSelected) {
          this.setStyle({
            radius: 10,
            weight: 2
          });
        }
      });

      markersRef.current.push(marker);
    });

    // Fit bounds to show all markers
    if (dataReadings.length > 0) {
      const bounds = L.latLngBounds(
        dataReadings.map(r => [r.center.position.lat, r.center.position.lng])
      );
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [dataReadings, selectedCenter, showBufferRings, onCenterSelect]);

  // Update selected marker style
  useEffect(() => {
    if (!selectedCenter) return;

    markersRef.current.forEach((marker, index) => {
      const reading = dataReadings[index];
      const isSelected = selectedCenter?.center.id === reading?.center.id;
      
      marker.setStyle({
        radius: isSelected ? 14 : 10,
        weight: isSelected ? 3 : 2
      });

      if (isSelected) {
        marker.openPopup();
        mapInstanceRef.current?.panTo([
          reading.center.position.lat,
          reading.center.position.lng
        ]);
      }
    });
  }, [selectedCenter, dataReadings]);

  // Heatmap visualization
  useEffect(() => {
    if (!mapInstanceRef.current || !heatLayerRef.current) return;

    heatLayerRef.current.clearLayers();

    if (showHeatmap && dataReadings.length > 0) {
      dataReadings.forEach(reading => {
        const severity = getPollutionSeverity(reading.aqi);
        const gradient = L.circle(
          [reading.center.position.lat, reading.center.position.lng],
          {
            radius: reading.center.coverageRadius * 1.5,
            fillColor: severity.color,
            fillOpacity: 0.15,
            stroke: false,
            className: 'heatmap-layer'
          }
        );
        heatLayerRef.current?.addLayer(gradient);
      });
    }
  }, [showHeatmap, dataReadings]);

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 100);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={isFullscreen ? 'fixed inset-0 z-50 p-4' : 'relative'}
    >
      <Card className="overflow-hidden bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
        {/* Map Header */}
        <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="backdrop-blur-md bg-slate-900/80 rounded-lg px-4 py-3 border border-slate-700/50 pointer-events-auto"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Delhi-NCR Pollution Map</h3>
                <p className="text-xs text-gray-400">
                  {dataReadings.length} Active Monitoring Stations
                </p>
              </div>
            </div>
          </motion.div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30 backdrop-blur-md">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-2" />
              Live
            </Badge>
            <button
              onClick={toggleFullscreen}
              className="p-2 backdrop-blur-md bg-slate-900/80 hover:bg-slate-800 rounded-lg border border-slate-700/50 transition-all duration-200"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4 text-white" />
              ) : (
                <Maximize2 className="w-4 h-4 text-white" />
              )}
            </button>
          </div>
        </div>

        {/* Map Container */}
        <div
          ref={mapRef}
          className={`transition-all duration-300 ${
            isFullscreen ? 'h-screen' : 'h-[500px]'
          }`}
          style={{
            background: 'linear-gradient(to bottom, #0f172a, #1e293b)'
          }}
        />

        {/* Map Legend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="absolute bottom-4 left-4 backdrop-blur-md bg-slate-900/80 rounded-lg px-4 py-3 border border-slate-700/50 z-10"
        >
          <div className="flex items-center gap-2 mb-2">
            <LayersIcon className="w-4 h-4 text-gray-400" />
            <h4 className="text-xs font-semibold text-white">AQI Scale</h4>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {[
              { range: '0-50', color: '#00E400', label: 'Good' },
              { range: '51-100', color: '#FFFF00', label: 'Moderate' },
              { range: '101-150', color: '#FF7E00', label: 'Unhealthy' },
              { range: '151-200', color: '#FF0000', label: 'Very Unhealthy' },
              { range: '200+', color: '#8F3F97', label: 'Hazardous' }
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ 
                    backgroundColor: item.color,
                    boxShadow: `0 0 0 2px rgba(15, 23, 42, 0.8), 0 0 0 4px ${item.color}40`
                  }}
                />
                <span className="text-xs text-gray-300">{item.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Active Stations Counter */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="absolute bottom-4 right-4 backdrop-blur-md bg-slate-900/80 rounded-lg px-4 py-3 border border-slate-700/50 z-10"
        >
          <div className="text-center">
            <div className="text-2xl font-bold text-white">
              {dataReadings.filter(r => r.center.status === 'active').length}
            </div>
            <div className="text-xs text-gray-400">Active</div>
          </div>
        </motion.div>
      </Card>

      <style>{`
        .marker-pulse {
          animation: pulse-marker 2s infinite;
        }

        .marker-pulse.selected {
          animation: pulse-selected 1s infinite;
        }

        @keyframes pulse-marker {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.7;
          }
        }

        @keyframes pulse-selected {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.9;
          }
        }

        .pulse-ring {
          animation: pulse-ring 3s infinite;
        }

        @keyframes pulse-ring {
          0% {
            opacity: 0.3;
          }
          50% {
            opacity: 0.1;
          }
          100% {
            opacity: 0.3;
          }
        }

        .heatmap-layer {
          animation: heatmap-pulse 4s infinite;
        }

        @keyframes heatmap-pulse {
          0%, 100% {
            opacity: 0.15;
          }
          50% {
            opacity: 0.08;
          }
        }

        .custom-popup .leaflet-popup-content-wrapper {
          background: rgba(15, 23, 42, 0.95);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(71, 85, 105, 0.5);
          border-radius: 12px;
          padding: 0;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        }

        .custom-popup .leaflet-popup-tip {
          background: rgba(15, 23, 42, 0.95);
          border: 1px solid rgba(71, 85, 105, 0.5);
          border-right: none;
          border-top: none;
        }

        .pollution-popup {
          color: white;
        }

        .popup-header {
          padding: 16px;
          border-bottom: 2px solid;
          border-image: linear-gradient(90deg, transparent, currentColor, transparent) 1;
        }

        .popup-header h3 {
          font-size: 14px;
          font-weight: 700;
          margin: 0 0 4px 0;
        }

        .popup-district {
          font-size: 11px;
          color: #94a3b8;
        }

        .popup-body {
          padding: 16px;
        }

        .aqi-display {
          text-align: center;
          margin-bottom: 12px;
        }

        .aqi-value {
          font-size: 42px;
          font-weight: 800;
          line-height: 1;
        }

        .aqi-label {
          font-size: 11px;
          color: #94a3b8;
          margin-top: 4px;
        }

        .aqi-level {
          text-align: center;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 12px;
        }

        .pollutants-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .pollutant-item {
          background: rgba(51, 65, 85, 0.3);
          padding: 8px;
          border-radius: 6px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .pollutant-label {
          font-size: 10px;
          color: #94a3b8;
          margin-bottom: 2px;
        }

        .pollutant-value {
          font-size: 14px;
          font-weight: 700;
        }

        .leaflet-container {
          font-family: inherit;
        }
      `}</style>
    </motion.div>
  );
}
