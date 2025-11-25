import React from 'react';
import { ResponsiveLine } from '@nivo/line';
import { ResponsiveBar } from '@nivo/bar';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Thermometer, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from "@/lib/utils";

interface TemperatureDataPoint {
  x: string;
  y: number;
  time?: string;
  category?: 'cold' | 'cool' | 'mild' | 'warm' | 'hot';
}

interface TemperatureVisualizationProps {
  data: TemperatureDataPoint[];
  currentTemp: number;
  previousTemp: number;
  visualizationType: 'line' | 'bar' | 'area';
  timeRange: '24h' | 'week' | 'month' | 'year';
  className?: string;
}

const getTemperatureColor = (temp: number) => {
  if (temp <= 10) return '#3B82F6'; // Blue - Cold
  if (temp <= 20) return '#06B6D4'; // Cyan - Cool  
  if (temp <= 25) return '#10B981'; // Green - Mild
  if (temp <= 30) return '#F59E0B'; // Amber - Warm
  return '#EF4444'; // Red - Hot
};

const getTemperatureCategory = (temp: number): string => {
  if (temp <= 10) return 'Cold';
  if (temp <= 20) return 'Cool';
  if (temp <= 25) return 'Mild';
  if (temp <= 30) return 'Warm';
  return 'Hot';
};

const TemperatureTooltip = ({ point }: any) => {
  const temp = point.data.y;
  const category = getTemperatureCategory(temp);
  
  return (
    <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md p-4 rounded-xl border border-orange-200/50 dark:border-orange-700/50 shadow-2xl min-w-[200px]">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getTemperatureColor(temp) }} />
        <div className="text-sm font-medium text-gray-800 dark:text-white">{point.data.x}</div>
      </div>
      <div className="text-2xl font-bold mb-1" style={{ color: getTemperatureColor(temp) }}>
        {temp.toFixed(1)}°C
      </div>
      <div className="text-sm text-gray-600 dark:text-gray-300 mb-1">{category}</div>
      <div className="text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
        {temp > 25 ? '🔥 Above comfortable range' : 
         temp < 15 ? '❄️ Below comfortable range' : 
         '✅ Comfortable temperature'}
      </div>
    </div>
  );
};

const TemperatureBarTooltip = ({ data }: any) => {
  const temp = data.temperature;
  const category = getTemperatureCategory(temp);
  
  return (
    <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md p-4 rounded-xl border border-orange-200/50 dark:border-orange-700/50 shadow-2xl min-w-[200px]">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getTemperatureColor(temp) }} />
        <div className="text-sm font-medium text-gray-800 dark:text-white">{data.label}</div>
      </div>
      <div className="text-2xl font-bold mb-1" style={{ color: getTemperatureColor(temp) }}>
        {temp.toFixed(1)}°C
      </div>
      <div className="text-sm text-gray-600 dark:text-gray-300 mb-1">{category}</div>
      <div className="text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
        {temp > 25 ? '🔥 Above comfortable range' : 
         temp < 15 ? '❄️ Below comfortable range' : 
         '✅ Comfortable temperature'}
      </div>
    </div>
  );
};

export function TemperatureVisualization({
  data,
  currentTemp,
  previousTemp,
  visualizationType,
  timeRange,
  className
}: TemperatureVisualizationProps) {
  const trend = currentTemp - previousTemp;
  const trendPercent = previousTemp !== 0 ? (trend / previousTemp) * 100 : 0;
  
  // Prepare data for different visualization types
  const lineData = [{
    id: 'temperature',
    data: data.map(d => ({ x: d.x, y: d.y }))
  }];

  const barData = data.map(d => ({
    label: d.x,
    temperature: d.y,
    color: getTemperatureColor(d.y)
  }));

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
            yScale={{ type: 'linear', min: 'auto', max: 'auto' }}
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
              legend: 'Temperature (°C)',
              legendOffset: -50,
              legendPosition: 'middle'
            }}
            colors={['#F59E0B']}
            pointSize={6}
            pointColor={{ theme: 'background' }}
            pointBorderWidth={2}
            pointBorderColor={{ from: 'serieColor' }}
            enableGridX={false}
            enableGridY={true}
            enableArea={true}
            areaOpacity={0.1}
            tooltip={TemperatureTooltip}
            useMesh={true}
            enableCrosshair={true}
            crosshairType="cross"
            theme={{
              crosshair: {
                line: {
                  stroke: '#F59E0B',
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
            keys={['temperature']}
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
              legend: 'Temperature (°C)',
              legendOffset: -50,
              legendPosition: 'middle'
            }}
            tooltip={TemperatureBarTooltip}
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

      case 'area':
        return (
          <ResponsiveLine
            {...commonProps}
            data={lineData}
            xScale={{ type: 'point' }}
            yScale={{ type: 'linear', min: 'auto', max: 'auto' }}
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
              legend: 'Temperature (°C)',
              legendOffset: -50,
              legendPosition: 'middle'
            }}
            colors={['#F59E0B']}
            enablePoints={false}
            enableGridX={false}
            enableGridY={true}
            enableArea={true}
            areaOpacity={0.3}
            areaBaselineValue={0}
            tooltip={TemperatureTooltip}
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
        <div className="absolute inset-0 bg-gradient-to-br from-orange-400/30 via-red-500/20 to-yellow-500/30" />
        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-radial from-orange-300/30 to-transparent rounded-full blur-2xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-radial from-red-400/20 to-transparent rounded-full blur-xl" />
      </div>
      
      <CardHeader className="pb-4 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm border border-white/30 dark:border-gray-700/30 text-orange-600 dark:text-orange-400 shadow-lg">
              <Thermometer className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
                Temperature Trends
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: getTemperatureColor(currentTemp) }}
                />
                <span className="text-sm text-gray-500">
                  Current: {currentTemp.toFixed(1)}°C ({getTemperatureCategory(currentTemp)})
                </span>
              </div>
            </div>
          </div>
          
          {/* Trend Badge */}
          <Badge className={cn(
            "text-xs font-medium backdrop-blur-sm border border-white/30 shadow-lg",
            Math.abs(trendPercent) < 1 ? "bg-white/20 text-gray-700 dark:text-gray-300" :
            trend > 0 ? "bg-red-500/20 text-red-700 dark:text-red-300" : "bg-blue-500/20 text-blue-700 dark:text-blue-300"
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
        </div>
      </CardHeader>

      <CardContent className="relative z-10">
        <div className="h-[400px] w-full">
          {renderVisualization()}
        </div>
        
        {/* Temperature Range Info */}
        <div className="mt-4 p-3 bg-white/10 dark:bg-gray-800/10 backdrop-blur-sm rounded-xl border border-white/20 dark:border-gray-700/20 shadow-lg">
          <div className="flex justify-between items-center text-sm">
            <div className="flex items-center gap-2">
              <span className="text-gray-700 dark:text-gray-300">Range:</span>
              <span className="font-medium text-blue-600 dark:text-blue-400">
                {Math.min(...data.map(d => d.y)).toFixed(1)}°C
              </span>
              <span className="text-gray-500 dark:text-gray-400">to</span>
              <span className="font-medium text-red-600 dark:text-red-400">
                {Math.max(...data.map(d => d.y)).toFixed(1)}°C
              </span>
            </div>
            <div className="text-gray-700 dark:text-gray-300">
              Avg: {(data.reduce((sum, d) => sum + d.y, 0) / data.length).toFixed(1)}°C
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}