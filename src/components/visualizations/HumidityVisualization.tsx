import React from 'react';
import { ResponsiveLine } from '@nivo/line';
import { ResponsiveBar } from '@nivo/bar';
import { ResponsivePie } from '@nivo/pie';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Droplets, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from "@/lib/utils";

interface HumidityDataPoint {
  x: string;
  y: number;
  time?: string;
  category?: 'low' | 'optimal' | 'high' | 'excessive';
}

interface HumidityVisualizationProps {
  data: HumidityDataPoint[];
  currentHumidity: number;
  previousHumidity: number;
  visualizationType: 'line' | 'bar' | 'gauge' | 'pie';
  timeRange: '24h' | 'week' | 'month' | 'year';
  className?: string;
}

const getHumidityColor = (humidity: number) => {
  if (humidity <= 30) return '#EF4444'; // Red - Too dry
  if (humidity <= 40) return '#F59E0B'; // Amber - Low
  if (humidity <= 60) return '#10B981'; // Green - Optimal
  if (humidity <= 70) return '#06B6D4'; // Cyan - High
  return '#3B82F6'; // Blue - Excessive
};

const getHumidityCategory = (humidity: number): string => {
  if (humidity <= 30) return 'Too Dry';
  if (humidity <= 40) return 'Low';
  if (humidity <= 60) return 'Optimal';
  if (humidity <= 70) return 'High';
  return 'Excessive';
};

const getHumidityDescription = (humidity: number): string => {
  if (humidity <= 30) return 'May cause dry skin and respiratory discomfort';
  if (humidity <= 40) return 'Slightly dry, generally comfortable';
  if (humidity <= 60) return 'Ideal humidity range for comfort and health';
  if (humidity <= 70) return 'Slightly humid, may feel sticky';
  return 'Very humid, may promote mold growth';
};

const HumidityTooltip = ({ point }: any) => {
  const humidity = point.data.y;
  const category = getHumidityCategory(humidity);
  
  return (
    <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md p-4 rounded-xl border border-cyan-200/50 dark:border-cyan-700/50 shadow-2xl min-w-[220px]">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getHumidityColor(humidity) }} />
        <div className="text-sm font-medium text-gray-800 dark:text-white">{point.data.x}</div>
      </div>
      <div className="text-2xl font-bold mb-1" style={{ color: getHumidityColor(humidity) }}>
        {humidity.toFixed(1)}%
      </div>
      <div className="text-sm text-gray-600 dark:text-gray-300 mb-1">{category}</div>
      <div className="text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
        {getHumidityDescription(humidity)}
      </div>
    </div>
  );
};

const HumidityBarTooltip = ({ data }: any) => {
  const humidity = data.humidity;
  const category = getHumidityCategory(humidity);
  
  return (
    <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md p-4 rounded-xl border border-cyan-200/50 dark:border-cyan-700/50 shadow-2xl min-w-[220px]">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getHumidityColor(humidity) }} />
        <div className="text-sm font-medium text-gray-800 dark:text-white">{data.label}</div>
      </div>
      <div className="text-2xl font-bold mb-1" style={{ color: getHumidityColor(humidity) }}>
        {humidity.toFixed(1)}%
      </div>
      <div className="text-sm text-gray-600 dark:text-gray-300 mb-1">{category}</div>
      <div className="text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
        {getHumidityDescription(humidity)}
      </div>
    </div>
  );
};

