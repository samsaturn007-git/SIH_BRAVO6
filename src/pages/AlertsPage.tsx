import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card } from "@/components/ui/card";
import { 
  AlertTriangle, 
  AlertCircle, 
  AlertOctagon, 
  CheckCircle, 
  Eye, 
  Download, 
  X, 
  RefreshCw,
  Clock,
  TrendingUp,
  MapPin,
  Activity,
  Filter,
  Map
} from "lucide-react";
import type { RealtimeChannel } from '@supabase/supabase-js';
import {
  getAlerts,
  getAlertStats,
  getAlertAreas,
  getAlertCategories,
  acknowledgeAlert,
  resolveAlert,
  subscribeToAlerts,
  unsubscribeFromAlerts,
  exportAlertsToJSON,
  type Alert,
  type AlertStats,
  type AlertFilters
} from "@/services/smartAlerts";
import { SimulationPanel } from "@/components/alerts/SimulationPanel";
import { AlertNotificationManager } from "@/components/alerts/AlertToast";
import { 
  filterAlertsByCampusLocations,
  getSensorsWithAlerts,
  getCampusAlertStats,
  enrichAlertWithSensorData
} from "@/utils/sensorLocationMapper";
import { SENSOR_LOCATIONS } from "@/components/3d/CampusModel";

// Severity configuration
const getSeverityConfig = (type: string) => {
  switch (type) {
    case 'critical':
      return { 
        label: 'Critical', 
        color: 'red', 
        bgColor: 'bg-red-100',
        textColor: 'text-red-600',
        borderColor: 'border-red-200',
        icon: AlertOctagon 
      };
    case 'warning':
      return { 
        label: 'Warning', 
        color: 'orange', 
        bgColor: 'bg-orange-100',
        textColor: 'text-orange-600',
        borderColor: 'border-orange-200',
        icon: AlertTriangle 
      };
    case 'info':
      return { 
        label: 'Info', 
        color: 'green', 
        bgColor: 'bg-green-100',
        textColor: 'text-green-600',
        borderColor: 'border-green-200',
        icon: AlertCircle 
      };
    default:
      return { 
        label: 'Unknown', 
        color: 'gray', 
        bgColor: 'bg-gray-100',
        textColor: 'text-gray-600',
        borderColor: 'border-gray-200',
        icon: AlertCircle 
      };
  }
};

// Status badge colors
const getStatusColor = (status: string) => {
  switch (status) {
    case 'active':
      return 'text-red-600 bg-red-50 border-red-200';
    case 'acknowledged':
      return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    case 'resolved':
      return 'text-green-600 bg-green-50 border-green-200';
    case 'expired':
      return 'text-gray-600 bg-gray-50 border-gray-200';
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200';
  }
};

