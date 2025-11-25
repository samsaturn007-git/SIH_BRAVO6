import React from 'react';
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { 
  BarChart3, 
  LineChart, 
  PieChart, 
  Activity, 
  Gauge,
  Grid3X3,
  Zap
} from 'lucide-react';

interface VisualizationControlsProps {
  visualizationType: string;
  onVisualizationChange: (type: string) => void;
  availableTypes: Array<{
    id: string;
    label: string;
    icon: React.ReactNode;
    description?: string;
  }>;
  className?: string;
}

const defaultVisualizationTypes = {
  line: { icon: <LineChart className="w-4 h-4" />, label: 'Line Chart' },
  bar: { icon: <BarChart3 className="w-4 h-4" />, label: 'Bar Chart' },
  area: { icon: <Activity className="w-4 h-4" />, label: 'Area Chart' },
  pie: { icon: <PieChart className="w-4 h-4" />, label: 'Pie Chart' },
  gauge: { icon: <Gauge className="w-4 h-4" />, label: 'Gauge' },
  heatmap: { icon: <Grid3X3 className="w-4 h-4" />, label: 'Heatmap' },
  pollutants: { icon: <Zap className="w-4 h-4" />, label: 'Pollutants' }
};

export function VisualizationControls({
  visualizationType,
  onVisualizationChange,
  availableTypes,
  className
}: VisualizationControlsProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {availableTypes.map((type) => {
        const isActive = visualizationType === type.id;
        const defaultType = defaultVisualizationTypes[type.id as keyof typeof defaultVisualizationTypes];
        
        return (
          <button
            key={type.id}
            onClick={() => onVisualizationChange(type.id)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300",
              "backdrop-blur-sm border shadow-lg hover:shadow-xl hover:scale-105",
              isActive
                ? "bg-gradient-to-r from-[#6C5DD3] to-[#8B7ED8] text-white border-white/30 shadow-lg"
                : "bg-white/20 dark:bg-gray-800/20 text-gray-700 dark:text-gray-300 border-white/20 dark:border-gray-700/20 hover:bg-white/30 dark:hover:bg-gray-700/30"
            )}
            title={type.description}
          >
            {type.icon || defaultType?.icon}
            <span className="hidden sm:inline">
              {type.label || defaultType?.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// Predefined visualization type sets for different metrics
export const temperatureVisualizationTypes = [
  {
    id: 'line',
    label: 'Line Chart',
    icon: <LineChart className="w-4 h-4" />,
    description: 'Show temperature trends over time'
  },
  {
    id: 'bar',
    label: 'Bar Chart',
    icon: <BarChart3 className="w-4 h-4" />,
    description: 'Compare temperature values'
  },
  {
    id: 'area',
    label: 'Area Chart',
    icon: <Activity className="w-4 h-4" />,
    description: 'Filled area showing temperature range'
  }
];

export const humidityVisualizationTypes = [
  {
    id: 'line',
    label: 'Line Chart',
    icon: <LineChart className="w-4 h-4" />,
    description: 'Show humidity trends over time'
  },
  {
    id: 'bar',
    label: 'Bar Chart',
    icon: <BarChart3 className="w-4 h-4" />,
    description: 'Compare humidity values'
  },
  {
    id: 'gauge',
    label: 'Gauge',
    icon: <Gauge className="w-4 h-4" />,
    description: 'Current humidity level gauge'
  },
  {
    id: 'pie',
    label: 'Distribution',
    icon: <PieChart className="w-4 h-4" />,
    description: 'Humidity range distribution'
  }
];

export const airQualityVisualizationTypes = [
  {
    id: 'line',
    label: 'Line Chart',
    icon: <LineChart className="w-4 h-4" />,
    description: 'Show AQI trends over time'
  },
  {
    id: 'bar',
    label: 'Bar Chart',
    icon: <BarChart3 className="w-4 h-4" />,
    description: 'Compare AQI values'
  },
  {
    id: 'pie',
    label: 'Distribution',
    icon: <PieChart className="w-4 h-4" />,
    description: 'AQI category distribution'
  },
  {
    id: 'heatmap',
    label: 'Pollutant Heatmap',
    icon: <Grid3X3 className="w-4 h-4" />,
    description: 'Pollutant concentration heatmap'
  },
  {
    id: 'pollutants',
    label: 'Current Pollutants',
    icon: <Zap className="w-4 h-4" />,
    description: 'Individual pollutant levels'
  }
];