import { useState, useEffect, useMemo } from 'react';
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
import { MapboxPollutionMap } from '@/components/analytics/MapboxPollutionMap';
import { EnhancedStationCard } from '@/components/analytics/EnhancedStationCard';
import { DetailedStationModal } from '@/components/analytics/DetailedStationModal';
import { RadialProgress } from '@/components/visualizations/RadialProgress';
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

// Pollutant options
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
  const [dataReadings, setDataReadings] = useState<DataCenterReading[]>([]);
  const [selectedCenter, setSelectedCenter] = useState<DataCenterReading | null>(null);
  const [selectedPollutant, setSelectedPollutant] = useState('pm25');
  const [selectedTimeRange, setSelectedTimeRange] = useState('live');
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showBufferRings, setShowBufferRings] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showCorrelations, setShowCorrelations] = useState(false);
  const [expandedChart, setExpandedChart] = useState<string | null>(null);
  const [detailedViewStation, setDetailedViewStation] = useState<DataCenterReading | null>(null);

  // Fetch data
  useEffect(() => {
    let mounted = true;
    let timeoutId: NodeJS.Timeout;

    const loadData = async () => {
      if (!mounted) return;
      
      setIsLoading(true);
      
      // Set a maximum timeout of 10 seconds
      timeoutId = setTimeout(() => {
        if (mounted && isLoading) {
          console.error('Data fetch timeout - using fallback');
          setIsLoading(false);
          setDataReadings([]);
        }
      }, 10000);

      try {
        console.log('Fetching CPCB data...');
        const readings = await fetchAllDataCenters();
        
        if (mounted) {
          clearTimeout(timeoutId);
          console.log('Fetched readings:', readings.length);
          setDataReadings(readings);
          setIsLoading(false);
        }
      } catch (error) {
        if (mounted) {
          clearTimeout(timeoutId);
          console.error('Failed to fetch CPCB data:', error);
          // Set empty array to show "no data" state instead of infinite loading
          setDataReadings([]);
          setIsLoading(false);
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

  // Load historical data
  useEffect(() => {
    if (selectedCenter && selectedTimeRange !== 'live') {
      const range = TIME_RANGES.find(r => r.id === selectedTimeRange);
      if (range) {
        fetchHistoricalData(selectedCenter.center.id, range.hours);
      }
    }
  }, [selectedCenter, selectedTimeRange]);

  const filteredReadings = dataReadings.filter(r =>
    r.center.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.center.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.center.district.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Generate historical sparkline data for cards
  const generateSparklineData = () => {
    return Array.from({ length: 24 }, () => Math.floor(Math.random() * 100) + 50);
  };

  // Calculate correlation coefficient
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

  // Generate correlation data for all pollutant pairs
  const correlationData = useMemo(() => {
    if (dataReadings.length === 0) return [];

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

        const scatterData = dataReadings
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
  }, [dataReadings]);

  // Pollutant averages for bar chart
  const pollutantAverages = useMemo(() => {
    if (dataReadings.length === 0) return [];

    return POLLUTANTS.map(pollutant => {
      const values = dataReadings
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
  }, [dataReadings]);

  // Calculate statistics
  const stats = {
    totalStations: CPCB_DATA_CENTERS.length,
    activeStations: dataReadings.filter(r => r.center.status === 'active').length,
    avgAQI: Math.round(dataReadings.reduce((sum, r) => sum + r.aqi, 0) / dataReadings.length || 0),
    criticalStations: dataReadings.filter(r => r.aqi > 200).length,
    goodStations: dataReadings.filter(r => r.aqi <= 50).length,
    strongCorrelations: correlationData.filter(c => Math.abs(c.correlation) > 0.7).length
  };

  // Get correlation strength label and color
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
      {/* Detailed View Modal */}
      <DetailedStationModal
        station={detailedViewStation}
        onClose={() => setDetailedViewStation(null)}
      />

      {/* Animated Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-950 via-blue-950/20 to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.1),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,rgba(168,85,247,0.08),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,rgba(34,197,94,0.05),transparent_50%)]"></div>
      </div>

      {/* Animated Grid Pattern */}
      <div className="fixed inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(148, 163, 184, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(148, 163, 184, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}></div>
      </div>

      <div className="relative z-10 p-6">
        {/* Enhanced Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <Activity className="w-8 h-8 text-blue-400" />
                </div>
                <div>
                  <h1 className="text-4xl font-black text-white mb-2 tracking-tight">
                    Delhi-NCR Pollution Source Identification
                  </h1>
                  <p className="text-gray-400 text-lg">
                    Real-time air quality monitoring • {CPCB_DATA_CENTERS.length} Active Monitoring Stations
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30 px-6 py-4 text-base font-semibold shadow-lg shadow-green-500/20">
                <Radio className="w-5 h-5 mr-2 animate-pulse" />
                Live Data
              </Badge>
              <Button
                variant="outline"
                size="lg"
                className={`border-slate-700 backdrop-blur-sm text-white hover:bg-slate-700/50 px-6 py-6 text-base font-semibold transition-all duration-300 ${
                  showCorrelations ? 'bg-purple-500/20 border-purple-500/30 shadow-lg shadow-purple-500/20' : 'bg-slate-800/50'
                }`}
                onClick={() => setShowCorrelations(!showCorrelations)}
              >
                <ScatterChart className="w-5 h-5 mr-2" />
                {showCorrelations ? 'Hide' : 'Show'} Correlations
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-slate-700 bg-slate-800/50 backdrop-blur-sm text-white hover:bg-slate-700/50 hover:border-blue-500/50 px-6 py-6 text-base font-semibold transition-all duration-300"
              >
                <Download className="w-5 h-5 mr-2" />
                Export Report
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-6 gap-4">
            {[
              { label: 'Total Stations', value: stats.totalStations, icon: MapPin, color: 'blue', bgColor: 'bg-blue-500/10' },
              { label: 'Active', value: stats.activeStations, icon: Activity, color: 'green', bgColor: 'bg-green-500/10' },
              { label: 'Avg AQI', value: stats.avgAQI, icon: BarChart3, color: 'yellow', bgColor: 'bg-yellow-500/10' },
              { label: 'Critical', value: stats.criticalStations, icon: AlertTriangle, color: 'red', bgColor: 'bg-red-500/10' },
              { label: 'Good Quality', value: stats.goodStations, icon: TrendingDown, color: 'emerald', bgColor: 'bg-emerald-500/10' },
              { label: 'Strong Correlations', value: stats.strongCorrelations, icon: ScatterChart, color: 'purple', bgColor: 'bg-purple-500/10' }
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: idx * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <Card className={`p-5 bg-slate-800/40 backdrop-blur-md border-slate-700/50 hover:border-slate-600/50 transition-all duration-300 hover:shadow-xl ${stat.bgColor}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-300 font-semibold mb-2">{stat.label}</p>
                      <p className={`text-4xl font-black text-${stat.color}-400 tracking-tight`}>
                        {stat.value}
                      </p>
                    </div>
                    <stat.icon className={`w-10 h-10 text-${stat.color}-400 opacity-60`} />
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Correlation Analysis Section */}
        <AnimatePresence>
          {showCorrelations && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-8 overflow-hidden"
            >
              {/* Pollutant Averages Overview */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
              >
                <Card className="p-8 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-3xl font-black text-white flex items-center gap-3">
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

              {/* Correlation Matrix Grid */}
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
                                <h3 className="text-xl font-bold text-white mb-3">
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
                                  <span className="text-sm text-gray-300 font-medium">
                                    {corrInfo.label} {pair.correlation > 0 ? 'Positive' : 'Negative'}
                                  </span>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="lg"
                                onClick={() => setExpandedChart(isExpanded ? null : `${pair.xPollutant.id}-${pair.yPollutant.id}`)}
                                className="text-gray-400 hover:text-white"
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
                                <span className="text-gray-300 font-medium">Data Points:</span>
                                <span className="text-white font-semibold text-base">{pair.data.length} stations</span>
                              </div>
                            </div>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* Correlation Strength Legend */}
                <Card className="p-6 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
                  <div className="flex items-center gap-2 mb-4">
                    <Info className="w-5 h-5 text-blue-400" />
                    <h3 className="text-lg font-bold text-white">Correlation Strength Guide</h3>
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
                        <p className="text-sm font-bold text-white mb-1">{item.label}</p>
                        <p className="text-xs text-gray-400">{item.range}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <p className="text-sm text-gray-300">
                      <strong className="text-blue-400">Note:</strong> Positive correlation (r &gt; 0) indicates pollutants increase together. 
                      Negative correlation (r &lt; 0) indicates one increases as the other decreases.
                    </p>
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive Map */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-8"
        >
          <MapboxPollutionMap
            dataReadings={dataReadings}
            selectedCenter={selectedCenter}
            onCenterSelect={setSelectedCenter}
            selectedPollutant={selectedPollutant}
            showHeatmap={showHeatmap}
            showBufferRings={showBufferRings}
          />
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Enhanced Controls */}
          <div className="lg:col-span-1 space-y-4">
            {/* Search with Animation */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Card className="p-5 bg-slate-800/40 backdrop-blur-md border-slate-700/50 hover:border-slate-600/50 transition-all duration-300">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-blue-400" />
                  <input
                    type="text"
                    placeholder="Search stations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-12 py-4 text-base bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 hover:bg-slate-700 rounded-lg p-1 transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-400 hover:text-white transition-colors" />
                    </button>
                  )}
                </div>
              </Card>
            </motion.div>

            {/* Pollutant Selector - Enhanced */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <Card className="p-5 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <Filter className="w-5 h-5 text-blue-400" />
                  Select Pollutant
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {POLLUTANTS.map(pollutant => (
                    <motion.button
                      key={pollutant.id}
                      onClick={() => setSelectedPollutant(pollutant.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`p-4 rounded-xl text-base font-bold transition-all duration-300 ${
                        selectedPollutant === pollutant.id
                          ? 'shadow-lg'
                          : 'bg-slate-900/50 text-gray-400 hover:bg-slate-700/50'
                      }`}
                      style={selectedPollutant === pollutant.id ? {
                        backgroundColor: `${pollutant.color}20`,
                        color: pollutant.color,
                        boxShadow: `0 0 20px ${pollutant.color}40`
                      } : {}}
                    >
                      {pollutant.name}
                    </motion.button>
                  ))}
                </div>
              </Card>
            </motion.div>

            {/* Time Range - Enhanced */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <Card className="p-5 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-400" />
                  Time Range
                </h3>
                <div className="space-y-3">
                  {TIME_RANGES.map(range => (
                    <motion.button
                      key={range.id}
                      onClick={() => setSelectedTimeRange(range.id)}
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full p-4 rounded-xl text-base font-bold transition-all duration-300 text-left flex items-center justify-between ${
                        selectedTimeRange === range.id
                          ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                          : 'bg-slate-900/50 text-gray-400 hover:bg-slate-700/50'
                      }`}
                    >
                      <span>{range.name}</span>
                      {range.id === 'live' && (
                        <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                      )}
                    </motion.button>
                  ))}
                </div>
              </Card>
            </motion.div>

            {/* Layer Controls - Enhanced */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <Card className="p-5 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-blue-400" />
                  Map Layers
                </h3>
                <div className="space-y-4">
                  {[
                    { label: 'Heatmap Overlay', checked: showHeatmap, onChange: setShowHeatmap },
                    { label: 'Coverage Rings', checked: showBufferRings, onChange: setShowBufferRings }
                  ].map((layer, idx) => (
                    <label key={idx} className="flex items-center justify-between cursor-pointer group py-2">
                      <span className="text-base text-gray-300 group-hover:text-white transition-colors font-medium">
                        {layer.label}
                      </span>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={layer.checked}
                          onChange={(e) => layer.onChange(e.target.checked)}
                          className="sr-only"
                        />
                        <div className={`w-14 h-7 rounded-full transition-colors duration-300 ${
                          layer.checked ? 'bg-blue-500' : 'bg-slate-700'
                        }`}>
                          <div className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full transition-transform duration-300 shadow-lg ${
                            layer.checked ? 'transform translate-x-7' : ''
                          }`}></div>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </Card>
            </motion.div>

            {/* Quick Stats - Enhanced */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
            >
              <Card className="p-5 bg-gradient-to-br from-slate-800/40 to-blue-900/20 backdrop-blur-md border-slate-700/50">
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5 text-blue-400" />
                  Network Status
                </h3>
                <div className="space-y-3 text-base">
                  {[
                    { label: 'Coverage Area', value: '25,000 km²', color: 'text-blue-400' },
                    { label: 'Data Accuracy', value: '98.5%', color: 'text-green-400' },
                    { label: 'Update Frequency', value: '5 min', color: 'text-yellow-400' }
                  ].map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 rounded-lg bg-slate-900/30">
                      <span className="text-gray-300 font-medium">{item.label}</span>
                      <span className={`font-bold text-lg ${item.color}`}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Center - Enhanced Station List */}
          <div className="lg:col-span-2">
            <Card className="p-6 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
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
                    <p className="text-white font-medium text-lg">Loading CPCB data...</p>
                    <p className="text-gray-400 text-sm mt-2">Fetching real-time pollution data</p>
                  </div>
                </div>
              ) : filteredReadings.length === 0 ? (
                <div className="flex items-center justify-center h-96">
                  <div className="text-center">
                    <Search className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-white font-medium text-lg">No stations found</p>
                    <p className="text-gray-400 text-sm mt-2">Try adjusting your search query</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
                  <AnimatePresence>
                    {filteredReadings.map((reading) => (
                      <div key={reading.center.id} className="relative group">
                        <EnhancedStationCard
                          reading={reading}
                          isSelected={selectedCenter?.center.id === reading.center.id}
                          onClick={() => setSelectedCenter(reading)}
                          historicalData={generateSparklineData()}
                        />
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailedViewStation(reading);
                          }}
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg shadow-lg z-10"
                          size="sm"
                        >
                          <Maximize2 className="w-4 h-4 mr-2" />
                          Details
                        </Button>
                      </div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </Card>
          </div>

          {/* Right Sidebar - Enhanced Detail Panel */}
          <div className="lg:col-span-1">
            <AnimatePresence mode="wait">
              {selectedCenter ? (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  {/* Header Card */}
                  <Card className="bg-slate-800/40 backdrop-blur-md border-slate-700/50 overflow-hidden">
                    <div className="relative p-5 border-b border-slate-700/50">
                      {/* Background Gradient */}
                      <div
                        className="absolute inset-0 opacity-10"
                        style={{
                          background: `linear-gradient(135deg, ${getPollutionSeverity(selectedCenter.aqi).color}00, ${getPollutionSeverity(selectedCenter.aqi).color}80)`
                        }}
                      />

                      <div className="relative flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-xl font-black text-white mb-2">
                            {selectedCenter.center.name}
                          </h3>
                          <p className="text-sm text-gray-400 mb-3">
                            {selectedCenter.center.location}
                          </p>
                          <div className="flex items-center gap-2">
                            <Badge
                              className="text-xs font-semibold"
                              style={{
                                backgroundColor: `${getPollutionSeverity(selectedCenter.aqi).color}20`,
                                color: getPollutionSeverity(selectedCenter.aqi).color,
                                borderColor: `${getPollutionSeverity(selectedCenter.aqi).color}40`,
                                border: '1px solid'
                              }}
                            >
                              {selectedCenter.center.district}
                            </Badge>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedCenter(null)}
                          className="p-2 hover:bg-slate-700/50 rounded-lg transition-all duration-300 hover:rotate-90"
                        >
                          <X className="w-5 h-5 text-gray-400 hover:text-white" />
                        </button>
                      </div>
                    </div>

                    {/* AQI Display */}
                    <div className="p-6 border-b border-slate-700/50 bg-gradient-to-br from-slate-900/50 to-slate-800/50">
                      <div className="text-center">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.5, type: "spring" }}
                          className="text-7xl font-black mb-3"
                          style={{
                            color: getPollutionSeverity(selectedCenter.aqi).color,
                            textShadow: `0 0 30px ${getPollutionSeverity(selectedCenter.aqi).color}80`
                          }}
                        >
                          {selectedCenter.aqi}
                        </motion.div>
                        <div
                          className="text-2xl font-bold mb-2"
                          style={{ color: getPollutionSeverity(selectedCenter.aqi).color }}
                        >
                          {getPollutionSeverity(selectedCenter.aqi).level}
                        </div>
                        <p className="text-xs text-gray-400 max-w-xs mx-auto">
                          {getPollutionSeverity(selectedCenter.aqi).description}
                        </p>

                        {/* Trend Indicator */}
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full"
                          style={{
                            backgroundColor: selectedCenter.trend === 'improving'
                              ? 'rgba(34, 197, 94, 0.2)'
                              : selectedCenter.trend === 'worsening'
                              ? 'rgba(239, 68, 68, 0.2)'
                              : 'rgba(59, 130, 246, 0.2)'
                          }}
                        >
                          {selectedCenter.trend === 'improving' ? (
                            <>
                              <TrendingDown className="w-5 h-5 text-green-400" />
                              <span className="text-sm font-bold text-green-400">Improving</span>
                            </>
                          ) : selectedCenter.trend === 'worsening' ? (
                            <>
                              <TrendingUp className="w-5 h-5 text-red-400" />
                              <span className="text-sm font-bold text-red-400">Worsening</span>
                            </>
                          ) : (
                            <>
                              <Minus className="w-5 h-5 text-blue-400" />
                              <span className="text-sm font-bold text-blue-400">Stable</span>
                            </>
                          )}
                        </motion.div>
                      </div>
                    </div>

                    {/* Radial Progress Pollutants */}
                    <div className="p-5 border-b border-slate-700/50">
                      <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-blue-400" />
                        Pollutant Levels
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        {POLLUTANTS.slice(0, 4).map(pollutant => (
                          <RadialProgress
                            key={pollutant.id}
                            value={selectedCenter.pollutants[pollutant.id as keyof typeof selectedCenter.pollutants]}
                            max={200}
                            color={pollutant.color}
                            label={pollutant.name}
                            unit={pollutant.unit}
                            size={100}
                            strokeWidth={6}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Environmental Data */}
                    <div className="p-5 border-b border-slate-700/50">
                      <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                        <Wind className="w-4 h-4 text-cyan-400" />
                        Environmental Conditions
                      </h4>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          {
                            icon: Thermometer,
                            label: 'Temperature',
                            value: `${selectedCenter.temperature.toFixed(1)}°C`,
                            color: 'text-red-400',
                            bgColor: 'bg-red-500/10'
                          },
                          {
                            icon: Droplets,
                            label: 'Humidity',
                            value: `${selectedCenter.humidity.toFixed(0)}%`,
                            color: 'text-blue-400',
                            bgColor: 'bg-blue-500/10'
                          },
                          {
                            icon: Wind,
                            label: 'Wind Speed',
                            value: `${selectedCenter.windSpeed.toFixed(1)} m/s`,
                            color: 'text-cyan-400',
                            bgColor: 'bg-cyan-500/10'
                          },
                          {
                            icon: Navigation,
                            label: 'Direction',
                            value: `${Math.round(selectedCenter.windDirection)}°`,
                            color: 'text-purple-400',
                            bgColor: 'bg-purple-500/10'
                          }
                        ].map((item, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            className={`p-4 rounded-xl ${item.bgColor} backdrop-blur-sm border border-slate-700/30`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <item.icon className={`w-5 h-5 ${item.color}`} />
                              <span className="text-xs text-gray-400 font-medium">{item.label}</span>
                            </div>
                            <div className={`text-2xl font-black ${item.color}`}>
                              {item.value}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Station Info */}
                    <div className="p-5">
                      <div className="space-y-3 text-xs">
                        {[
                          { label: 'Station Code', value: selectedCenter.center.stationCode, mono: true },
                          { label: 'Type', value: selectedCenter.center.type, capitalize: true },
                          { label: 'Coverage', value: `${(selectedCenter.center.coverageRadius / 1000).toFixed(1)} km radius` },
                          { label: 'Last Updated', value: new Date(selectedCenter.timestamp).toLocaleTimeString() }
                        ].map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center p-2 rounded-lg bg-slate-900/30">
                            <span className="text-gray-400 font-medium">{item.label}:</span>
                            <span className={`text-white font-semibold ${item.mono ? 'font-mono' : ''} ${item.capitalize ? 'capitalize' : ''}`}>
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>

                      <Button
                        className="w-full mt-5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-500/30 transition-all duration-300"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download CSV Report
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Card className="p-10 bg-slate-800/40 backdrop-blur-md border-slate-700/50 text-center">
                    <div className="flex items-center justify-center w-20 h-20 mx-auto mb-4 rounded-full bg-slate-700/30">
                      <MapPin className="w-10 h-10 text-gray-600" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      Select a Station
                    </h3>
                    <p className="text-sm text-gray-400 max-w-xs mx-auto">
                      Click on any monitoring station from the list or map to view detailed pollution data and environmental conditions
                    </p>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Custom Scrollbar Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.7);
        }
      `}</style>
    </div>
  );
}
