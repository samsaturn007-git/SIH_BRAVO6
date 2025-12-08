import { motion, AnimatePresence } from 'framer-motion';
import { DataCenterReading, getPollutionSeverity } from '@/services/cpcbPollution';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  X,
  Activity,
  Wind,
  Thermometer,
  Droplets,
  Navigation,
  Info,
  Download,
  BarChart3
} from 'lucide-react';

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

export function DetailedStationModal({ station, onClose }: DetailedStationModalProps) {
  if (!station) return null;

  const severity = getPollutionSeverity(station.aqi);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-slate-900 border-2 border-slate-700 rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto custom-scrollbar shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur-md border-b border-slate-700 p-8">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h2 className="text-4xl font-black text-white mb-3">{station.center.name}</h2>
                <p className="text-gray-300 text-xl">{station.center.location}, {station.center.district}</p>
              </div>
              <Button
                variant="ghost"
                size="lg"
                onClick={onClose}
                className="text-gray-400 hover:text-white hover:bg-slate-800 rounded-xl p-3"
              >
                <X className="w-7 h-7" />
              </Button>
            </div>
          </div>

          {/* Modal Content */}
          <div className="p-8 space-y-8">
            {/* AQI Overview */}
            <Card className="p-8 bg-gradient-to-br from-slate-800/60 to-slate-700/30 border-slate-600">
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", duration: 0.8 }}
                  className="text-9xl font-black mb-6"
                  style={{
                    color: severity.color,
                    textShadow: `0 0 50px ${severity.color}80`
                  }}
                >
                  {station.aqi}
                </motion.div>
                <div className="text-4xl font-bold mb-4" style={{ color: severity.color }}>
                  {severity.level}
                </div>
                <p className="text-gray-300 text-xl max-w-2xl mx-auto leading-relaxed">
                  {severity.description}
                </p>
              </div>
            </Card>

            {/* Comprehensive Pollutant Data */}
            <div>
              <h3 className="text-3xl font-black text-white mb-6 flex items-center gap-3">
                <Activity className="w-8 h-8 text-blue-400" />
                Detailed Pollutant Analysis
              </h3>
              <div className="grid grid-cols-3 gap-5">
                {POLLUTANTS.map((pollutant, idx) => (
                  <motion.div
                    key={pollutant.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Card className="p-6 bg-slate-800/40 border-slate-700 hover:border-slate-600 transition-all duration-300">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-2xl font-bold" style={{ color: pollutant.color }}>
                          {pollutant.name}
                        </h4>
                        <Badge
                          className="text-sm font-semibold"
                          style={{
                            backgroundColor: `${pollutant.color}20`,
                            color: pollutant.color,
                            borderColor: `${pollutant.color}40`,
                            border: '1px solid'
                          }}
                        >
                          {pollutant.unit}
                        </Badge>
                      </div>
                      <div className="text-6xl font-black mb-4" style={{ color: pollutant.color }}>
                        {station.pollutants[pollutant.id as keyof typeof station.pollutants].toFixed(1)}
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-4 mb-3">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${Math.min((station.pollutants[pollutant.id as keyof typeof station.pollutants] / pollutant.max) * 100, 100)}%`
                          }}
                          transition={{ duration: 1, delay: idx * 0.1 }}
                          className="h-4 rounded-full"
                          style={{ backgroundColor: pollutant.color }}
                        />
                      </div>
                      <div className="flex justify-between text-sm text-gray-400">
                        <span>0</span>
                        <span className="font-semibold">
                          {Math.round((station.pollutants[pollutant.id as keyof typeof station.pollutants] / pollutant.max) * 100)}%
                        </span>
                        <span>{pollutant.max} {pollutant.unit}</span>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Environmental Conditions */}
            <div>
              <h3 className="text-3xl font-black text-white mb-6 flex items-center gap-3">
                <Wind className="w-8 h-8 text-cyan-400" />
                Environmental Conditions
              </h3>
              <div className="grid grid-cols-4 gap-5">
                {[
                  {
                    icon: Thermometer,
                    label: 'Temperature',
                    value: `${station.temperature.toFixed(1)}°C`,
                    color: 'text-red-400',
                    bgColor: 'bg-red-500/10',
                    borderColor: 'border-red-500/30'
                  },
                  {
                    icon: Droplets,
                    label: 'Humidity',
                    value: `${station.humidity.toFixed(0)}%`,
                    color: 'text-blue-400',
                    bgColor: 'bg-blue-500/10',
                    borderColor: 'border-blue-500/30'
                  },
                  {
                    icon: Wind,
                    label: 'Wind Speed',
                    value: `${station.windSpeed.toFixed(1)} m/s`,
                    color: 'text-cyan-400',
                    bgColor: 'bg-cyan-500/10',
                    borderColor: 'border-cyan-500/30'
                  },
                  {
                    icon: Navigation,
                    label: 'Wind Direction',
                    value: `${Math.round(station.windDirection)}°`,
                    color: 'text-purple-400',
                    bgColor: 'bg-purple-500/10',
                    borderColor: 'border-purple-500/30'
                  }
                ].map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Card className={`p-6 ${item.bgColor} border ${item.borderColor}`}>
                      <div className="flex flex-col items-center text-center">
                        <item.icon className={`w-14 h-14 ${item.color} mb-4`} />
                        <p className="text-base text-gray-300 mb-3 font-medium">{item.label}</p>
                        <p className={`text-4xl font-black ${item.color}`}>{item.value}</p>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Station Information */}
            <div>
              <h3 className="text-3xl font-black text-white mb-6 flex items-center gap-3">
                <Info className="w-8 h-8 text-yellow-400" />
                Station Information
              </h3>
              <Card className="p-6 bg-slate-800/40 border-slate-700">
                <div className="grid grid-cols-2 gap-6">
                  {[
                    { label: 'Station Code', value: station.center.stationCode },
                    { label: 'Type', value: station.center.type, capitalize: true },
                    { label: 'Status', value: station.center.status, capitalize: true },
                    { label: 'Coverage Radius', value: `${(station.center.coverageRadius / 1000).toFixed(1)} km` },
                    { label: 'District', value: station.center.district },
                    { label: 'Last Updated', value: new Date(station.timestamp).toLocaleString() }
                  ].map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-5 rounded-xl bg-slate-900/50 border border-slate-700/50"
                    >
                      <p className="text-sm text-gray-400 mb-2 font-medium">{item.label}</p>
                      <p className={`text-2xl font-bold text-white ${item.capitalize ? 'capitalize' : ''}`}>
                        {item.value}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-5">
              <Button className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-5 rounded-xl text-lg shadow-lg shadow-blue-500/30 transition-all duration-300">
                <Download className="w-6 h-6 mr-2" />
                Download Detailed Report
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-bold py-5 rounded-xl text-lg shadow-lg shadow-purple-500/30 transition-all duration-300">
                <BarChart3 className="w-6 h-6 mr-2" />
                View Historical Trends
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
