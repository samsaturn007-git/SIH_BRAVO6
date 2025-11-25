import React, { useState, useEffect } from 'react';
import { CampusMap3D } from '../3d/CampusMap3D';
import { CampusBlueprint2D } from './CampusBlueprint2D';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ToggleLeft,
  ToggleRight,
  Box,
  Map as MapIcon,
  AlertTriangle,
  Info
} from 'lucide-react';

export function MapView() {
  const [use3DView, setUse3DView] = useState(true);
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    // Check WebGL support
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGLSupported(false);
        setUse3DView(false);
      }
    } catch (e) {
      setWebGLSupported(false);
      setUse3DView(false);
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Header with View Toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Campus Map View
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {use3DView
              ? 'Interactive 3D campus visualization with environmental sensors'
              : 'Dynamic 2.5D isometric view with real-time sensor monitoring and animations'
            }
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Info Button */}
          <button
            onClick={() => setShowInfo(!showInfo)}
            className="flex items-center gap-2 px-3 py-2 bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm border border-white/30 dark:border-gray-700/30 rounded-lg hover:bg-white/30 dark:hover:bg-gray-700/30 transition-all duration-300 shadow-lg"
          >
            <Info className="w-4 h-4" />
            <span className="hidden sm:inline">Info</span>
          </button>

          {/* View Toggle */}
          {webGLSupported && (
            <div className="flex items-center gap-3 p-2 bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm border border-white/30 dark:border-gray-700/30 rounded-lg shadow-lg">
              <div className="flex items-center gap-2">
                <MapIcon className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                <span className="text-sm text-gray-600 dark:text-gray-400">2D</span>
              </div>

              <button
                onClick={() => setUse3DView(!use3DView)}
                className="relative inline-flex items-center transition-all duration-300 hover:scale-110"
              >
                {use3DView ? (
                  <ToggleRight className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                ) : (
                  <ToggleLeft className="w-8 h-8 text-gray-400" />
                )}
              </button>

              <div className="flex items-center gap-2">
                <Box className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-sm text-indigo-600 dark:text-indigo-400">3D</span>
              </div>
            </div>
          )}

          {/* WebGL Not Supported Warning */}
          {!webGLSupported && (
            <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              WebGL Not Supported
            </Badge>
          )}
        </div>
      </div>

      {/* Info Panel */}
      {showInfo && (
        <Card className="p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 animate-in slide-in-from-top duration-300">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
            <div className="space-y-2">
              <h4 className="font-semibold text-blue-900 dark:text-blue-100">
                Map View Options
              </h4>
              <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                <p>
                  <strong>3D Campus View:</strong> Interactive 3D model of Don Bosco Institute of Technology
                  with real-time environmental sensor data visualization and full orbit controls.
                </p>
                <p>
                  <strong>2.5D Isometric View:</strong> Beautiful hybrid visualization combining 2D clarity with 3D depth.
                  Features rotating viewpoint, animated pulsing sensors with glowing effects, drag-to-pan navigation,
                  and detailed sensor readings on click.
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                  💡 Use the toggle above to switch between views. Both views feature real-time data updates!
                </p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Map Content */}
      <div className="relative">
        {use3DView && webGLSupported ? (
          <div className="animate-in fade-in duration-500">
            <CampusMap3D />
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            <CampusBlueprint2D />
          </div>
        )}
      </div>
    </div>
  );
}