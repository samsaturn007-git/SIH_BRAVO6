import React from 'react';
import { ResponsiveLine } from '@nivo/line';
import { ResponsiveBar } from '@nivo/bar';
import { ResponsivePie } from '@nivo/pie';
import { ResponsiveHeatMap } from '@nivo/heatmap';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wind, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from "@/lib/utils";

interface AirQualityDataPoint {
  x: string;
  y: number;
  time?: string;
  pollutants?: {
    pm25?: number;
    pm10?: number;
    no2?: number;
    so2?: number;
    o3?: number;
    co?: number;
  };
}

interface AirQualityVisualizationProps {
  data: AirQualityDataPoint[];
  currentAqi: number;
  previousAqi: number;
  visualizationType: 'line' | 'bar' | 'heatmap' | 'pie' | 'pollutants';
  timeRange: '24h' | 'week' | 'month' | 'year';
  className?: string;
}

const getAqiColor = (aqi: number) => {
  if (aqi <= 50) return '#00E396';    // Good - Green
  if (aqi <= 100) return '#FEB019';   // Moderate - Yellow
  if (aqi <= 150) return '#FF4560';   // Unhealthy for Sensitive - Orange
  if (aqi <= 200) return '#775DD0';   // Unhealthy - Purple
  if (aqi <= 300) return '#FF1010';   // Very Unhealthy - Red
  return '#7A0000';                   // Hazardous - Dark Red
};

const getAqiCategory = (aqi: number): string => {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
};

const getAqiDescription = (aqi: number): string => {
  if (aqi <= 50) return 'Air quality is satisfactory and poses little or no risk';
  if (aqi <= 100) return 'Air quality is acceptable for most people';
  if (aqi <= 150) return 'Sensitive groups may experience minor health effects';
  if (aqi <= 200) return 'Everyone may experience health effects';
  if (aqi <= 300) return 'Health alert: everyone may experience serious effects';
  return 'Health warning: emergency conditions affect everyone';
};

const getAqiIcon = (aqi: number) => {
  if (aqi <= 50) return CheckCircle;
  if (aqi <= 100) return AlertCircle;
  return AlertTriangle;
};

const AirQualityTooltip = ({ point }: any) => {
  const aqi = point.data.y;
  const category = getAqiCategory(aqi);
  const AqiIcon = getAqiIcon(aqi);
  
  return (
    <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md p-4 rounded-xl border border-purple-200/50 dark:border-purple-700/50 shadow-2xl min-w-[250px]">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getAqiColor(aqi) }} />
        <div className="text-sm font-medium text-gray-800 dark:text-white">{point.data.x}</div>
      </div>
      <div className="text-2xl font-bold mb-1" style={{ color: getAqiColor(aqi) }}>
        {aqi} AQI
      </div>
      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-2">
        <AqiIcon className="w-4 h-4" style={{ color: getAqiColor(aqi) }} />
        {category}
      </div>
      <div className="text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
        {getAqiDescription(aqi)}
      </div>
    </div>
  );
};

const AirQualityBarTooltip = ({ data }: any) => {
  const aqi = data.aqi;
  const category = getAqiCategory(aqi);
  const AqiIcon = getAqiIcon(aqi);
  
  return (
    <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md p-4 rounded-xl border border-purple-200/50 dark:border-purple-700/50 shadow-2xl min-w-[250px]">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getAqiColor(aqi) }} />
        <div className="text-sm font-medium text-gray-800 dark:text-white">{data.label}</div>
      </div>
      <div className="text-2xl font-bold mb-1" style={{ color: getAqiColor(aqi) }}>
        {aqi} AQI
      </div>
      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mb-2">
        <AqiIcon className="w-4 h-4" style={{ color: getAqiColor(aqi) }} />
        {category}
      </div>
      <div className="text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
        {getAqiDescription(aqi)}
      </div>
    </div>
  );
};

