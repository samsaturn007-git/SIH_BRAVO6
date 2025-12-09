import { useState, useEffect, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/contexts/ThemeContext';
import {
  MapPin,
  Radio,
  TrendingDown,
  Activity,
  Search,
  Download,
  Clock,
  X,
  Maximize2,
  BarChart3,
  AlertTriangle,
  Info,
  ScatterChart,
  Minimize2
} from 'lucide-react';
import { CPCB_DATA_CENTERS } from '@/data/cpcbDataCenters';
import {
  fetchAllDataCenters,
  fetchHistoricalData,
  getPollutionSeverity,
  DataCenterReading
} from '@/services/cpcbPollution';
import { ALL_APPORTIONMENTS } from '@/services/cpcbApportionment';
import { MapboxPollutionMap } from '@/components/analytics/MapboxPollutionMap';
import { EnhancedStationCard } from '@/components/analytics/EnhancedStationCard';
import { DetailedStationModal } from '@/components/analytics/DetailedStationModal';
import { AdvancedCorrelationCharts } from '@/components/analytics/AdvancedCorrelationCharts';
import { DetailedCorrelationPanel } from '@/components/analytics/DetailedCorrelationPanel';
import {
  ScatterChart as RechartsScatter,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ZAxis,
  BarChart,
  Bar,
  Cell
} from 'recharts';


const POLLUTANTS = [
  { id: 'pm25', name: 'PM2.5', unit: 'μg/m³', color: '#FF6B6B', max: 250 },
  { id: 'pm10', name: 'PM10', unit: 'μg/m³', color: '#FFA500', max: 350 },
  { id: 'no2', name: 'NO₂', unit: 'ppb', color: '#4ECDC4', max: 200 },
  { id: 'so2', name: 'SO₂', unit: 'ppb', color: '#FFE66D', max: 80 },
  { id: 'o3', name: 'O₃', unit: 'ppb', color: '#A8E6CF', max: 180 },
  { id: 'co', name: 'CO', unit: 'ppm', color: '#95E1D3', max: 10 }
];

const TIME_RANGES = [
  { id: 'live', name: 'Live', hours: 0 },
  { id: '1h', name: '1 Hour', hours: 1 },
  { id: '6h', name: '6 Hours', hours: 6 },
  { id: '24h', name: '24 Hours', hours: 24 }
];

export function SourceIdentificationPage() {
  const { isDarkMode } = useTheme();
  const [dataReadings, setDataReadings] = useState<DataCenterReading[]>([]);
  const [selectedCenter, setSelectedCenter] = useState<DataCenterReading | null>(null);
  const [selectedPollutant, setSelectedPollutant] = useState('pm25');
  const [selectedTimeRange, setSelectedTimeRange] = useState('live');
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showBufferRings, setShowBufferRings] = useState(true);
  const [showStationLabels, setShowStationLabels] = useState(false);
  const [showWindDirection, setShowWindDirection] = useState(false);
  const [showIndustrialZones, setShowIndustrialZones] = useState(false);
  const [showTrafficZones, setShowTrafficZones] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showCorrelations, setShowCorrelations] = useState(false);
  const [expandedChart, setExpandedChart] = useState<string | null>(null);
  const [detailedViewStation, setDetailedViewStation] = useState<DataCenterReading | null>(null);
  const [historicalData, setHistoricalData] = useState<any[]>([]);
  const [averagedReadings, setAveragedReadings] = useState<DataCenterReading[]>([]);
  const [isLoadingHistorical, setIsLoadingHistorical] = useState(false);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date>(new Date());
  const [isConnected, setIsConnected] = useState(true);
  const [apiResponseTime, setApiResponseTime] = useState<number>(0);

  
  useEffect(() => {
    let mounted = true;
    let timeoutId: NodeJS.Timeout;

    const loadData = async () => {
      if (!mounted) return;
      
      setIsLoading(true);
      
      
      timeoutId = setTimeout(() => {
        if (mounted && isLoading) {
          console.error('Data fetch timeout - using fallback');
          setIsLoading(false);
          setDataReadings([]);
        }
      }, 10000);

      try {
        console.log('Fetching CPCB data...');
        const startTime = performance.now();
        const readings = await fetchAllDataCenters();
        const endTime = performance.now();
        const responseTime = Math.round(endTime - startTime);
        
        if (mounted) {
          clearTimeout(timeoutId);
          console.log('Fetched readings:', readings.length);
          setDataReadings(readings);
          setIsLoading(false);
          setLastUpdateTime(new Date());
          setIsConnected(true);
          setApiResponseTime(responseTime);
        }
      } catch (error) {
        if (mounted) {
          clearTimeout(timeoutId);
          console.error('Failed to fetch CPCB data:', error);
          
          setDataReadings([]);
          setIsLoading(false);
          setIsConnected(false);
        }
      }
    };

    loadData();
    const interval = setInterval(loadData, 5 * 60 * 1000);
    
    return () => {
      mounted = false;
      clearTimeout(timeoutId);
      clearInterval(interval);
    };
  }, []);

  
  useEffect(() => {
    const loadHistoricalData = async () => {
      if (selectedCenter && selectedTimeRange !== 'live') {
        const range = TIME_RANGES.find(r => r.id === selectedTimeRange);
        if (range && range.hours > 0) {
          try {
            const data = await fetchHistoricalData(selectedCenter.center.id, range.hours);
            setHistoricalData(data);
          } catch (error) {
            console.error('Error fetching historical data:', error);
            setHistoricalData([]);
          }
        }
      } else {
        
        setHistoricalData([]);
      }
    };

    loadHistoricalData();
  }, [selectedCenter, selectedTimeRange]);

  
  useEffect(() => {
    const loadAveragedData = async () => {
      if (selectedTimeRange === 'live' || dataReadings.length === 0) {
        setAveragedReadings([]);
        setIsLoadingHistorical(false);
        return;
      }

      const range = TIME_RANGES.find(r => r.id === selectedTimeRange);
      if (!range || range.hours === 0) {
        setAveragedReadings([]);
        setIsLoadingHistorical(false);
        return;
      }

      setIsLoadingHistorical(true);
      try {
        
        const averagedData = await Promise.all(
          dataReadings.map(async (reading) => {
            try {
              const historicalData = await fetchHistoricalData(reading.center.id, range.hours);
              
              
              const avgAQI = Math.round(
                historicalData.reduce((sum, d) => sum + d.aqi, 0) / historicalData.length
              );
              const avgPM25 = Math.round(
                historicalData.reduce((sum, d) => sum + d.pm25, 0) / historicalData.length
              );
              const avgPM10 = Math.round(
                historicalData.reduce((sum, d) => sum + d.pm10, 0) / historicalData.length
              );
              const avgNO2 = Math.round(
                historicalData.reduce((sum, d) => sum + d.no2, 0) / historicalData.length
              );
              const avgSO2 = Math.round(
                historicalData.reduce((sum, d) => sum + d.so2, 0) / historicalData.length
              );
              const avgO3 = Math.round(
                historicalData.reduce((sum, d) => sum + d.o3, 0) / historicalData.length
              );
              const avgCO = Math.round(
                (historicalData.reduce((sum, d) => sum + d.co, 0) / historicalData.length) * 10
              ) / 10;

              const severity = getPollutionSeverity(avgAQI);

              return {
                ...reading,
                aqi: avgAQI,
                category: severity.level,
                pollutants: {
                  pm25: avgPM25,
                  pm10: avgPM10,
                  no2: avgNO2,
                  so2: avgSO2,
                  o3: avgO3,
                  co: avgCO
                }
              };
            } catch (error) {
              console.error(`Error fetching historical data for ${reading.center.id}:`, error);
              return reading; 
            }
          })
        );

        setAveragedReadings(averagedData);
        setIsLoadingHistorical(false);
      } catch (error) {
        console.error('Error loading averaged data:', error);
        setAveragedReadings([]);
        setIsLoadingHistorical(false);
      }
    };

    loadAveragedData();
  }, [selectedTimeRange, dataReadings]);

  
  const displayReadings = selectedTimeRange === 'live' ? dataReadings : 
    (averagedReadings.length > 0 ? averagedReadings : dataReadings);

  const filteredReadings = displayReadings.filter(r =>
    r.center.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.center.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.center.district.toLowerCase().includes(searchQuery.toLowerCase())
  );

  
  const generateSparklineData = (centerId?: string) => {
    
    if (selectedTimeRange !== 'live' && historicalData.length > 0 && centerId === selectedCenter?.center.id) {
      return historicalData.map(d => d.aqi);
    }
    
    return Array.from({ length: 24 }, () => Math.floor(Math.random() * 100) + 50);
  };

  
  const calculateCorrelation = (x: number[], y: number[]): number => {
    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

    return denominator === 0 ? 0 : numerator / denominator;
  };

  
  const correlationData = useMemo(() => {
    const readings = selectedTimeRange === 'live' ? dataReadings : 
      (averagedReadings.length > 0 ? averagedReadings : dataReadings);
    
    if (readings.length === 0) return [];

    const pairs: Array<{
      xPollutant: typeof POLLUTANTS[0];
      yPollutant: typeof POLLUTANTS[0];
      data: Array<{ x: number; y: number; station: string; aqi: number }>;
      correlation: number;
    }> = [];

    for (let i = 0; i < POLLUTANTS.length; i++) {
      for (let j = i + 1; j < POLLUTANTS.length; j++) {
        const xPollutant = POLLUTANTS[i];
        const yPollutant = POLLUTANTS[j];

        const scatterData = readings
          .filter(r => 
            r.pollutants[xPollutant.id as keyof typeof r.pollutants] > 0 &&
            r.pollutants[yPollutant.id as keyof typeof r.pollutants] > 0
          )
          .map(r => ({
            x: r.pollutants[xPollutant.id as keyof typeof r.pollutants],
            y: r.pollutants[yPollutant.id as keyof typeof r.pollutants],
            station: r.center.name,
            aqi: r.aqi
          }));

        const xValues = scatterData.map(d => d.x);
        const yValues = scatterData.map(d => d.y);
        const correlation = calculateCorrelation(xValues, yValues);

        pairs.push({
          xPollutant,
          yPollutant,
          data: scatterData,
          correlation
        });
      }
    }

    return pairs.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));
  }, [dataReadings, selectedTimeRange, averagedReadings]);

  
  const pollutantAverages = useMemo(() => {
    const readings = selectedTimeRange === 'live' ? dataReadings : 
      (averagedReadings.length > 0 ? averagedReadings : dataReadings);
    
    if (readings.length === 0) return [];

    return POLLUTANTS.map(pollutant => {
      const values = readings
        .map(r => r.pollutants[pollutant.id as keyof typeof r.pollutants])
        .filter(v => v > 0);
      
      const avg = values.length > 0 
        ? values.reduce((sum, v) => sum + v, 0) / values.length 
        : 0;

      return {
        name: pollutant.name,
        value: avg,
        color: pollutant.color,
        unit: pollutant.unit
      };
    });
  }, [dataReadings, selectedTimeRange, averagedReadings]);

  
  const topPollutants = useMemo(() => {
    const readings = selectedTimeRange === 'live' ? dataReadings : 
      (averagedReadings.length > 0 ? averagedReadings : dataReadings);
    
    if (readings.length === 0) return [];

    
    const pollutantStats = POLLUTANTS.map(pollutant => {
      const values = readings
        .map(r => r.pollutants[pollutant.id as keyof typeof r.pollutants])
        .filter(v => v > 0);
      
      const avg = values.length > 0 
        ? values.reduce((sum, v) => sum + v, 0) / values.length 
        : 0;
      
      const max = values.length > 0 ? Math.max(...values) : 0;
      
      
      const severityPercent = Math.min(100, (avg / pollutant.max) * 100);

      return {
        ...pollutant,
        average: avg,
        maximum: max,
        severityPercent,
        stationsAffected: values.length
      };
    });

    
    return pollutantStats.sort((a, b) => b.severityPercent - a.severityPercent);
  }, [dataReadings, selectedTimeRange, averagedReadings]);

  
  const stats = {
    totalStations: CPCB_DATA_CENTERS.length,
    activeStations: displayReadings.filter(r => r.center.status === 'active').length,
    avgAQI: Math.round(displayReadings.reduce((sum, r) => sum + r.aqi, 0) / displayReadings.length || 0),
    criticalStations: displayReadings.filter(r => r.aqi > 200).length,
    goodStations: displayReadings.filter(r => r.aqi <= 50).length,
    strongCorrelations: correlationData.filter(c => Math.abs(c.correlation) > 0.7).length
  };

  
  const getCorrelationInfo = (correlation: number) => {
    const abs = Math.abs(correlation);
    if (abs > 0.8) return { label: 'Very Strong', color: '#10b981' };
    if (abs > 0.6) return { label: 'Strong', color: '#3b82f6' };
    if (abs > 0.4) return { label: 'Moderate', color: '#f59e0b' };
    if (abs > 0.2) return { label: 'Weak', color: '#ef4444' };
    return { label: 'Very Weak', color: '#6b7280' };
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {}
      <DetailedStationModal
        station={detailedViewStation}
        onClose={() => setDetailedViewStation(null)}
      />

      {}
      <div className={`fixed inset-0 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-slate-950 via-blue-950/20 to-slate-900'
          : 'bg-gradient-to-br from-slate-50 via-blue-50/50 to-white'
      }`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.1),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,rgba(168,85,247,0.08),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,rgba(34,197,94,0.05),transparent_50%)]"></div>
      </div>

      {}
      <div className="fixed inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(148, 163, 184, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(148, 163, 184, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}></div>
      </div>

      <div className="relative z-10">
        {}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className={`relative backdrop-blur-xl border-b mb-8 ${
            isDarkMode 
              ? 'bg-slate-950/50 border-white/5'
              : 'bg-white/80 border-gray-200'
          }`}
        >
          <div className="px-6 py-12">
            <div className="flex items-center justify-between flex-wrap gap-6">
              {}
              <div className="flex items-center gap-6">
                {}
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="relative"
                >
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/20 to-emerald-500/20 border-2 border-blue-500/30 flex items-center justify-center shadow-[0_8px_32px_rgba(59,130,246,0.2)]">
                    <Activity className="w-10 h-10 text-blue-400" />
                  </div>
                </motion.div>

                {}
                <div>
                  <motion.h1
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="text-5xl font-black mb-2 tracking-tight bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent"
                  >
                    Pollution Source Identification
                  </motion.h1>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="flex items-center gap-2"
                  >
                    <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <p className={`text-lg font-medium ${
                      isDarkMode ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      AI-Powered Real-Time Air Quality Monitoring • {CPCB_DATA_CENTERS.length} Active Stations
                    </p>
                  </motion.div>
                </div>
              </div>

              {}
              <div className="flex gap-3">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant="outline"
                    size="lg"
                    className={`relative overflow-hidden px-6 py-6 text-base font-bold rounded-2xl transition-all duration-300 ${
                      showCorrelations 
                        ? isDarkMode
                          ? 'bg-gradient-to-r from-purple-500/30 to-pink-500/30 border-2 border-purple-500/50 text-white shadow-[0_8px_24px_rgba(168,85,247,0.4)]'
                          : 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-2 border-purple-500/40 text-purple-700 shadow-[0_8px_24px_rgba(168,85,247,0.3)]'
                        : isDarkMode
                          ? 'border-2 border-slate-700 bg-slate-800/50 backdrop-blur-sm text-white hover:bg-gradient-to-r hover:from-purple-500/20 hover:to-pink-500/20 hover:border-purple-500/40'
                          : 'border-2 border-slate-300 bg-white/50 backdrop-blur-sm text-slate-700 hover:bg-gradient-to-r hover:from-purple-500/10 hover:to-pink-500/10 hover:border-purple-500/30'
                    }`}
                    onClick={() => setShowCorrelations(!showCorrelations)}
                  >
                    <ScatterChart className="w-5 h-5 mr-2" />
                    {showCorrelations ? 'Hide' : 'Show'} Correlations
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  </Button>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>

        {}
        <div className="px-6">
        {}
        <AnimatePresence>
          {showCorrelations && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-8 overflow-hidden"
            >
              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
              >
                <AdvancedCorrelationCharts apportionmentData={ALL_APPORTIONMENTS} />
              </motion.div>

              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-6"
              >
                <DetailedCorrelationPanel apportionmentData={ALL_APPORTIONMENTS} />
              </motion.div>

              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mb-6"
              >
                <Card className="p-6 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className={`text-2xl font-black flex items-center gap-2 ${
                        isDarkMode ? 'text-white' : 'text-slate-900'
                      }`}>
                        <ScatterChart className="w-7 h-7 text-green-400" />
                        Live Station Data Correlations
                      </h3>
                      <p className={`text-sm mt-1 ${
                        isDarkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        Real-time pollutant relationships from {displayReadings.length} monitoring stations
                      </p>
                    </div>
                    {selectedTimeRange !== 'live' && (
                      <Badge variant="outline" className="text-xs font-semibold bg-blue-500/20 text-blue-400 border-blue-500/40">
                        <Clock className="w-3 h-3 mr-1" />
                        {TIME_RANGES.find(r => r.id === selectedTimeRange)?.name}
                      </Badge>
                    )}
                  </div>
                </Card>
              </motion.div>

              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mb-6"
              >
                <Card className="p-8 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className={`text-3xl font-black flex items-center gap-3 ${
                      isDarkMode ? 'text-white' : 'text-slate-900'
                    }`}>
                      <BarChart3 className="w-8 h-8 text-blue-400" />
                      Average Pollutant Levels Across All Stations
                    </h2>
                  </div>
                  <div className="h-96">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={pollutantAverages}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeWidth={1.5} />
                        <XAxis 
                          dataKey="name" 
                          tick={{ fill: '#94a3b8', fontSize: 14, fontWeight: 600 }}
                          stroke="#475569"
                          strokeWidth={2}
                        />
                        <YAxis 
                          tick={{ fill: '#94a3b8', fontSize: 14, fontWeight: 600 }}
                          stroke="#475569"
                          strokeWidth={2}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1e293b',
                            border: '2px solid #475569',
                            borderRadius: '12px',
                            color: '#fff',
                            fontSize: '14px',
                            fontWeight: 600,
                            padding: '12px'
                          }}
                          formatter={(value: number, _name: string, props: any) => [
                            `${value.toFixed(2)} ${props.payload.unit}`,
                            'Average'
                          ]}
                        />
                        <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                          {pollutantAverages.map((entry) => (
                            <Cell key={`cell-${entry.name}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </motion.div>

              {}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-black text-white flex items-center gap-3">
                    <ScatterChart className="w-8 h-8 text-purple-400" />
                    Pollutant Correlation Analysis
                  </h2>
                  <Badge variant="outline" className="text-base font-semibold px-4 py-2">
                    {correlationData.length} Correlation Pairs
                  </Badge>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-6">
                  <AnimatePresence>
                    {correlationData.map((pair, idx) => {
                      const corrInfo = getCorrelationInfo(pair.correlation);
                      const isExpanded = expandedChart === `${pair.xPollutant.id}-${pair.yPollutant.id}`;

                      return (
                        <motion.div
                          key={`${pair.xPollutant.id}-${pair.yPollutant.id}`}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ delay: idx * 0.05 }}
                          className={isExpanded ? 'col-span-full' : ''}
                        >
                          <Card className="p-7 bg-slate-800/40 backdrop-blur-md border-slate-700/50 hover:border-slate-600/50 transition-all">
                            <div className="flex items-start justify-between mb-5">
                              <div className="flex-1">
                                <h3 className={`text-xl font-bold mb-3 ${
                                  isDarkMode ? 'text-white' : 'text-slate-900'
                                }`}>
                                  {pair.xPollutant.name} vs {pair.yPollutant.name}
                                </h3>
                                <div className="flex items-center gap-4">
                                  <Badge
                                    className="text-sm font-semibold px-3 py-1.5"
                                    style={{
                                      backgroundColor: `${corrInfo.color}20`,
                                      color: corrInfo.color,
                                      borderColor: `${corrInfo.color}40`,
                                      border: '1px solid'
                                    }}
                                  >
                                    r = {pair.correlation.toFixed(3)}
                                  </Badge>
                                  <span className={`text-sm font-medium ${
                                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                  }`}>
                                    {corrInfo.label} {pair.correlation > 0 ? 'Positive' : 'Negative'}
                                  </span>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="lg"
                                onClick={() => setExpandedChart(isExpanded ? null : `${pair.xPollutant.id}-${pair.yPollutant.id}`)}
                                className={isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}
                              >
                                {isExpanded ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                              </Button>
                            </div>

                            <div className={isExpanded ? 'h-[600px]' : 'h-96'}>
                              <ResponsiveContainer width="100%" height="100%">
                                <RechartsScatter>
                                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeWidth={1.5} />
                                  <XAxis
                                    type="number"
                                    dataKey="x"
                                    name={pair.xPollutant.name}
                                    unit={` ${pair.xPollutant.unit}`}
                                    tick={{ fill: '#94a3b8', fontSize: 13, fontWeight: 600 }}
                                    stroke="#475569"
                                    strokeWidth={2}
                                    label={{
                                      value: `${pair.xPollutant.name} (${pair.xPollutant.unit})`,
                                      position: 'insideBottom',
                                      offset: -5,
                                      fill: '#94a3b8',
                                      fontSize: 14,
                                      fontWeight: 600
                                    }}
                                  />
                                  <YAxis
                                    type="number"
                                    dataKey="y"
                                    name={pair.yPollutant.name}
                                    unit={` ${pair.yPollutant.unit}`}
                                    tick={{ fill: '#94a3b8', fontSize: 13, fontWeight: 600 }}
                                    stroke="#475569"
                                    strokeWidth={2}
                                    label={{
                                      value: `${pair.yPollutant.name} (${pair.yPollutant.unit})`,
                                      angle: -90,
                                      position: 'insideLeft',
                                      fill: '#94a3b8',
                                      fontSize: 14,
                                      fontWeight: 600
                                    }}
                                  />
                                  <ZAxis type="number" dataKey="aqi" range={[80, 500]} />
                                  <Tooltip
                                    cursor={{ strokeDasharray: '3 3' }}
                                    contentStyle={{
                                      backgroundColor: '#1e293b',
                                      border: '2px solid #475569',
                                      borderRadius: '12px',
                                      color: '#fff',
                                      fontSize: '14px',
                                      fontWeight: 600,
                                      padding: '12px'
                                    }}
                                    formatter={(value: number, name: string) => {
                                      if (name === pair.xPollutant.name) return [`${value.toFixed(2)} ${pair.xPollutant.unit}`, name];
                                      if (name === pair.yPollutant.name) return [`${value.toFixed(2)} ${pair.yPollutant.unit}`, name];
                                      return [value, name];
                                    }}
                                    labelFormatter={(label, payload) => {
                                      if (payload && payload[0]) {
                                        return `${payload[0].payload.station} (AQI: ${payload[0].payload.aqi})`;
                                      }
                                      return label;
                                    }}
                                  />
                                  <Legend wrapperStyle={{ fontSize: '14px', fontWeight: 600 }} />
                                  <Scatter
                                    name="Stations"
                                    data={pair.data}
                                    fill={corrInfo.color}
                                    fillOpacity={0.7}
                                  />
                                </RechartsScatter>
                              </ResponsiveContainer>
                            </div>

                            <div className="mt-5 p-4 rounded-lg bg-slate-900/50 border border-slate-700/50">
                              <div className="flex items-center justify-between text-sm">
                                <span className={`font-medium ${
                                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                                }`}>Data Points:</span>
                                <span className={`font-semibold text-base ${
                                  isDarkMode ? 'text-white' : 'text-slate-900'
                                }`}>{pair.data.length} stations</span>
                              </div>
                            </div>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {}
                <Card className="p-6 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
                  <div className="flex items-center gap-2 mb-4">
                    <Info className="w-5 h-5 text-blue-400" />
                    <h3 className={`text-lg font-bold ${
                      isDarkMode ? 'text-white' : 'text-slate-900'
                    }`}>Correlation Strength Guide</h3>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {[
                      { label: 'Very Strong', range: '|r| > 0.8', color: '#10b981' },
                      { label: 'Strong', range: '0.6 < |r| ≤ 0.8', color: '#3b82f6' },
                      { label: 'Moderate', range: '0.4 < |r| ≤ 0.6', color: '#f59e0b' },
                      { label: 'Weak', range: '0.2 < |r| ≤ 0.4', color: '#ef4444' },
                      { label: 'Very Weak', range: '|r| ≤ 0.2', color: '#6b7280' }
                    ].map((item, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-slate-900/50 border border-slate-700/50">
                        <div
                          className="w-full h-2 rounded-full mb-2"
                          style={{ backgroundColor: item.color }}
                        ></div>
                        <p className={`text-sm font-bold mb-1 ${
                          isDarkMode ? 'text-white' : 'text-slate-900'
                        }`}>{item.label}</p>
                        <p className={`text-xs ${
                          isDarkMode ? 'text-gray-400' : 'text-gray-600'
                        }`}>{item.range}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <p className={`text-sm ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      <strong className="text-blue-400">Note:</strong> Positive correlation (r &gt; 0) indicates pollutants increase together. 
                      Negative correlation (r &lt; 0) indicates one increases as the other decreases.
                    </p>
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-4"
        >
          <Card className={`p-4 backdrop-blur-md border transition-all duration-300 ${
            isDarkMode 
              ? 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600/50'
              : 'bg-white/60 border-slate-200 hover:border-slate-300'
          }`}>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-blue-400" />
                <input
                  type="text"
                  placeholder="Search stations by name, location, or district..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-12 pr-12 py-3 text-sm border rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    isDarkMode
                      ? 'bg-slate-900/50 border-slate-700 text-white placeholder-gray-500'
                      : 'bg-white border-slate-300 text-slate-900 placeholder-gray-400'
                  }`}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 hover:bg-slate-700 rounded-lg p-1 transition-colors"
                  >
                    <X className={`w-4 h-4 transition-colors ${
                      isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'
                    }`} />
                  </button>
                )}
              </div>
              {searchQuery && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-500/20 border border-blue-500/40 rounded-lg"
                >
                  <span className="text-sm font-semibold text-blue-400">
                    {filteredReadings.length} result{filteredReadings.length !== 1 ? 's' : ''}
                  </span>
                </motion.div>
              )}
            </div>
          </Card>
        </motion.div>

        {}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-6 relative"
        >
          {}
          <AnimatePresence>
            {selectedTimeRange !== 'live' && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 px-4 py-2 rounded-lg bg-blue-500/90 backdrop-blur-md border border-blue-400/30 shadow-lg shadow-blue-500/20"
              >
                <div className="flex items-center gap-2">
                  <Clock className={`w-4 h-4 ${
                    isDarkMode ? 'text-white' : 'text-slate-900'
                  }`} />
                  <span className={`text-sm font-bold ${
                    isDarkMode ? 'text-white' : 'text-slate-900'
                  }`}>
                    Showing {TIME_RANGES.find(r => r.id === selectedTimeRange)?.name} Average Data
                  </span>
                  {isLoadingHistorical && (
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <MapboxPollutionMap
            dataReadings={filteredReadings}
            selectedCenter={selectedCenter}
            onCenterSelect={setSelectedCenter}
            selectedPollutant={selectedPollutant}
            onPollutantChange={setSelectedPollutant}
            selectedTimeRange={selectedTimeRange}
            onTimeRangeChange={setSelectedTimeRange}
            showHeatmap={false}
            onHeatmapChange={() => {}}
            showBufferRings={false}
            onBufferRingsChange={() => {}}
            showStationLabels={false}
            onStationLabelsChange={() => {}}
            showWindDirection={false}
            onWindDirectionChange={() => {}}
            showIndustrialZones={false}
            onIndustrialZonesChange={() => {}}
            showTrafficZones={false}
            onTrafficZonesChange={() => {}}
            isLoadingHistorical={isLoadingHistorical}
            isConnected={isConnected}
            apiResponseTime={apiResponseTime}
            lastUpdateTime={lastUpdateTime}
            activeStationsCount={displayReadings.filter(r => r.center.status === 'active').length}
            totalStationsCount={CPCB_DATA_CENTERS.length}
          />
        </motion.div>

        {}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {}
          <div className="lg:col-span-1">
            {}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="h-full"
            >
              <Card className="p-6 bg-slate-800/40 backdrop-blur-md border-slate-700/50 h-full flex flex-col">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <AlertTriangle className="w-6 h-6 text-orange-400" />
                    Top Pollutants - Delhi NCR
                  </h3>
                  {selectedTimeRange !== 'live' && (
                    <Badge variant="outline" className="text-xs font-semibold bg-blue-500/20 text-blue-400 border-blue-500/40">
                      <Clock className="w-3 h-3 mr-1" />
                      {TIME_RANGES.find(r => r.id === selectedTimeRange)?.name}
                    </Badge>
                  )}
                </div>

                {isLoading ? (
                  <div className="flex items-center justify-center h-48">
                    <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : topPollutants.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-400 text-sm">No data available</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[680px] overflow-y-auto pr-2 custom-scrollbar">
                    {topPollutants.map((pollutant, idx) => (
                      <motion.div
                        key={pollutant.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="relative"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: pollutant.color }}
                            />
                            <span className="text-sm font-bold text-white">
                              {pollutant.name}
                            </span>
                            {idx < 3 && (
                              <Badge
                                className="text-xs font-bold px-2 py-0.5"
                                style={{
                                  backgroundColor: `${pollutant.color}20`,
                                  color: pollutant.color,
                                  borderColor: `${pollutant.color}40`,
                                  border: '1px solid'
                                }}
                              >
                                #{idx + 1}
                              </Badge>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-black" style={{ color: pollutant.color }}>
                              {pollutant.average.toFixed(1)}
                            </div>
                            <div className="text-xs text-gray-400 font-medium">
                              {pollutant.unit}
                            </div>
                          </div>
                        </div>

                        {}
                        <div className="relative h-2 bg-slate-900/50 rounded-full overflow-hidden mb-2">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pollutant.severityPercent}%` }}
                            transition={{ duration: 0.8, delay: idx * 0.1 }}
                            className="absolute inset-y-0 left-0 rounded-full"
                            style={{
                              backgroundColor: pollutant.color,
                              boxShadow: `0 0 10px ${pollutant.color}60`
                            }}
                          />
                        </div>

                        {}
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-3">
                            <span className="text-gray-400">
                              Max: <span className="text-white font-semibold">{pollutant.maximum.toFixed(1)}</span>
                            </span>
                            <span className="text-gray-400">
                              Stations: <span className="text-white font-semibold">{pollutant.stationsAffected}</span>
                            </span>
                          </div>
                          <span
                            className="font-bold"
                            style={{ color: pollutant.color }}
                          >
                            {pollutant.severityPercent.toFixed(0)}%
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                {}
                <div className="mt-5 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-gray-300">
                      Rankings based on average levels across all {dataReadings.length} monitoring stations in Delhi NCR region.
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>

          {}
          <div className="lg:col-span-2">
            <Card className="p-6 bg-slate-800/40 backdrop-blur-md border-slate-700/50 h-full flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-black text-white flex items-center gap-2">
                  <MapPin className="w-6 h-6 text-blue-400" />
                  Monitoring Stations
                </h2>
                <Badge variant="outline" className="text-xs">
                  {filteredReadings.length} of {dataReadings.length}
                </Badge>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center h-96">
                  <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className={`font-medium text-lg ${
                      isDarkMode ? 'text-white' : 'text-slate-900'
                    }`}>Loading CPCB data...</p>
                    <p className={`text-sm mt-2 ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}>Fetching real-time pollution data</p>
                  </div>
                </div>
              ) : filteredReadings.length === 0 ? (
                <div className="flex items-center justify-center h-96">
                  <div className="text-center">
                    <Search className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className={`font-medium text-lg ${
                      isDarkMode ? 'text-white' : 'text-slate-900'
                    }`}>No stations found</p>
                    <p className={`text-sm mt-2 ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}>Try adjusting your search query</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[680px] overflow-y-auto pr-2 custom-scrollbar">
                  <AnimatePresence>
                    {filteredReadings.map((reading) => (
                      <EnhancedStationCard
                        key={reading.center.id}
                        reading={reading}
                        isSelected={selectedCenter?.center.id === reading.center.id}
                        onClick={() => {
                          setSelectedCenter(reading);
                          setDetailedViewStation(reading);
                        }}
                        historicalData={generateSparklineData(reading.center.id)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
      </div>

      {}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: ${isDarkMode ? 'rgba(15, 23, 42, 0.5)' : 'rgba(241, 245, 249, 0.5)'};
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: ${isDarkMode ? 'rgba(59, 130, 246, 0.5)' : 'rgba(59, 130, 246, 0.4)'};
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: ${isDarkMode ? 'rgba(59, 130, 246, 0.7)' : 'rgba(59, 130, 246, 0.6)'};
        }
      `}</style>
    </div>
  );
}