export function HumidityVisualization({
  data,
  currentHumidity,
  previousHumidity,
  visualizationType,
  timeRange,
  className
}: HumidityVisualizationProps) {
  const trend = currentHumidity - previousHumidity;
  const trendPercent = previousHumidity !== 0 ? (trend / previousHumidity) * 100 : 0;
  
  // Prepare data for different visualization types
  const lineData = [{
    id: 'humidity',
    data: data.map(d => ({ x: d.x, y: d.y }))
  }];

  const barData = data.map(d => ({
    label: d.x,
    humidity: d.y,
    color: getHumidityColor(d.y)
  }));

  // Prepare pie chart data for humidity distribution
  const humidityRanges = [
    { id: 'Too Dry', label: 'Too Dry (≤30%)', value: 0, color: '#EF4444' },
    { id: 'Low', label: 'Low (31-40%)', value: 0, color: '#F59E0B' },
    { id: 'Optimal', label: 'Optimal (41-60%)', value: 0, color: '#10B981' },
    { id: 'High', label: 'High (61-70%)', value: 0, color: '#06B6D4' },
    { id: 'Excessive', label: 'Excessive (>70%)', value: 0, color: '#3B82F6' }
  ];

  data.forEach(d => {
    if (d.y <= 30) humidityRanges[0].value++;
    else if (d.y <= 40) humidityRanges[1].value++;
    else if (d.y <= 60) humidityRanges[2].value++;
    else if (d.y <= 70) humidityRanges[3].value++;
    else humidityRanges[4].value++;
  });

  const pieData = humidityRanges.filter(range => range.value > 0);

  const renderVisualization = () => {
    const commonProps = {
      margin: { top: 20, right: 30, bottom: 60, left: 60 },
      animate: true,
      motionConfig: "gentle" as const,
    };

    switch (visualizationType) {
      case 'line':
        return (
          <ResponsiveLine
            {...commonProps}
            data={lineData}
            xScale={{ type: 'point' }}
            yScale={{ type: 'linear', min: 0, max: 100 }}
            curve="cardinal"
            axisBottom={{
              tickSize: 5,
              tickPadding: 8,
              tickRotation: -45,
              legend: timeRange === '24h' ? 'Time of Day' :
                      timeRange === 'week' ? 'Day of Week' :
                      timeRange === 'month' ? 'Month' : 'Year',
              legendOffset: 50,
              legendPosition: 'middle'
            }}
            axisLeft={{
              tickSize: 5,
              tickPadding: 8,
              legend: 'Humidity (%)',
              legendOffset: -50,
              legendPosition: 'middle'
            }}
            colors={['#06B6D4']}
            pointSize={6}
            pointColor={{ theme: 'background' }}
            pointBorderWidth={2}
            pointBorderColor={{ from: 'serieColor' }}
            enableGridX={false}
            enableGridY={true}
            enableArea={true}
            areaOpacity={0.1}
            tooltip={HumidityTooltip}
            useMesh={true}
            enableCrosshair={true}
            crosshairType="cross"
            theme={{
              crosshair: {
                line: {
                  stroke: '#06B6D4',
                  strokeWidth: 1,
                  strokeOpacity: 0.8,
                  strokeDasharray: '6 6',
                },
              },
              grid: {
                line: {
                  stroke: '#374151',
                  strokeWidth: 1
                }
              },
              axis: {
                ticks: {
                  text: {
                    fill: '#6B7280',
                    fontSize: 12
                  }
                },
                legend: {
                  text: {
                    fill: '#6B7280',
                    fontSize: 14,
                    fontWeight: 500
                  }
                }
              }
            }}
          />
        );

      case 'bar':
        return (
          <ResponsiveBar
            {...commonProps}
            data={barData}
            keys={['humidity']}
            indexBy="label"
            padding={0.4}
            colors={({ data }) => data.color}
            axisBottom={{
              tickSize: 5,
              tickPadding: 8,
              tickRotation: -45,
              legend: timeRange === '24h' ? 'Time of Day' :
                      timeRange === 'week' ? 'Day of Week' :
                      timeRange === 'month' ? 'Month' : 'Year',
              legendOffset: 50,
              legendPosition: 'middle'
            }}
            axisLeft={{
              tickSize: 5,
              tickPadding: 8,
              legend: 'Humidity (%)',
              legendOffset: -50,
              legendPosition: 'middle'
            }}
            tooltip={HumidityBarTooltip}
            enableGridY={true}
            enableGridX={false}
            enableLabel={false}
            isInteractive={true}
            theme={{
              grid: {
                line: {
                  stroke: '#374151',
                  strokeWidth: 1
                }
              },
              axis: {
                ticks: {
                  text: {
                    fill: '#6B7280',
                    fontSize: 12
                  }
                },
                legend: {
                  text: {
                    fill: '#6B7280',
                    fontSize: 14,
                    fontWeight: 500
                  }
                }
              }
            }}
          />
        );

      case 'pie':
        return (
          <ResponsivePie
            data={pieData}
            margin={{ top: 40, right: 80, bottom: 80, left: 80 }}
            innerRadius={0.5}
            padAngle={0.7}
            cornerRadius={3}
            activeOuterRadiusOffset={8}
            colors={{ datum: 'data.color' }}
            borderWidth={1}
            borderColor={{ from: 'color', modifiers: [['darker', 0.2]] }}
            arcLinkLabelsSkipAngle={10}
            arcLinkLabelsTextColor="#6B7280"
            arcLinkLabelsThickness={2}
            arcLinkLabelsColor={{ from: 'color' }}
            arcLabelsSkipAngle={10}
            arcLabelsTextColor={{ from: 'color', modifiers: [['darker', 2]] }}
            animate={true}
            motionConfig="gentle"
          />
        );

      case 'gauge':
        // Simple gauge representation using a semi-circle
        const gaugeAngle = (currentHumidity / 100) * 180;
        return (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="relative w-64 h-32 mb-8">
              {/* Gauge Background */}
              <svg className="w-full h-full" viewBox="0 0 200 100">
                <path
                  d="M 20 80 A 80 80 0 0 1 180 80"
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {/* Gauge Fill */}
                <path
                  d="M 20 80 A 80 80 0 0 1 180 80"
                  fill="none"
                  stroke={getHumidityColor(currentHumidity)}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${(gaugeAngle / 180) * 251.3} 251.3`}
                  className="transition-all duration-1000"
                />
                {/* Needle */}
                <line
                  x1="100"
                  y1="80"
                  x2={100 + 60 * Math.cos((gaugeAngle - 90) * Math.PI / 180)}
                  y2={80 + 60 * Math.sin((gaugeAngle - 90) * Math.PI / 180)}
                  stroke="#374151"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
                <circle cx="100" cy="80" r="4" fill="#374151" />
              </svg>
              
              {/* Gauge Labels */}
              <div className="absolute bottom-0 left-0 text-xs text-gray-500">0%</div>
              <div className="absolute bottom-0 right-0 text-xs text-gray-500">100%</div>
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-xs text-gray-500">50%</div>
            </div>
            
            {/* Current Value */}
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                {currentHumidity.toFixed(1)}%
              </div>
              <div className="text-lg font-medium" style={{ color: getHumidityColor(currentHumidity) }}>
                {getHumidityCategory(currentHumidity)}
              </div>
              <div className="text-sm text-gray-500 mt-2 max-w-xs">
                {getHumidityDescription(currentHumidity)}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className={cn(
      "relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:scale-[1.01]",
      "bg-white/10 dark:bg-gray-800/10 backdrop-blur-xl backdrop-filter",
      "border border-white/20 dark:border-gray-700/20 shadow-xl",
      "before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/5 before:to-transparent before:pointer-events-none",
      className
    )}>
      {/* Liquid Glass Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/30 via-blue-500/20 to-teal-500/30" />
        <div className="absolute top-0 left-0 w-40 h-40 bg-gradient-radial from-cyan-300/30 to-transparent rounded-full blur-2xl animate-pulse" />
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-radial from-blue-400/20 to-transparent rounded-full blur-xl" />
      </div>
      
      <CardHeader className="pb-4 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm border border-white/30 dark:border-gray-700/30 text-cyan-600 dark:text-cyan-400 shadow-lg">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
                Humidity {visualizationType === 'pie' ? 'Distribution' : 'Trends'}
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: getHumidityColor(currentHumidity) }}
                />
                <span className="text-sm text-gray-500">
                  Current: {currentHumidity.toFixed(1)}% ({getHumidityCategory(currentHumidity)})
                </span>
              </div>
            </div>
          </div>
          
          {/* Trend Badge */}
          {visualizationType !== 'gauge' && visualizationType !== 'pie' && (
            <Badge className={cn(
              "text-xs font-medium backdrop-blur-sm border border-white/30 shadow-lg",
              Math.abs(trendPercent) < 1 ? "bg-white/20 text-gray-700 dark:text-gray-300" :
              trend > 0 ? "bg-blue-500/20 text-blue-700 dark:text-blue-300" : "bg-orange-500/20 text-orange-700 dark:text-orange-300"
            )}>
              {Math.abs(trendPercent) < 1 ? (
                <>
                  <TrendingUp className="w-3 h-3 mr-1 rotate-90" />
                  Stable
                </>
              ) : trend > 0 ? (
                <>
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +{trendPercent.toFixed(1)}%
                </>
              ) : (
                <>
                  <TrendingDown className="w-3 h-3 mr-1" />
                  {trendPercent.toFixed(1)}%
                </>
              )}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="relative z-10">
        <div className="h-[400px] w-full">
          {renderVisualization()}
        </div>
        
        {/* Humidity Info */}
        {visualizationType !== 'gauge' && (
          <div className="mt-4 p-3 bg-white/10 dark:bg-gray-800/10 backdrop-blur-sm rounded-xl border border-white/20 dark:border-gray-700/20 shadow-lg">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <span className="text-gray-700 dark:text-gray-300">Range:</span>
                <span className="font-medium text-blue-600 dark:text-blue-400">
                  {Math.min(...data.map(d => d.y)).toFixed(1)}%
                </span>
                <span className="text-gray-500 dark:text-gray-400">to</span>
                <span className="font-medium text-cyan-600 dark:text-cyan-400">
                  {Math.max(...data.map(d => d.y)).toFixed(1)}%
                </span>
              </div>
              <div className="text-gray-700 dark:text-gray-300">
                Avg: {(data.reduce((sum, d) => sum + d.y, 0) / data.length).toFixed(1)}%
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}