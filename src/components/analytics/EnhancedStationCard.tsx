import { motion } from 'framer-motion';
import { DataCenterReading, getPollutionSeverity } from '@/services/cpcbPollution';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, TrendingUp, TrendingDown, Minus, Wind, MapPin } from 'lucide-react';
import { SparklineChart } from '@/components/visualizations/SparklineChart';
import { useTheme } from '@/contexts/ThemeContext';

interface EnhancedStationCardProps {
  reading: DataCenterReading;
  isSelected: boolean;
  onClick: () => void;
  historicalData?: number[];
}

export function EnhancedStationCard({
  reading,
  isSelected,
  onClick,
  historicalData = []
}: EnhancedStationCardProps) {
  const { isDarkMode } = useTheme();
  const severity = getPollutionSeverity(reading.aqi);

  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -6 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="cursor-pointer"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        className={`relative overflow-hidden transition-all duration-300 ${
          isSelected
            ? 'border-2 shadow-2xl'
            : 'border shadow-lg hover:shadow-2xl'
        }`}
        style={{
          borderColor: isSelected ? severity.color : isDarkMode ? 'rgba(148, 163, 184, 0.2)' : 'rgba(203, 213, 225, 0.4)',
          backgroundColor: isDarkMode ? 'rgba(15, 23, 42, 0.6)' : 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(12px)',
          boxShadow: isSelected
            ? `0 0 30px ${severity.color}40, 0 10px 40px ${isDarkMode ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.1)'}`
            : isDarkMode ? '0 4px 20px rgba(0, 0, 0, 0.3)' : '0 4px 20px rgba(0, 0, 0, 0.1)'
        }}
      >
        {}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            background: `linear-gradient(135deg, ${severity.color}00, ${severity.color}80)`
          }}
        />

        {}
        {isSelected && (
          <div
            className="absolute inset-0 rounded-lg animate-pulse"
            style={{
              background: `linear-gradient(90deg, ${severity.color}00, ${severity.color}40, ${severity.color}00)`,
              backgroundSize: '200% 100%',
              animation: 'shimmer 3s infinite'
            }}
          />
        )}

        <div className="relative p-6">
          {}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-5 h-5 text-blue-400" />
                <h3 className={`font-bold text-base leading-tight ${
                  isDarkMode ? 'text-white' : 'text-slate-900'
                }`}>
                  {reading.center.name}
                </h3>
              </div>
              <p className={`text-sm ml-7 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {reading.center.district}
              </p>
            </div>

            <Badge
              className="text-sm font-semibold flex items-center gap-1.5 shadow-lg px-3 py-1.5"
              style={{
                backgroundColor: `${severity.color}20`,
                color: severity.color,
                borderColor: `${severity.color}40`,
                border: '1px solid'
              }}
            >
              {reading.center.status === 'active' ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <XCircle className="w-4 h-4" />
              )}
              {reading.center.status}
            </Badge>
          </div>

          {}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-baseline gap-3">
              <div
                className="text-5xl font-black tracking-tight"
                style={{
                  color: severity.color,
                  textShadow: `0 0 25px ${severity.color}80`
                }}
              >
                {reading.aqi}
              </div>
              <div>
                <div className={`text-sm font-semibold ${
                  isDarkMode ? 'text-gray-400' : 'text-gray-600'
                }`}>AQI</div>
                <div
                  className="text-sm font-bold"
                  style={{ color: severity.color }}
                >
                  {severity.level}
                </div>
              </div>
            </div>

            {}
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-full"
              style={{
                backgroundColor: reading.trend === 'improving'
                  ? 'rgba(34, 197, 94, 0.15)'
                  : reading.trend === 'worsening'
                  ? 'rgba(239, 68, 68, 0.15)'
                  : 'rgba(59, 130, 246, 0.15)'
              }}
            >
              {reading.trend === 'improving' ? (
                <>
                  <TrendingDown className="w-4 h-4 text-green-400" />
                  <span className="text-sm font-semibold text-green-400">Better</span>
                </>
              ) : reading.trend === 'worsening' ? (
                <>
                  <TrendingUp className="w-4 h-4 text-red-400" />
                  <span className="text-sm font-semibold text-red-400">Worse</span>
                </>
              ) : (
                <>
                  <Minus className="w-4 h-4 text-blue-400" />
                  <span className="text-sm font-semibold text-blue-400">Stable</span>
                </>
              )}
            </div>
          </div>

          {}
          {historicalData.length > 0 && (
            <div className="mb-4 p-3 rounded-lg bg-slate-900/50 border border-slate-700/30">
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm font-semibold ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>24h Trend</span>
                <span className={`text-sm font-mono ${
                  isDarkMode ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  {historicalData[0]} → {historicalData[historicalData.length - 1]}
                </span>
              </div>
              <SparklineChart
                data={historicalData}
                color={severity.color}
                width={260}
                height={40}
                showDots={false}
              />
            </div>
          )}

          {}
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: 'PM2.5', value: reading.pollutants.pm25, color: '#FF6B6B', unit: 'μg/m³' },
              { label: 'PM10', value: reading.pollutants.pm10, color: '#FFA500', unit: 'μg/m³' },
              { label: 'NO₂', value: reading.pollutants.no2, color: '#4ECDC4', unit: 'ppb' }
            ].map((pollutant, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg backdrop-blur-sm border"
                style={{
                  backgroundColor: `${pollutant.color}10`,
                  borderColor: `${pollutant.color}30`
                }}
              >
                <div className={`text-sm font-semibold mb-1 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>{pollutant.label}</div>
                <div
                  className="text-xl font-bold mb-0.5"
                  style={{ color: pollutant.color }}
                >
                  {pollutant.value.toFixed(0)}
                </div>
                <div className={`text-xs ${
                  isDarkMode ? 'text-gray-400' : 'text-gray-600'
                }`}>{pollutant.unit}</div>
              </div>
            ))}
          </div>

          {}
          <div className="flex items-center justify-between text-sm pt-3 border-t border-slate-700/30">
            <div className={`flex items-center gap-2 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              <Wind className="w-4 h-4 text-cyan-400" />
              <span className="font-medium">{reading.windSpeed.toFixed(1)} m/s</span>
            </div>
            <div className={`font-medium ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {reading.temperature.toFixed(0)}°C • {reading.humidity.toFixed(0)}%
            </div>
            <div className={`font-mono text-sm ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              {new Date(reading.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>
          </div>
        </div>

        {}
        <div
          className="h-1"
          style={{
            background: `linear-gradient(90deg, transparent, ${severity.color}, transparent)`
          }}
        />
      </Card>
    </motion.div>
  );
}

<style>
{`
  @keyframes shimmer {
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }
`}
</style>
