import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Radio,
  TrendingUp,
  TrendingDown,
  Minus,
  Wind,
  Thermometer,
  Droplets,
  Activity,
  Search,
  Filter,
  Download,
  Clock,
  Layers,
  Navigation,
  CheckCircle,
  XCircle,
  X
} from 'lucide-react';
import { CPCB_DATA_CENTERS } from '@/data/cpcbDataCenters';
import {
  fetchAllDataCenters,
  fetchHistoricalData,
  getPollutionSeverity,
  DataCenterReading,
  HistoricalData
} from '@/services/cpcbPollution';
import { DelhiNCRPollutionMap } from '@/components/analytics/DelhiNCRPollutionMap';

// Pollutant options
const POLLUTANTS = [
  { id: 'pm25', name: 'PM2.5', unit: 'μg/m³', color: '#FF6B6B' },
  { id: 'pm10', name: 'PM10', unit: 'μg/m³', color: '#FFA500' },
  { id: 'no2', name: 'NO₂', unit: 'ppb', color: '#4ECDC4' },
  { id: 'so2', name: 'SO₂', unit: 'ppb', color: '#FFE66D' },
  { id: 'o3', name: 'O₃', unit: 'ppb', color: '#A8E6CF' },
  { id: 'co', name: 'CO', unit: 'ppm', color: '#95E1D3' }
];

const TIME_RANGES = [
  { id: 'live', name: 'Live', hours: 0 },
  { id: '1h', name: '1 Hour', hours: 1 },
  { id: '6h', name: '6 Hours', hours: 6 },
  { id: '24h', name: '24 Hours', hours: 24 }
];