// Format timestamp to relative time
const formatRelativeTime = (timestamp: string): string => {
  const now = new Date();
  const then = new Date(timestamp);
  const diffInSeconds = Math.floor((now.getTime() - then.getTime()) / 1000);

  if (diffInSeconds < 60) return `${diffInSeconds} second${diffInSeconds !== 1 ? 's' : ''} ago`;
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays} day${diffInDays !== 1 ? 's' : ''} ago`;
};

export function AlertsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState<AlertStats | null>(null);
  const [areas, setAreas] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [realtimeChannel, setRealtimeChannel] = useState<RealtimeChannel | null>(null);
  
  // Map-based filtering
  const [showOnlyMapLocations, setShowOnlyMapLocations] = useState(true);
  const [campusStats, setCampusStats] = useState<ReturnType<typeof getCampusAlertStats> | null>(null);

  // Filters
  const [selectedType, setSelectedType] = useState(() => {
    const typeParam = searchParams.get('type');
    return typeParam ? typeParam : 'all';
  });
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState(() => {
    const categoryParam = searchParams.get('category');
    return categoryParam ? categoryParam.charAt(0).toUpperCase() + categoryParam.slice(1) : 'All';
  });
  const [selectedArea, setSelectedArea] = useState('All');

  // Fetch alerts with filters
  const fetchAlerts = useCallback(async () => {
    setIsLoading(true);
    
    const filters: AlertFilters = {
      type: selectedType as any,
      status: selectedStatus as any,
      category: selectedCategory !== 'All' ? selectedCategory : undefined,
      area: selectedArea !== 'All' ? selectedArea : undefined
    };

    const { data, error } = await getAlerts(filters);
    
    if (error) {
      console.error('Error fetching alerts:', error);
      setAlerts([]);
      setFilteredAlerts([]);
    } else {
      const allAlerts = data || [];
      setAlerts(allAlerts);
      
      // Filter alerts based on map sensor locations
      if (showOnlyMapLocations) {
        const campusAlerts = filterAlertsByCampusLocations(allAlerts);
        setFilteredAlerts(campusAlerts);
        
        // Update campus-specific stats
        const campusStatsData = getCampusAlertStats(allAlerts);
        setCampusStats(campusStatsData);
      } else {
        setFilteredAlerts(allAlerts);
        setCampusStats(null);
      }
    }
    
    setIsLoading(false);
  }, [selectedType, selectedStatus, selectedCategory, selectedArea, showOnlyMapLocations]);

  // Fetch statistics
  const fetchStats = useCallback(async () => {
    const { data, error } = await getAlertStats();
    if (error) {
      console.error('Error fetching stats:', error);
    } else {
      setStats(data);
    }
  }, []);

  // Fetch filter options
  const fetchFilterOptions = useCallback(async () => {
    const [areasResult, categoriesResult] = await Promise.all([
      getAlertAreas(),
      getAlertCategories()
    ]);

    if (areasResult.data) setAreas(areasResult.data);
    if (categoriesResult.data) setCategories(categoriesResult.data);
  }, []);

  // Initialize data
  useEffect(() => {
    fetchAlerts();
    fetchStats();
    fetchFilterOptions();
  }, [fetchAlerts, fetchStats, fetchFilterOptions]);

  // Setup real-time subscriptions
  useEffect(() => {
    const channel = subscribeToAlerts((payload) => {
      console.log('Real-time alert update:', payload);
      
      // Refresh alerts and stats on any change
      fetchAlerts();
      fetchStats();
    });

    setRealtimeChannel(channel);

    return () => {
      if (channel) {
        unsubscribeFromAlerts(channel);
      }
    };
  }, [fetchAlerts, fetchStats]);

  // Update URL when filters change
  useEffect(() => {
    if (selectedType !== 'all') {
      searchParams.set('type', selectedType);
    } else {
      searchParams.delete('type');
    }

    if (selectedCategory !== 'All') {
      searchParams.set('category', selectedCategory.toLowerCase());
    } else {
      searchParams.delete('category');
    }

    setSearchParams(searchParams, { replace: true });
  }, [selectedType, selectedCategory, searchParams, setSearchParams]);

  // Alert actions
  const handleAcknowledge = async (alertId: string) => {
    const { error } = await acknowledgeAlert(alertId);
    if (error) {
      console.error('Error acknowledging alert:', error);
    } else {
      fetchAlerts();
      fetchStats();
    }
  };

  const handleResolve = async (alertId: string) => {
    const { error } = await resolveAlert(alertId);
    if (error) {
      console.error('Error resolving alert:', error);
    } else {
      fetchAlerts();
      fetchStats();
    }
  };

  const handleViewDetails = (alert: Alert) => {
    setSelectedAlert(alert);
    setShowDetailModal(true);
  };

  const handleExport = () => {
    exportAlertsToJSON(alerts);
  };

  const handleRefresh = () => {
    fetchAlerts();
    fetchStats();
    fetchFilterOptions();
  };

  // Filter options
  const typeOptions = ['all', 'critical', 'warning', 'info'];
  const statusOptions = ['all', 'active', 'acknowledged', 'resolved'];

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
      {/* Alert Toast Notifications */}
      <AlertNotificationManager alerts={alerts} />
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold">Smart AI Alert System</h1>
          {isLoading && (
            <RefreshCw className="h-5 w-5 animate-spin text-blue-500" />
          )}
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-md text-xs sm:text-sm transition-colors flex items-center gap-2 justify-center"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleExport}
            className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-xs sm:text-sm transition-colors flex items-center gap-2 justify-center"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      {/* Description */}
      <Card className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-blue-200 dark:border-blue-800">
        <div className="flex items-start gap-3">
          <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
              AI-Powered Alert Management
            </h3>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              Real-time monitoring with intelligent threshold detection powered by n8n workflows. 
              AI analyzes sensor data and generates detailed reports with actionable recommendations.
            </p>
            {showOnlyMapLocations && campusStats && (
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 rounded-full text-blue-800 dark:text-blue-200">
                  📍 {campusStats.affectedSensors} / {campusStats.totalSensors} campus sensors with alerts
                </span>
                <span className="px-2 py-1 bg-green-100 dark:bg-green-900 rounded-full text-green-800 dark:text-green-200">
                  ✅ Filtered by map locations
                </span>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Map Filter Toggle */}
      <Card className="p-4 bg-gradient-to-r from-indigo-50 to-cyan-50 dark:from-indigo-950 dark:to-cyan-950 border-indigo-200 dark:border-indigo-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Map className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <h4 className="font-semibold text-indigo-900 dark:text-indigo-100">
                Campus Map Integration
              </h4>
              <p className="text-sm text-indigo-700 dark:text-indigo-300">
                {showOnlyMapLocations 
                  ? 'Showing only alerts from campus sensor locations (2D/3D map nodes)'
                  : 'Showing all alerts including external sources'
                }
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowOnlyMapLocations(!showOnlyMapLocations)}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
              showOnlyMapLocations
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg'
                : 'bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
            }`}
          >
            <Filter className="h-4 w-4" />
            {showOnlyMapLocations ? 'Campus Only' : 'All Locations'}
          </button>
        </div>
      </Card>

      {/* Simulation Panel */}
      <SimulationPanel onNewAlert={(alert) => {
        console.log('New alert received:', alert);
        // Refresh alerts to show the new one
        fetchAlerts();
        fetchStats();
      }} />

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="px-3 py-2 bg-white dark:bg-black text-gray-900 dark:text-white border border-gray-300 dark:border-gray-800 rounded-md text-sm hover:border-gray-400 dark:hover:border-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
        >
          <option value="all">All Severities</option>
          {typeOptions.filter(t => t !== 'all').map(type => (
            <option key={type} value={type}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 bg-white dark:bg-black text-gray-900 dark:text-white border border-gray-300 dark:border-gray-800 rounded-md text-sm hover:border-gray-400 dark:hover:border-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
        >
          <option value="all">All Statuses</option>
          {statusOptions.filter(s => s !== 'all').map(status => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 bg-white dark:bg-black text-gray-900 dark:text-white border border-gray-300 dark:border-gray-800 rounded-md text-sm hover:border-gray-400 dark:hover:border-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
        >
          <option value="All">All Categories</option>
          {categories.map(category => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={selectedArea}
          onChange={(e) => setSelectedArea(e.target.value)}
          className="px-3 py-2 bg-white dark:bg-black text-gray-900 dark:text-white border border-gray-300 dark:border-gray-800 rounded-md text-sm hover:border-gray-400 dark:hover:border-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
        >
          <option value="All">All Areas</option>
          {areas.map(area => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-500" />
            Active Alerts
          </h3>
          <div className="text-3xl font-bold">{stats?.active_alerts || 0}</div>
          <div className="mt-2 text-sm text-gray-500">
            Currently monitoring
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
            <AlertOctagon className="h-5 w-5 text-red-500" />
            Critical Issues
          </h3>
          <div className="text-3xl font-bold text-red-500">
            {stats?.critical_alerts || 0}
          </div>
          <div className="mt-2 text-sm text-gray-500">Requiring immediate action</div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-purple-500" />
            Areas Affected
          </h3>
          <div className="text-3xl font-bold">
            {stats?.affected_areas || 0}
          </div>
          <div className="mt-2 text-sm text-gray-500">Distinct locations</div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            Resolved
          </h3>
          <div className="text-3xl font-bold text-green-500">
            {stats?.resolved_alerts || 0}
          </div>
          <div className="mt-2 text-sm text-gray-500">Successfully handled</div>
        </Card>
      </div>

      {/* Filter Summary */}
      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
        <span>Showing {filteredAlerts.length} alert{filteredAlerts.length !== 1 ? 's' : ''}</span>
        {alerts.length !== filteredAlerts.length && (
          <>
            <span>•</span>
            <span className="text-indigo-600 dark:text-indigo-400">
              ({alerts.length - filteredAlerts.length} filtered out from non-campus locations)
            </span>
          </>
        )}
        {(selectedType !== 'all' || selectedStatus !== 'all' || selectedCategory !== 'All' || selectedArea !== 'All') && (
          <>
            <span>•</span>
            <span>Filtered by:</span>
            {selectedType !== 'all' && (
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                {selectedType}
              </span>
            )}
            {selectedStatus !== 'all' && (
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                {selectedStatus}
              </span>
            )}
            {selectedCategory !== 'All' && (
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                {selectedCategory}
              </span>
            )}
            {selectedArea !== 'All' && (
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                {selectedArea}
              </span>
            )}
          </>
        )}
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {isLoading ? (
          <Card className="p-8 text-center">
            <RefreshCw className="h-12 w-12 mx-auto mb-4 animate-spin text-blue-500" />
            <p className="text-gray-600 dark:text-gray-400">Loading alerts...</p>
          </Card>
        ) : filteredAlerts.length === 0 ? (
          <Card className="p-8 text-center">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50 text-gray-400" />
            <h3 className="text-lg font-medium mb-2">No alerts found</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {showOnlyMapLocations && alerts.length > 0
                ? `All ${alerts.length} alert(s) are from non-campus locations. Toggle "All Locations" to see them.`
                : 'Try adjusting your filters or wait for new alerts to be generated by the AI system.'
              }
            </p>
            {showOnlyMapLocations && (
              <button
                onClick={() => setShowOnlyMapLocations(false)}
                className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Show All Locations
              </button>
            )}
          </Card>
        ) : (
          filteredAlerts.map((alert) => {
            const severity = getSeverityConfig(alert.alert_type);
            const Icon = severity.icon;
            const statusColor = getStatusColor(alert.status);
            const enrichedAlert = enrichAlertWithSensorData(alert);

            return (
              <Card
                key={alert.id}
                className={`p-3 sm:p-4 transition-all duration-200 hover:shadow-lg ${
                  alert.status === 'resolved' ? 'opacity-75 border-green-200' :
                  alert.status === 'acknowledged' ? 'border-yellow-200' : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
                  <div className={`p-2 rounded-lg ${severity.bgColor} self-start relative`}>
                    <Icon className={`h-4 sm:h-5 w-4 sm:w-5 ${severity.textColor}`} />
                    {alert.status === 'resolved' && (
                      <CheckCircle className="h-3 w-3 text-green-600 absolute -top-1 -right-1 bg-white rounded-full" />
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="text-sm sm:text-base font-medium">{alert.title}</h3>
                          <span className={`text-xs px-2 py-1 rounded-full border ${statusColor}`}>
                            {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded-full ${severity.bgColor} ${severity.textColor}`}>
                            {severity.label}
                          </span>
                          {enrichedAlert.sensor && (
                            <span className="text-xs px-2 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                              📍 {enrichedAlert.sensor.name}
                            </span>
                          )}
                        </div>

                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {alert.description}
                        </p>

                        {alert.ai_analysis && (
                          <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-md">
                            <p className="text-xs text-blue-900 dark:text-blue-100">
                              <strong>AI Analysis:</strong> {alert.ai_analysis}
                            </p>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatRelativeTime(alert.created_at)}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {alert.area}
                          </div>
                          <span className={`px-2 py-1 rounded-full ${severity.bgColor} ${severity.textColor}`}>
                            {alert.category}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 self-start">
                        <button
                          onClick={() => handleViewDetails(alert)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {alert.status === 'active' && (
                          <>
                            <button
                              onClick={() => handleAcknowledge(alert.id)}
                              className="p-2 text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                              title="Acknowledge"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleResolve(alert.id)}
                              className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Resolve"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        {alert.status === 'acknowledged' && (
                          <button
                            onClick={() => handleResolve(alert.id)}
                            className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Resolve"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Alert Detail Modal */}
      {showDetailModal && selectedAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Alert Details</h2>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Basic Info Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Alert ID</label>
                    <p className="text-sm font-mono">{selectedAlert.id.slice(0, 8)}...</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Severity</label>
                    <p className="text-sm capitalize">{selectedAlert.alert_type}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Category</label>
                    <p className="text-sm">{selectedAlert.category}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Status</label>
                    <p className="text-sm capitalize">{selectedAlert.status}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Area</label>
                    <p className="text-sm">{selectedAlert.area}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Source</label>
                    <p className="text-sm">{selectedAlert.source || 'N/A'}</p>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="text-sm font-medium text-gray-500">Title</label>
                  <p className="text-lg font-medium">{selectedAlert.title}</p>
                </div>

                {/* Description */}
                <div>
                  <label className="text-sm font-medium text-gray-500">Description</label>
                  <p className="text-sm">{selectedAlert.description}</p>
                </div>

                {/* AI Analysis */}
                {selectedAlert.ai_analysis && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">AI Analysis</label>
                    <div className="mt-1 p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <p className="text-sm">{selectedAlert.ai_analysis}</p>
                    </div>
                  </div>
                )}

                {/* Recommendations */}
                {selectedAlert.recommendations && selectedAlert.recommendations.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">AI Recommendations</label>
                    <ul className="mt-1 space-y-2">
                      {selectedAlert.recommendations.map((rec: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Sensor Data */}
                {selectedAlert.sensor_value !== null && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Sensor Reading</label>
                    <p className="text-sm">
                      <strong>Value:</strong> {selectedAlert.sensor_value} 
                      {selectedAlert.metadata?.unit && ` ${selectedAlert.metadata.unit}`}
                      {selectedAlert.threshold_value && (
                        <> | <strong>Threshold:</strong> {selectedAlert.threshold_value}</>
                      )}
                    </p>
                  </div>
                )}

                {/* Timestamps */}
                <div>
                  <label className="text-sm font-medium text-gray-500">Timeline</label>
                  <div className="text-sm space-y-1">
                    <p><strong>Created:</strong> {new Date(selectedAlert.created_at).toLocaleString()}</p>
                    {selectedAlert.acknowledged_at && (
                      <p><strong>Acknowledged:</strong> {new Date(selectedAlert.acknowledged_at).toLocaleString()}</p>
                    )}
                    {selectedAlert.resolved_at && (
                      <p><strong>Resolved:</strong> {new Date(selectedAlert.resolved_at).toLocaleString()}</p>
                    )}
                    {selectedAlert.expires_at && (
                      <p><strong>Expires:</strong> {new Date(selectedAlert.expires_at).toLocaleString()}</p>
                    )}
                  </div>
                </div>

                {/* Metadata */}
                {selectedAlert.metadata && Object.keys(selectedAlert.metadata).length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Additional Data</label>
                    <div className="bg-gray-100 dark:bg-gray-700 rounded p-3 text-sm">
                      <pre className="whitespace-pre-wrap text-xs">
                        {JSON.stringify(selectedAlert.metadata, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t">
                  {selectedAlert.status === 'active' && (
                    <>
                      <button
                        onClick={() => {
                          handleAcknowledge(selectedAlert.id);
                          setShowDetailModal(false);
                        }}
                        className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors"
                      >
                        Acknowledge
                      </button>
                      <button
                        onClick={() => {
                          handleResolve(selectedAlert.id);
                          setShowDetailModal(false);
                        }}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                      >
                        Resolve
                      </button>
                    </>
                  )}
                  {selectedAlert.status === 'acknowledged' && (
                    <button
                      onClick={() => {
                        handleResolve(selectedAlert.id);
                        setShowDetailModal(false);
                      }}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                    >
                      Resolve
                    </button>
                  )}
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
