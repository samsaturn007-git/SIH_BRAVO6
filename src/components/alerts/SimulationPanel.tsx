import { useState, useEffect } from 'react';
import { Card } from "@/components/ui/card";
import { 
  Play, 
  Square, 
  Activity, 
  AlertTriangle, 
  AlertOctagon,
  TrendingUp,
  Clock,
  Settings,
  Zap
} from "lucide-react";
import { alertSimulator, type SimulationStats, type SimulationConfig } from "@/services/alertSimulation";
import { isN8nSimulationConfigured } from "@/services/n8nIntegration";
import type { Alert } from "@/services/smartAlerts";

interface SimulationPanelProps {
  onNewAlert?: (alert: Alert) => void;
}

export function SimulationPanel({ onNewAlert }: SimulationPanelProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [n8nConfigured, setN8nConfigured] = useState(false);
  const [stats, setStats] = useState<SimulationStats>({
    totalReadings: 0,
    alertsGenerated: 0,
    criticalAlerts: 0,
    warningAlerts: 0,
    startTime: new Date(),
    elapsedTime: 0,
    isRunning: false
  });
  const [showConfig, setShowConfig] = useState(false);
  const [config, setConfig] = useState<SimulationConfig>({
    interval: 3000, // 3 seconds
    sensorTypes: [],
    areas: [],
    enabled: true
  });

  // Available options
  const availableSensorTypes = ['aqi', 'traffic', 'co2', 'temperature', 'parking', 'infrastructure'];
  const availableAreas = [
    'Downtown',
    'North District',
    'South District',
    'East District',
    'West District',
    'Central Park',
    'Industrial Zone',
    'Residential Area'
  ];

  useEffect(() => {
    // Check if n8n is configured
    setN8nConfigured(isN8nSimulationConfigured());
    
    // Register callbacks
    alertSimulator.onAlert((alert) => {
      console.log('New alert from simulation:', alert);
      if (onNewAlert) {
        onNewAlert(alert);
      }
    });

    alertSimulator.onStatsUpdate((newStats) => {
      setStats(newStats);
      setIsRunning(newStats.isRunning);
    });

    // Check if already running
    setIsRunning(alertSimulator.isRunning());
    setStats(alertSimulator.getStats());

    return () => {
      // Cleanup handled by simulator
    };
  }, [onNewAlert]);

  const handleStart = async () => {
    try {
      await alertSimulator.start(config);
      setIsRunning(true);
    } catch (error) {
      console.error('Error starting simulation:', error);
    }
  };

  const handleStop = () => {
    alertSimulator.stop();
    setIsRunning(false);
  };

  const formatElapsedTime = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    }
    return `${seconds}s`;
  };

  const toggleSensorType = (type: string) => {
    setConfig(prev => ({
      ...prev,
      sensorTypes: prev.sensorTypes.includes(type)
        ? prev.sensorTypes.filter(t => t !== type)
        : [...prev.sensorTypes, type]
    }));
  };

  const toggleArea = (area: string) => {
    setConfig(prev => ({
      ...prev,
      areas: prev.areas.includes(area)
        ? prev.areas.filter(a => a !== area)
        : [...prev.areas, area]
    }));
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20 border-2 border-purple-200 dark:border-purple-800">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-600 rounded-lg">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Alert Simulation</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Live monitoring system demonstration
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowConfig(!showConfig)}
          className="p-2 hover:bg-white/50 dark:hover:bg-gray-800/50 rounded-lg transition-colors"
          title="Simulation Settings"
        >
          <Settings className="h-5 w-5" />
        </button>
      </div>

      {/* Configuration Panel */}
      {showConfig && (
        <div className="mb-6 p-4 bg-white/50 dark:bg-gray-800/50 rounded-lg space-y-4">
          <h3 className="font-semibold text-sm">Simulation Configuration</h3>
          
          {/* Interval */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Reading Interval (ms)
            </label>
            <input
              type="number"
              value={config.interval}
              onChange={(e) => setConfig(prev => ({ ...prev, interval: parseInt(e.target.value) }))}
              min={1000}
              max={30000}
              step={1000}
              disabled={isRunning}
              className="mt-1 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 disabled:opacity-50"
            />
          </div>

          {/* Sensor Types */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Sensor Types (empty = all)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {availableSensorTypes.map(type => (
                <button
                  key={type}
                  onClick={() => toggleSensorType(type)}
                  disabled={isRunning}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors disabled:opacity-50 ${
                    config.sensorTypes.includes(type)
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Areas */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Areas (empty = all)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {availableAreas.map(area => (
                <button
                  key={area}
                  onClick={() => toggleArea(area)}
                  disabled={isRunning}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors disabled:opacity-50 ${
                    config.areas.includes(area)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white/60 dark:bg-gray-800/60 rounded-lg p-4">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 mb-1">
            <Activity className="h-4 w-4" />
            <span className="text-xs font-medium">Readings</span>
          </div>
          <p className="text-2xl font-bold">{stats.totalReadings}</p>
        </div>

        <div className="bg-white/60 dark:bg-gray-800/60 rounded-lg p-4">
          <div className="flex items-center gap-2 text-orange-600 mb-1">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-xs font-medium">Alerts</span>
          </div>
          <p className="text-2xl font-bold">{stats.alertsGenerated}</p>
        </div>

        <div className="bg-white/60 dark:bg-gray-800/60 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-600 mb-1">
            <AlertOctagon className="h-4 w-4" />
            <span className="text-xs font-medium">Critical</span>
          </div>
          <p className="text-2xl font-bold">{stats.criticalAlerts}</p>
        </div>

        <div className="bg-white/60 dark:bg-gray-800/60 rounded-lg p-4">
          <div className="flex items-center gap-2 text-yellow-600 mb-1">
            <Clock className="h-4 w-4" />
            <span className="text-xs font-medium">Runtime</span>
          </div>
          <p className="text-lg font-bold">{formatElapsedTime(stats.elapsedTime)}</p>
        </div>
      </div>

      {/* Status and Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
          <span className="text-sm font-medium">
            {isRunning ? 'Simulation Active' : 'Simulation Stopped'}
          </span>
        </div>

        <div className="flex gap-2">
          {!isRunning ? (
            <button
              onClick={handleStart}
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg font-medium transition-all flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Play className="h-4 w-4" />
              Start Simulation
            </button>
          ) : (
            <button
              onClick={handleStop}
              className="px-6 py-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white rounded-lg font-medium transition-all flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Square className="h-4 w-4" />
              Stop Simulation
            </button>
          )}
        </div>
      </div>

      {/* Info Banner */}
      {isRunning && (
        <div className="mt-4 p-3 bg-blue-100 dark:bg-blue-900/30 border border-blue-300 dark:border-blue-700 rounded-lg">
          <div className="flex items-start gap-2">
            <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                Live Monitoring Active
              </p>
              <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                Mock sensors are generating data every {config.interval / 1000} seconds. 
                Alerts with violations will appear in real-time.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* n8n Integration Status */}
      {n8nConfigured && (
        <div className="mt-4 p-3 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 border border-purple-300 dark:border-purple-700 rounded-lg">
          <div className="flex items-start gap-2">
            <Zap className={`h-5 w-5 mt-0.5 ${isRunning ? 'text-yellow-500 animate-pulse' : 'text-purple-600 dark:text-purple-400'}`} />
            <div className="flex-1">
              <p className="text-sm font-medium text-purple-900 dark:text-purple-100 flex items-center gap-2">
                n8n AI Alert Generation
                {isRunning && (
                  <span className="px-2 py-0.5 bg-green-500 text-white text-xs rounded-full animate-pulse">
                    ACTIVE
                  </span>
                )}
              </p>
              <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                {isRunning 
                  ? "n8n workflow is actively generating AI-powered alerts based on sensor data violations. Alerts will appear automatically."
                  : "n8n integration configured. When simulation starts, n8n will generate intelligent alerts with AI recommendations."
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