export function AirQualityVisualization({
  data,
  currentAqi,
  previousAqi,
  visualizationType,
  timeRange,
  className
}: AirQualityVisualizationProps) {
  const trend = currentAqi - previousAqi;
  const trendPercent = previousAqi !== 0 ? (trend / previousAqi) * 100 : 0;
  const CurrentAqiIcon = getAqiIcon(currentAqi);
  
  // Prepare data for different visualization types
  const lineData = [{
    id: 'aqi',
    data: data.map(d => ({ x: d.x, y: d.y }))
  }];

  const barData = data.map(d => ({
    label: d.x,
    aqi: d.y,
    color: getAqiColor(d.y)
  }));

  // Prepare pie chart data for AQI distribution
  const aqiRanges = [
    { id: 'Good', label: 'Good (0-50)', value: 0, color: '#00E396' },
    { id: 'Moderate', label: 'Moderate (51-100)', value: 0, color: '#FEB019' },
    { id: 'Unhealthy for Sensitive', label: 'Unhealthy for Sensitive (101-150)', value: 0, color: '#FF4560' },
    { id: 'Unhealthy', label: 'Unhealthy (151-200)', value: 0, color: '#775DD0' },
    { id: 'Very Unhealthy', label: 'Very Unhealthy (201-300)', value: 0, color: '#FF1010' },
    { id: 'Hazardous', label: 'Hazardous (300+)', value: 0, color: '#7A0000' }
  ];

  data.forEach(d => {
    if (d.y <= 50) aqiRanges[0].value++;
    else if (d.y <= 100) aqiRanges[1].value++;
    else if (d.y <= 150) aqiRanges[2].value++;
    else if (d.y <= 200) aqiRanges[3].value++;
    else if (d.y <= 300) aqiRanges[4].value++;
    else aqiRanges[5].value++;
  });

  const pieData = aqiRanges.filter(range => range.value > 0);

  // Prepare heatmap data for pollutants over time
  const heatmapData = data.slice(0, 12).map((d, index) => ({
    id: d.x,
    data: [
      { x: 'PM2.5', y: d.pollutants?.pm25 || Math.random() * 50 + 10 },
      { x: 'PM10', y: d.pollutants?.pm10 || Math.random() * 80 + 20 },
      { x: 'NO2', y: d.pollutants?.no2 || Math.random() * 60 + 15 },
      { x: 'SO2', y: d.pollutants?.so2 || Math.random() * 40 + 5 },
      { x: 'O3', y: d.pollutants?.o3 || Math.random() * 70 + 25 },
      { x: 'CO', y: d.pollutants?.co || Math.random() * 10 + 1 }
    ]
  }));

  // Prepare pollutants bar chart
  const pollutantsData = [
    { pollutant: 'PM2.5', value: data[data.length - 1]?.pollutants?.pm25 || Math.random() * 50 + 10, unit: 'μg/m³', color: '#FF4560' },
    { pollutant: 'PM10', value: data[data.length - 1]?.pollutants?.pm10 || Math.random() * 80 + 20, unit: 'μg/m³', color: '#FF6B6B' },
    { pollutant: 'NO2', value: data[data.length - 1]?.pollutants?.no2 || Math.random() * 60 + 15, unit: 'μg/m³', color: '#4ECDC4' },
    { pollutant: 'SO2', value: data[data.length - 1]?.pollutants?.so2 || Math.random() * 40 + 5, unit: 'μg/m³', color: '#45B7D1' },
    { pollutant: 'O3', value: data[data.length - 1]?.pollutants?.o3 || Math.random() * 70 + 25, unit: 'μg/m³', color: '#96CEB4' },
    { pollutant: 'CO', value: data[data.length - 1]?.pollutants?.co || Math.random() * 10 + 1, unit: 'mg/m³', color: '#FFEAA7' }
  ];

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
            yScale={{ type: 'linear', min: 0, max: 'auto' }}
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
              legend: 'Air Quality Index (AQI)',
              legendOffset: -50,
              legendPosition: 'middle'
            }}
            colors={['#6C5DD3']}
            pointSize={8}
            pointColor={{ theme: 'background' }}
            pointBorderWidth={2}
            pointBorderColor={{ from: 'serieColor' }}
            enableGridX={false}
            enableGridY={true}
            enableArea={true}
            areaOpacity={0.1}
            tooltip={AirQualityTooltip}
            useMesh={true}
            enableCrosshair={true}
            crosshairType="cross"
            theme={{
              crosshair: {
                line: {
                  stroke: '#6C5DD3',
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
            keys={['aqi']}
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
              legend: 'Air Quality Index (AQI)',
              legendOffset: -50,
              legendPosition: 'middle'
            }}
            tooltip={AirQualityBarTooltip}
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

      case 'heatmap':
        return (
          <ResponsiveHeatMap
            data={heatmapData}
            margin={{ top: 60, right: 90, bottom: 60, left: 90 }}
            valueFormat=">-.2f"
            axisTop={{
              tickSize: 5,
              tickPadding: 5,
              tickRotation: -90,
              legend: '',
              legendOffset: 46
            }}
            axisRight={{
              tickSize: 5,
              tickPadding: 5,
              tickRotation: 0,
              legend: 'Concentration',
              legendPosition: 'middle',
              legendOffset: 70
            }}
            axisLeft={{
              tickSize: 5,
              tickPadding: 5,
              tickRotation: 0,
              legend: 'Time Period',
              legendPosition: 'middle',
              legendOffset: -72
            }}
            colors={{
              type: 'diverging',
              scheme: 'red_yellow_blue',
              divergeAt: 0.5,
              minValue: 0,
              maxValue: 100
            }}
            emptyColor="#555555"
            animate={true}
            motionConfig="gentle"
          />
        );

      case 'pollutants':
        return (
          <ResponsiveBar
            data={pollutantsData}
            keys={['value']}
            indexBy="pollutant"
            margin={{ top: 20, right: 130, bottom: 50, left: 60 }}
            padding={0.3}
            colors={({ data }) => data.color}
            axisBottom={{
              tickSize: 5,
              tickPadding: 5,
              tickRotation: 0,
              legend: 'Pollutants',
              legendPosition: 'middle',
              legendOffset: 32
            }}
            axisLeft={{
              tickSize: 5,
              tickPadding: 5,
              tickRotation: 0,
              legend: 'Concentration',
              legendPosition: 'middle',
              legendOffset: -40
            }}
            labelSkipWidth={12}
            labelSkipHeight={12}
            labelTextColor={{ from: 'color', modifiers: [['darker', 1.6]] }}
            animate={true}
            motionConfig="gentle"
            tooltip={({ data }) => (
              <div className="bg-gray-900/90 backdrop-blur-sm p-3 rounded-lg border border-gray-700 shadow-xl">
                <div className="text-sm font-medium text-white">{data.pollutant}</div>
                <div className="text-lg font-bold mt-1" style={{ color: data.color }}>
                  {data.value.toFixed(1)} {data.unit}
                </div>
              </div>
            )}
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
        <div className="absolute inset-0 bg-gradient-to-br from-purple-400/30 via-indigo-500/20 to-blue-500/30" />
        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-radial from-purple-300/30 to-transparent rounded-full blur-2xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-radial from-indigo-400/20 to-transparent rounded-full blur-xl" />
      </div>
      
      <CardHeader className="pb-4 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm border border-white/30 dark:border-gray-700/30 text-purple-600 dark:text-purple-400 shadow-lg">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
                Air Quality {visualizationType === 'pie' ? 'Distribution' : 
                           visualizationType === 'heatmap' ? 'Pollutant Heatmap' :
                           visualizationType === 'pollutants' ? 'Current Pollutants' : 'Trends'}
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: getAqiColor(currentAqi) }}
                />
                <span className="text-sm text-gray-500">
                  Current: {currentAqi} AQI ({getAqiCategory(currentAqi)})
                </span>
                <CurrentAqiIcon className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
          
          {/* Trend Badge */}
          {visualizationType !== 'heatmap' && visualizationType !== 'pie' && visualizationType !== 'pollutants' && (
            <Badge className={cn(
              "text-xs font-medium backdrop-blur-sm border border-white/30 shadow-lg",
              Math.abs(trendPercent) < 1 ? "bg-white/20 text-gray-700 dark:text-gray-300" :
              trend > 0 ? "bg-red-500/20 text-red-700 dark:text-red-300" : "bg-green-500/20 text-green-700 dark:text-green-300"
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
        
        {/* AQI Info */}
        {visualizationType !== 'heatmap' && visualizationType !== 'pollutants' && (
          <div className="mt-4 p-3 bg-white/10 dark:bg-gray-800/10 backdrop-blur-sm rounded-xl border border-white/20 dark:border-gray-700/20 shadow-lg">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <span className="text-gray-700 dark:text-gray-300">Range:</span>
                <span className="font-medium" style={{ color: getAqiColor(Math.min(...data.map(d => d.y))) }}>
                  {Math.min(...data.map(d => d.y))} AQI
                </span>
                <span className="text-gray-500 dark:text-gray-400">to</span>
                <span className="font-medium" style={{ color: getAqiColor(Math.max(...data.map(d => d.y))) }}>
                  {Math.max(...data.map(d => d.y))} AQI
                </span>
              </div>
              <div className="text-gray-700 dark:text-gray-300">
                Avg: {Math.round(data.reduce((sum, d) => sum + d.y, 0) / data.length)} AQI
              </div>
            </div>
          </div>
        )}

        {/* Health Advisory */}
        <div className="mt-4 p-3 bg-white/10 dark:bg-gray-800/10 backdrop-blur-sm rounded-xl border border-white/20 dark:border-gray-700/20 shadow-lg" style={{ 
          borderLeft: `4px solid ${getAqiColor(currentAqi)}`
        }}>
          <div className="flex items-start gap-2">
            <CurrentAqiIcon className="w-4 h-4 mt-0.5" style={{ color: getAqiColor(currentAqi) }} />
            <div>
              <div className="text-sm font-medium" style={{ color: getAqiColor(currentAqi) }}>
                Health Advisory
              </div>
              <div className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                {getAqiDescription(currentAqi)}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}