export function SourceIdentificationPage() {
  const [dataReadings, setDataReadings] = useState<DataCenterReading[]>([]);
  const [selectedCenter, setSelectedCenter] = useState<DataCenterReading | null>(null);
  const [historicalData, setHistoricalData] = useState<HistoricalData[]>([]);
  const [selectedPollutant, setSelectedPollutant] = useState('pm25');
  const [selectedTimeRange, setSelectedTimeRange] = useState('live');
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showBufferRings, setShowBufferRings] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Fetch data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const readings = await fetchAllDataCenters();
        setDataReadings(readings);
      } catch (error) {
        console.error('Failed to fetch CPCB data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
    const interval = setInterval(loadData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Load historical data
  useEffect(() => {
    if (selectedCenter && selectedTimeRange !== 'live') {
      const range = TIME_RANGES.find(r => r.id === selectedTimeRange);
      if (range) {
        fetchHistoricalData(selectedCenter.center.id, range.hours).then(setHistoricalData);
      }
    }
  }, [selectedCenter, selectedTimeRange]);

  const filteredReadings = dataReadings.filter(r =>
    r.center.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.center.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.center.district.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Delhi-NCR Pollution Source Identification
            </h1>
            <p className="text-gray-400">
              Real-time air quality monitoring across {CPCB_DATA_CENTERS.length} data centers
            </p>
          </div>
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30 px-4 py-2">
            <Radio className="w-4 h-4 mr-2 animate-pulse" />
            Live Data
          </Badge>
        </div>
      </div>

      {/* Interactive Map */}
      <div className="mb-6">
        <DelhiNCRPollutionMap
          dataReadings={dataReadings}
          selectedCenter={selectedCenter}
          onCenterSelect={setSelectedCenter}
          selectedPollutant={selectedPollutant}
          showHeatmap={showHeatmap}
          showBufferRings={showBufferRings}
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar - Controls */}
        <div className="lg:col-span-1 space-y-4">
          {/* Search */}
          <Card className="p-4 bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search stations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </Card>

          {/* Pollutant Selector */}
          <Card className="p-4 bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Select Pollutant
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {POLLUTANTS.map(pollutant => (
                <button
                  key={pollutant.id}
                  onClick={() => setSelectedPollutant(pollutant.id)}
                  className={`p-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    selectedPollutant === pollutant.id
                      ? 'bg-blue-500 text-white shadow-lg'
                      : 'bg-slate-900/50 text-gray-400 hover:bg-slate-700/50'
                  }`}
                >
                  {pollutant.name}
                </button>
              ))}
            </div>
          </Card>

          {/* Time Range */}
          <Card className="p-4 bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Time Range
            </h3>
            <div className="space-y-2">
              {TIME_RANGES.map(range => (
                <button
                  key={range.id}
                  onClick={() => setSelectedTimeRange(range.id)}
                  className={`w-full p-2 rounded-lg text-sm font-medium transition-all duration-200 text-left ${
                    selectedTimeRange === range.id
                      ? 'bg-blue-500 text-white shadow-lg'
                      : 'bg-slate-900/50 text-gray-400 hover:bg-slate-700/50'
                  }`}
                >
                  {range.name}
                </button>
              ))}
            </div>
          </Card>

          {/* Layer Controls */}
          <Card className="p-4 bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              Map Layers
            </h3>
            <div className="space-y-2">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm text-gray-300">Heatmap</span>
                <input
                  type="checkbox"
                  checked={showHeatmap}
                  onChange={(e) => setShowHeatmap(e.target.checked)}
                  className="w-4 h-4 text-blue-500 rounded focus:ring-blue-500"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm text-gray-300">Coverage Rings</span>
                <input
                  type="checkbox"
                  checked={showBufferRings}
                  onChange={(e) => setShowBufferRings(e.target.checked)}
                  className="w-4 h-4 text-blue-500 rounded focus:ring-blue-500"
                />
              </label>
            </div>
          </Card>

          {/* Stats */}
          <Card className="p-4 bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
            <h3 className="text-sm font-semibold text-white mb-3">Statistics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Total Stations:</span>
                <span className="text-white font-semibold">{CPCB_DATA_CENTERS.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Active:</span>
                <span className="text-green-400 font-semibold">
                  {dataReadings.filter(r => r.center.status === 'active').length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Avg AQI:</span>
                <span className="text-white font-semibold">
                  {Math.round(dataReadings.reduce((sum, r) => sum + r.aqi, 0) / dataReadings.length || 0)}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Center - Station List/Map Placeholder */}
        <div className="lg:col-span-2">
          <Card className="p-6 bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
            <h2 className="text-xl font-bold text-white mb-4">CPCB Data Centers</h2>
            
            {isLoading ? (
              <div className="flex items-center justify-center h-96">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-white">Loading CPCB data...</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[700px] overflow-y-auto pr-2">
                {filteredReadings.map(reading => {
                  const severity = getPollutionSeverity(reading.aqi);
                  return (
                    <motion.div
                      key={reading.center.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedCenter(reading)}
                      className="cursor-pointer"
                    >
                      <Card className={`p-4 bg-slate-900/50 border transition-all duration-200 ${
                        selectedCenter?.center.id === reading.center.id
                          ? 'border-blue-500 shadow-lg shadow-blue-500/20'
                          : 'border-slate-700/50 hover:border-slate-600'
                      }`}>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold text-white text-sm mb-1">
                              {reading.center.name}
                            </h3>
                            <p className="text-xs text-gray-400">
                              {reading.center.district}
                            </p>
                          </div>
                          <Badge
                            className="text-xs"
                            style={{
                              backgroundColor: `${severity.color}20`,
                              color: severity.color,
                              borderColor: `${severity.color}40`
                            }}
                          >
                            {reading.center.status === 'active' ? (
                              <CheckCircle className="w-3 h-3 mr-1" />
                            ) : (
                              <XCircle className="w-3 h-3 mr-1" />
                            )}
                            {reading.center.status}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div>
                            <div
                              className="text-2xl font-bold"
                              style={{ color: severity.color }}
                            >
                              {reading.aqi}
                            </div>
                            <div className="text-xs text-gray-400">AQI</div>
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-xs">
                            <div>
                              <div className="text-gray-400">PM2.5</div>
                              <div className="font-semibold text-white">
                                {reading.pollutants.pm25.toFixed(0)}
                              </div>
                            </div>
                            <div>
                              <div className="text-gray-400">PM10</div>
                              <div className="font-semibold text-white">
                                {reading.pollutants.pm10.toFixed(0)}
                              </div>
                            </div>
                            <div>
                              <div className="text-gray-400">NO₂</div>
                              <div className="font-semibold text-white">
                                {reading.pollutants.no2.toFixed(0)}
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Legend */}
            <div className="mt-6 pt-4 border-t border-slate-700/50">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="text-sm font-semibold text-white">AQI Scale:</span>
                {[
                  { range: '0-50', color: '#00E400', label: 'Good' },
                  { range: '51-100', color: '#FFFF00', label: 'Moderate' },
                  { range: '101-150', color: '#FF7E00', label: 'Unhealthy' },
                  { range: '151-200', color: '#FF0000', label: 'Very Unhealthy' },
                  { range: '200+', color: '#8F3F97', label: 'Hazardous' }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs text-gray-400">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Right Sidebar - Detail Panel */}
        <div className="lg:col-span-1">
          <AnimatePresence mode="wait">
            {selectedCenter ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm overflow-hidden">
                  {/* Header */}
                  <div className="p-4 border-b border-slate-700/50 flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white mb-1">
                        {selectedCenter.center.name}
                      </h3>
                      <p className="text-sm text-gray-400">
                        {selectedCenter.center.location}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className="text-xs" variant="outline">
                          {selectedCenter.center.district}
                        </Badge>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedCenter(null)}
                      className="p-1 hover:bg-slate-700/50 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-400" />
                    </button>
                  </div>

                  {/* AQI Display */}
                  <div className="p-6 border-b border-slate-700/50">
                    <div className="text-center">
                      <div
                        className="text-6xl font-bold mb-2"
                        style={{ color: getPollutionSeverity(selectedCenter.aqi).color }}
                      >
                        {selectedCenter.aqi}
                      </div>
                      <div
                        className="text-xl font-semibold mb-1"
                        style={{ color: getPollutionSeverity(selectedCenter.aqi).color }}
                      >
                        {getPollutionSeverity(selectedCenter.aqi).level}
                      </div>
                      <p className="text-xs text-gray-400">
                        {getPollutionSeverity(selectedCenter.aqi).description}
                      </p>

                      {/* Trend Indicator */}
                      <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/50">
                        {selectedCenter.trend === 'improving' ? (
                          <>
                            <TrendingDown className="w-4 h-4 text-green-400" />
                            <span className="text-sm text-green-400">Improving</span>
                          </>
                        ) : selectedCenter.trend === 'worsening' ? (
                          <>
                            <TrendingUp className="w-4 h-4 text-red-400" />
                            <span className="text-sm text-red-400">Worsening</span>
                          </>
                        ) : (
                          <>
                            <Minus className="w-4 h-4 text-blue-400" />
                            <span className="text-sm text-blue-400">Stable</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Pollutants */}
                  <div className="p-4 border-b border-slate-700/50">
                    <h4 className="text-sm font-semibold text-white mb-3">Pollutant Levels</h4>
                    <div className="space-y-3">
                      {POLLUTANTS.map(pollutant => {
                        const value = selectedCenter.pollutants[pollutant.id as keyof typeof selectedCenter.pollutants];
                        return (
                          <div key={pollutant.id} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-300">{pollutant.name}</span>
                              <span className="font-semibold" style={{ color: pollutant.color }}>
                                {value.toFixed(1)} {pollutant.unit}
                              </span>
                            </div>
                            <div className="h-2 bg-slate-900/50 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${Math.min(100, (value / 200) * 100)}%`,
                                  backgroundColor: pollutant.color
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Environmental Data */}
                  <div className="p-4 border-b border-slate-700/50">
                    <h4 className="text-sm font-semibold text-white mb-3">Environmental Data</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-slate-900/50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Thermometer className="w-4 h-4 text-red-400" />
                          <span className="text-xs text-gray-400">Temperature</span>
                        </div>
                        <div className="text-lg font-bold text-white">
                          {selectedCenter.temperature.toFixed(1)}°C
                        </div>
                      </div>
                      <div className="p-3 bg-slate-900/50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Droplets className="w-4 h-4 text-blue-400" />
                          <span className="text-xs text-gray-400">Humidity</span>
                        </div>
                        <div className="text-lg font-bold text-white">
                          {selectedCenter.humidity.toFixed(0)}%
                        </div>
                      </div>
                      <div className="p-3 bg-slate-900/50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Wind className="w-4 h-4 text-cyan-400" />
                          <span className="text-xs text-gray-400">Wind Speed</span>
                        </div>
                        <div className="text-lg font-bold text-white">
                          {selectedCenter.windSpeed.toFixed(1)} m/s
                        </div>
                      </div>
                      <div className="p-3 bg-slate-900/50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Navigation className="w-4 h-4 text-purple-400" />
                          <span className="text-xs text-gray-400">Direction</span>
                        </div>
                        <div className="text-lg font-bold text-white">
                          {Math.round(selectedCenter.windDirection)}°
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Station Info */}
                  <div className="p-4">
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Station Code:</span>
                        <span className="text-white font-mono">{selectedCenter.center.stationCode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Type:</span>
                        <span className="text-white capitalize">{selectedCenter.center.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Coverage:</span>
                        <span className="text-white">{(selectedCenter.center.coverageRadius / 1000).toFixed(1)} km</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Last Updated:</span>
                        <span className="text-white">
                          {new Date(selectedCenter.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>

                    <button className="w-full mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                      <Download className="w-4 h-4" />
                      Download CSV
                    </button>
                  </div>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card className="p-8 bg-slate-800/50 border-slate-700/50 backdrop-blur-sm text-center">
                  <MapPin className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Select a Data Center
                  </h3>
                  <p className="text-sm text-gray-400">
                    Click on any station to view detailed pollution data and sensor information
                  </p>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
