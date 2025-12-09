import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Info, TrendingUp, AlertCircle } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
  Cell,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid
} from 'recharts';
import {
  CPCBPollutantApportionment,
  getCorrelationStrength,
  getSourceColor
} from '@/services/cpcbApportionment';

interface AdvancedCorrelationChartsProps {
  apportionmentData: CPCBPollutantApportionment[];
}

export function AdvancedCorrelationCharts({
  apportionmentData
}: AdvancedCorrelationChartsProps) {
  const { isDarkMode } = useTheme();
  
  const radarData = (() => {
    const sourceMap = new Map<string, any>();
    
    apportionmentData.forEach(pollutant => {
      pollutant.sources.forEach(source => {
        if (!sourceMap.has(source.source)) {
          sourceMap.set(source.source, {
            source: source.source,
            color: getSourceColor(source.source)
          });
        }
        const entry = sourceMap.get(source.source);
        entry[pollutant.pollutant] = source.contribution;
      });
    });
    
    return Array.from(sourceMap.values());
  })();

  
  const correlationMatrix = (() => {
    const matrix: any[] = [];
    
    for (let i = 0; i < apportionmentData.length; i++) {
      for (let j = i + 1; j < apportionmentData.length; j++) {
        const poll1 = apportionmentData[i];
        const poll2 = apportionmentData[j];
        
        
        let correlation = 0;
        let sharedSources = 0;
        
        poll1.sources.forEach(s1 => {
          const s2 = poll2.sources.find(s => s.source === s1.source);
          if (s2) {
            const weight = Math.min(s1.contribution, s2.contribution) / 100;
            correlation += weight * 0.8; 
            sharedSources++;
          }
        });
        
        matrix.push({
          x: poll1.pollutant,
          y: poll2.pollutant,
          correlation: Math.min(correlation, 1),
          sharedSources,
          color: getCorrelationStrength(correlation).color
        });
      }
    }
    
    return matrix;
  })();

  
  const sourceDominance = (() => {
    const sources = new Map<string, { total: number; count: number; pollutants: string[] }>();
    
    apportionmentData.forEach(pollutant => {
      pollutant.sources.forEach(source => {
        if (!sources.has(source.source)) {
          sources.set(source.source, { total: 0, count: 0, pollutants: [] });
        }
        const entry = sources.get(source.source)!;
        entry.total += source.contribution;
        entry.count += 1;
        entry.pollutants.push(pollutant.pollutant);
      });
    });
    
    return Array.from(sources.entries())
      .map(([source, data]) => ({
        source,
        average: data.total / data.count,
        impact: data.pollutants.length,
        color: getSourceColor(source),
        pollutants: data.pollutants
      }))
      .sort((a, b) => b.average - a.average);
  })();

  return (
    <div className="space-y-6">
      {}
      <Card className="p-6 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className={`text-xl font-black flex items-center gap-2 ${
              isDarkMode ? 'text-white' : 'text-slate-900'
            }`}>
              <TrendingUp className="w-6 h-6 text-blue-400" />
              Source Contribution Profile
            </h3>
            <p className={`text-sm mt-1 ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Multi-pollutant impact analysis for each source
            </p>
          </div>
          <Badge variant="outline" className="bg-blue-500/20 text-blue-400 border-blue-500/40">
            CPCB Validated
          </Badge>
        </div>

        <div className="h-[500px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="#475569" strokeWidth={1.5} />
              <PolarAngleAxis
                dataKey="source"
                tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 80]}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '2px solid #475569',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: 600
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '13px', fontWeight: 600 }}
                iconType="circle"
              />
              {apportionmentData.map((pollutant, idx) => (
                <Radar
                  key={pollutant.pollutant}
                  name={pollutant.pollutant}
                  dataKey={pollutant.pollutant}
                  stroke={['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'][idx % 6]}
                  fill={['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'][idx % 6]}
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
              ))}
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
            <p className={`text-xs ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              <strong className="text-blue-400">Interpretation:</strong> Larger radar area indicates broader multi-pollutant impact. 
              Vehicular and Road Dust show significant contributions across multiple pollutants.
            </p>
          </div>
        </div>
      </Card>

      {}
      <Card className="p-6 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className={`text-xl font-black flex items-center gap-2 ${
              isDarkMode ? 'text-white' : 'text-slate-900'
            }`}>
              <AlertCircle className="w-6 h-6 text-purple-400" />
              Cross-Pollutant Correlation Matrix
            </h3>
            <p className={`text-sm mt-1 ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Shared source analysis between pollutant pairs
            </p>
          </div>
        </div>

        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart
              margin={{ top: 20, right: 20, bottom: 60, left: 60 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeWidth={1.5} />
              <XAxis
                type="category"
                dataKey="x"
                name="Pollutant 1"
                tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                stroke="#475569"
                strokeWidth={2}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis
                type="category"
                dataKey="y"
                name="Pollutant 2"
                tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                stroke="#475569"
                strokeWidth={2}
                width={80}
              />
              <ZAxis
                type="number"
                dataKey="correlation"
                range={[100, 1000]}
                name="Correlation"
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '2px solid #475569',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: 600
                }}
                formatter={(value: any, name: string) => {
                  if (name === 'Correlation') {
                    return [`${(value * 100).toFixed(1)}%`, name];
                  }
                  return [value, name];
                }}
                labelFormatter={(_label, payload) => {
                  if (payload && payload[0]) {
                    return `${payload[0].payload.x} ↔ ${payload[0].payload.y}`;
                  }
                  return '';
                }}
              />
              <Scatter data={correlationMatrix}>
                {correlationMatrix.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 grid grid-cols-5 gap-3">
          {[
            { label: 'Very Strong', color: '#10B981', range: '> 0.8' },
            { label: 'Strong', color: '#3B82F6', range: '0.6 - 0.8' },
            { label: 'Moderate', color: '#F59E0B', range: '0.4 - 0.6' },
            { label: 'Weak', color: '#EF4444', range: '0.2 - 0.4' },
            { label: 'Very Weak', color: '#6B7280', range: '< 0.2' }
          ].map((item, idx) => (
            <div key={idx} className="p-2 rounded-lg bg-slate-900/50 border border-slate-700/50">
              <div
                className="w-full h-2 rounded-full mb-2"
                style={{ backgroundColor: item.color }}
              />
              <p className={`text-xs font-bold mb-0.5 ${
                isDarkMode ? 'text-white' : 'text-slate-900'
              }`}>{item.label}</p>
              <p className={`text-[10px] ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>{item.range}</p>
            </div>
          ))}
        </div>
      </Card>

      {}
      <Card className="p-6 bg-slate-800/40 backdrop-blur-md border-slate-700/50">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className={`text-xl font-black ${
              isDarkMode ? 'text-white' : 'text-slate-900'
            }`}>Source Dominance Index</h3>
            <p className={`text-sm mt-1 ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Average contribution across all pollutants
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {sourceDominance.map((source, idx) => (
            <motion.div
              key={source.source}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="relative"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: source.color }}
                  />
                  <span className={`text-sm font-bold ${
                    isDarkMode ? 'text-white' : 'text-slate-900'
                  }`}>
                    {source.source}
                  </span>
                  <Badge
                    variant="outline"
                    className="text-xs"
                    style={{
                      backgroundColor: `${source.color}20`,
                      borderColor: `${source.color}40`,
                      color: source.color
                    }}
                  >
                    {source.impact} pollutants
                  </Badge>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black" style={{ color: source.color }}>
                    {source.average.toFixed(1)}%
                  </div>
                </div>
              </div>

              {}
              <div className={`relative h-3 rounded-full overflow-hidden ${
                isDarkMode ? 'bg-slate-900/50' : 'bg-slate-200'
              }`}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${source.average}%` }}
                  transition={{ duration: 0.8, delay: idx * 0.1 }}
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    backgroundColor: source.color,
                    boxShadow: `0 0 10px ${source.color}60`
                  }}
                />
              </div>

              {}
              <div className="mt-2 flex flex-wrap gap-1">
                {source.pollutants.map((pollutant, pIdx) => (
                  <span
                    key={pIdx}
                    className={`text-xs px-2 py-0.5 rounded ${
                      isDarkMode ? 'bg-slate-900/50 text-gray-400' : 'bg-slate-100 text-gray-600'
                    }`}
                  >
                    {pollutant}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-gray-300">
              <strong className="text-purple-400">Data Source:</strong> CPCB Source Apportionment Studies (2018-2023). 
              Values represent average contribution across all monitored pollutants in Delhi NCR.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
