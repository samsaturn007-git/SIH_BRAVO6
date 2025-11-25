import React from 'react';
import { X, Activity, Thermometer, Droplets, Wind, Volume2, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface SensorReading {
  temperature?: number;
  humidity?: number;
  aqi?: number;
  noise?: number;
  timestamp: Date;
}

interface SensorLocation {
  id: string;
  name: string;
  position: [number, number, number];
  type: 'air_quality' | 'temperature' | 'humidity' | 'noise' | 'multi_sensor';
  status: 'active' | 'inactive' | 'error';
}

interface SensorData extends SensorLocation {
  readings?: SensorReading;
}

interface SensorDetailModalProps {
  sensor: SensorData | null;
  onClose: () => void;
}

export const SensorDetailModal: React.FC<SensorDetailModalProps> = ({ sensor, onClose }) => {
  if (!sensor) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'inactive': return 'bg-gray-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusTextColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-400';
      case 'inactive': return 'text-gray-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getSensorTypeIcon = (type: string) => {
    switch (type) {
      case 'temperature': return <Thermometer className="w-5 h-5" />;
      case 'humidity': return <Droplets className="w-5 h-5" />;
      case 'air_quality': return <Wind className="w-5 h-5" />;
      case 'noise': return <Volume2 className="w-5 h-5" />;
      case 'multi_sensor': return <Activity className="w-5 h-5" />;
      default: return <Activity className="w-5 h-5" />;
    }
  };

  const getAQILevel = (aqi: number | undefined) => {
    if (!aqi) return { level: 'Unknown', color: 'text-gray-400', bg: 'bg-gray-500/20' };
    if (aqi <= 50) return { level: 'Good', color: 'text-green-400', bg: 'bg-green-500/20' };
    if (aqi <= 100) return { level: 'Moderate', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
    if (aqi <= 150) return { level: 'Unhealthy for Sensitive', color: 'text-orange-400', bg: 'bg-orange-500/20' };
    if (aqi <= 200) return { level: 'Unhealthy', color: 'text-red-400', bg: 'bg-red-500/20' };
    if (aqi <= 300) return { level: 'Very Unhealthy', color: 'text-purple-400', bg: 'bg-purple-500/20' };
    return { level: 'Hazardous', color: 'text-red-600', bg: 'bg-red-600/20' };
  };

  const getTemperatureStatus = (temp: number | undefined) => {
    if (!temp) return { status: 'Unknown', icon: <Minus className="w-4 h-4" /> };
    if (temp < 18) return { status: 'Cold', icon: <TrendingDown className="w-4 h-4 text-blue-400" /> };
    if (temp <= 28) return { status: 'Comfortable', icon: <Minus className="w-4 h-4 text-green-400" /> };
    return { status: 'Hot', icon: <TrendingUp className="w-4 h-4 text-red-400" /> };
  };

  const getHumidityStatus = (humidity: number | undefined) => {
    if (!humidity) return { status: 'Unknown', icon: <Minus className="w-4 h-4" /> };
    if (humidity < 30) return { status: 'Dry', icon: <TrendingDown className="w-4 h-4 text-orange-400" /> };
    if (humidity <= 60) return { status: 'Comfortable', icon: <Minus className="w-4 h-4 text-green-400" /> };
    return { status: 'Humid', icon: <TrendingUp className="w-4 h-4 text-blue-400" /> };
  };

  const getNoiseLevel = (noise: number | undefined) => {
    if (!noise) return { level: 'Unknown', color: 'text-gray-400' };
    if (noise < 50) return { level: 'Quiet', color: 'text-green-400' };
    if (noise <= 70) return { level: 'Moderate', color: 'text-yellow-400' };
    return { level: 'Loud', color: 'text-red-400' };
  };

  const formatTimestamp = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  };

  const formatPosition = (position: [number, number, number]) => {
    return `X: ${position[0].toFixed(1)}, Y: ${position[1].toFixed(1)}, Z: ${position[2].toFixed(1)}`;
  };

  const aqiInfo = getAQILevel(sensor.readings?.aqi);
  const tempStatus = getTemperatureStatus(sensor.readings?.temperature);
  const humidityStatus = getHumidityStatus(sensor.readings?.humidity);
  const noiseInfo = getNoiseLevel(sensor.readings?.noise);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <Card 
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-2 border-blue-500/30 shadow-2xl shadow-blue-500/20 animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-t-lg">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20`}>
                {getSensorTypeIcon(sensor.type)}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">
                  {sensor.name}
                </h2>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    {sensor.type.replace('_', ' ').toUpperCase()}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${getStatusColor(sensor.status)} animate-pulse`}></div>
                    <span className={`text-sm font-medium ${getStatusTextColor(sensor.status)}`}>
                      {sensor.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Location & Timestamp */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-gray-800/50 border-gray-700 p-4">
              <h3 className="text-sm font-medium text-gray-400 mb-2">3D Position</h3>
              <p className="text-white font-mono text-sm">{formatPosition(sensor.position)}</p>
            </Card>
            <Card className="bg-gray-800/50 border-gray-700 p-4">
              <h3 className="text-sm font-medium text-gray-400 mb-2">Last Updated</h3>
              <p className="text-white font-mono text-sm">
                {sensor.readings?.timestamp ? formatTimestamp(sensor.readings.timestamp) : 'No data'}
              </p>
            </Card>
          </div>

          {/* Sensor Readings */}
          {sensor.readings ? (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-400" />
                Real-time Readings
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Temperature */}
                {sensor.readings.temperature !== undefined && (
                  <Card className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-500/30 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Thermometer className="w-5 h-5 text-orange-400" />
                        <span className="text-sm font-medium text-gray-300">Temperature</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {tempStatus.icon}
                        <span className="text-xs text-gray-400">{tempStatus.status}</span>
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-white">
                        {sensor.readings.temperature.toFixed(1)}
                      </span>
                      <span className="text-xl text-gray-400">°C</span>
                    </div>
                    <div className="mt-3 h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 via-green-500 to-red-500"
                        style={{ width: `${Math.min((sensor.readings.temperature / 50) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </Card>
                )}

                {/* Humidity */}
                {sensor.readings.humidity !== undefined && (
                  <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/30 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Droplets className="w-5 h-5 text-blue-400" />
                        <span className="text-sm font-medium text-gray-300">Humidity</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {humidityStatus.icon}
                        <span className="text-xs text-gray-400">{humidityStatus.status}</span>
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-white">
                        {sensor.readings.humidity.toFixed(1)}
                      </span>
                      <span className="text-xl text-gray-400">%</span>
                    </div>
                    <div className="mt-3 h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                        style={{ width: `${Math.min(sensor.readings.humidity, 100)}%` }}
                      ></div>
                    </div>
                  </Card>
                )}

                {/* AQI */}
                {sensor.readings.aqi !== undefined && (
                  <Card className={`bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30 p-4`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Wind className="w-5 h-5 text-green-400" />
                        <span className="text-sm font-medium text-gray-300">Air Quality Index</span>
                      </div>
                      <Badge className={`${aqiInfo.bg} ${aqiInfo.color} border-0`}>
                        {aqiInfo.level}
                      </Badge>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-white">
                        {sensor.readings.aqi.toFixed(0)}
                      </span>
                      <span className="text-xl text-gray-400">AQI</span>
                    </div>
                    <div className="mt-3 h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${
                          sensor.readings.aqi <= 50 ? 'bg-green-500' :
                          sensor.readings.aqi <= 100 ? 'bg-yellow-500' :
                          sensor.readings.aqi <= 150 ? 'bg-orange-500' :
                          sensor.readings.aqi <= 200 ? 'bg-red-500' :
                          'bg-purple-500'
                        }`}
                        style={{ width: `${Math.min((sensor.readings.aqi / 300) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </Card>
                )}

                {/* Noise Level */}
                {sensor.readings.noise !== undefined && (
                  <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Volume2 className="w-5 h-5 text-purple-400" />
                        <span className="text-sm font-medium text-gray-300">Noise Level</span>
                      </div>
                      <Badge className={`bg-purple-500/20 ${noiseInfo.color} border-0`}>
                        {noiseInfo.level}
                      </Badge>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-white">
                        {sensor.readings.noise.toFixed(1)}
                      </span>
                      <span className="text-xl text-gray-400">dB</span>
                    </div>
                    <div className="mt-3 h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${
                          sensor.readings.noise < 50 ? 'bg-green-500' :
                          sensor.readings.noise <= 70 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${Math.min((sensor.readings.noise / 100) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          ) : (
            <Card className="bg-gray-800/50 border-gray-700 p-8 text-center">
              <Activity className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No sensor readings available</p>
            </Card>
          )}

          {/* Additional Info */}
          <Card className="bg-gradient-to-br from-blue-500/5 to-purple-500/5 border-blue-500/20 p-4">
            <h3 className="text-sm font-semibold text-white mb-3">Sensor Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Sensor ID:</span>
                <span className="text-white font-mono">{sensor.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Type:</span>
                <span className="text-white">{sensor.type.replace('_', ' ').toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Status:</span>
                <span className={`font-medium ${getStatusTextColor(sensor.status)}`}>
                  {sensor.status.toUpperCase()}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-800/50 border-t border-gray-700 rounded-b-lg">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>Real-time environmental monitoring</span>
            <span>Updates every 30 seconds</span>
          </div>
        </div>
      </Card>
    </div>
  );
};
