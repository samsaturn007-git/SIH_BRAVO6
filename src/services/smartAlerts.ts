import { supabase } from '../lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';

// =====================================================
// TYPES & INTERFACES
// =====================================================

export interface Alert {
  id: string;
  alert_type: 'critical' | 'warning' | 'info';
  severity_level: 1 | 2 | 3;
  category: string;
  title: string;
  description: string;
  ai_analysis: string | null;
  recommendations: string[];
  area: string;
  location: string | null;
  source: string | null;
  status: 'active' | 'acknowledged' | 'resolved' | 'expired';
  priority: number;
  sensor_value: number | null;
  threshold_value: number | null;
  metadata: Record<string, any>;
  acknowledged_at: string | null;
  acknowledged_by: string | null;
  resolved_at: string | null;
  resolved_by: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AlertThreshold {
  id: string;
  metric_type: string;
  critical_threshold: number;
  warning_threshold: number;
  normal_threshold: number;
  unit: string;
  description: string;
  is_active: boolean;
  updated_at: string;
  created_at: string;
}

export interface SensorData {
  id: string;
  sensor_id: string;
  sensor_type: string;
  location: string;
  area: string;
  value: number;
  unit: string;
  metadata: Record<string, any>;
  timestamp: string;
  created_at: string;
}

export interface AlertStats {
  total_alerts: number;
  active_alerts: number;
  acknowledged_alerts: number;
  resolved_alerts: number;
  critical_alerts: number;
  warning_alerts: number;
  info_alerts: number;
  affected_areas: number;
  alert_categories: number;
}

export interface AlertFilters {
  type?: 'critical' | 'warning' | 'info' | 'all';
  status?: 'active' | 'acknowledged' | 'resolved' | 'expired' | 'all';
  category?: string;
  area?: string;
  startDate?: string;
  endDate?: string;
}

// =====================================================
// ALERT CRUD OPERATIONS
// =====================================================

/**
 * Fetch all alerts with optional filtering
 */
export async function getAlerts(filters?: AlertFilters) {
  try {
    let query = supabase
      .from('alerts')
      .select('*')
      .order('severity_level', { ascending: true })
      .order('created_at', { ascending: false });

    // Apply filters
    if (filters?.type && filters.type !== 'all') {
      query = query.eq('alert_type', filters.type);
    }

    if (filters?.status && filters.status !== 'all') {
      query = query.eq('status', filters.status);
    } else {
      // By default, exclude expired alerts
      query = query.in('status', ['active', 'acknowledged', 'resolved']);
    }

    if (filters?.category && filters.category !== 'All') {
      query = query.eq('category', filters.category);
    }

    if (filters?.area && filters.area !== 'All') {
      query = query.eq('area', filters.area);
    }

    if (filters?.startDate) {
      query = query.gte('created_at', filters.startDate);
    }

    if (filters?.endDate) {
      query = query.lte('created_at', filters.endDate);
    }

    const { data, error } = await query;

    if (error) throw error;
    return { data: data as Alert[], error: null };
  } catch (error: any) {
    console.error('Error fetching alerts:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Get a single alert by ID
 */
export async function getAlertById(id: string) {
  try {
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return { data: data as Alert, error: null };
  } catch (error: any) {
    console.error('Error fetching alert:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Get alert summary statistics
 */
export async function getAlertStats(): Promise<{ data: AlertStats | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('alert_summary_stats')
      .select('*')
      .single();

    if (error) throw error;
    return { data: data as AlertStats, error: null };
  } catch (error: any) {
    console.error('Error fetching alert stats:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Get alert counts by type (for sidebar)
 */
export async function getAlertCountsByType() {
  try {
    const { data, error } = await supabase
      .from('alerts')
      .select('alert_type, status')
      .in('status', ['active', 'acknowledged']);

    if (error) throw error;

    const counts = {
      critical: 0,
      warning: 0,
      info: 0,
      total: 0
    };

    data?.forEach((alert: any) => {
      counts[alert.alert_type as keyof typeof counts]++;
      counts.total++;
    });

    return { data: counts, error: null };
  } catch (error: any) {
    console.error('Error fetching alert counts:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Acknowledge an alert
 */
export async function acknowledgeAlert(alertId: string, userId?: string) {
  try {
    const { data, error } = await supabase
      .from('alerts')
      .update({
        status: 'acknowledged',
        acknowledged_at: new Date().toISOString(),
        acknowledged_by: userId || null
      })
      .eq('id', alertId)
      .select()
      .single();

    if (error) throw error;
    return { data: data as Alert, error: null };
  } catch (error: any) {
    console.error('Error acknowledging alert:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Resolve an alert
 */
export async function resolveAlert(alertId: string, userId?: string) {
  try {
    const { data, error } = await supabase
      .from('alerts')
      .update({
        status: 'resolved',
        resolved_at: new Date().toISOString(),
        resolved_by: userId || null
      })
      .eq('id', alertId)
      .select()
      .single();

    if (error) throw error;
    return { data: data as Alert, error: null };
  } catch (error: any) {
    console.error('Error resolving alert:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Delete an alert (soft delete by marking as expired)
 */
export async function deleteAlert(alertId: string) {
  try {
    const { data, error } = await supabase
      .from('alerts')
      .update({
        status: 'expired',
        updated_at: new Date().toISOString()
      })
      .eq('id', alertId)
      .select()
      .single();

    if (error) throw error;
    return { data: data as Alert, error: null };
  } catch (error: any) {
    console.error('Error deleting alert:', error);
    return { data: null, error: error.message };
  }
}

// =====================================================
// REALTIME SUBSCRIPTIONS
// =====================================================

/**
 * Subscribe to real-time alert changes
 */
export function subscribeToAlerts(
  callback: (payload: any) => void,
  filters?: AlertFilters
): RealtimeChannel {
  let channel = supabase
    .channel('alerts-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'alerts'
      },
      (payload: any) => {
        console.log('Alert change received:', payload);
        callback(payload);
      }
    );

  channel.subscribe((status: string) => {
    console.log('Subscription status:', status);
  });

  return channel;
}

/**
 * Unsubscribe from alerts channel
 */
export async function unsubscribeFromAlerts(channel: RealtimeChannel) {
  await supabase.removeChannel(channel);
}

// =====================================================
// THRESHOLD MANAGEMENT
// =====================================================

/**
 * Get all alert thresholds
 */
export async function getAlertThresholds() {
  try {
    const { data, error } = await supabase
      .from('alert_thresholds')
      .select('*')
      .eq('is_active', true)
      .order('metric_type');

    if (error) throw error;
    return { data: data as AlertThreshold[], error: null };
  } catch (error: any) {
    console.error('Error fetching thresholds:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Update alert threshold
 */
export async function updateAlertThreshold(
  metricType: string,
  updates: Partial<AlertThreshold>
) {
  try {
    const { data, error } = await supabase
      .from('alert_thresholds')
      .update(updates)
      .eq('metric_type', metricType)
      .select()
      .single();

    if (error) throw error;
    return { data: data as AlertThreshold, error: null };
  } catch (error: any) {
    console.error('Error updating threshold:', error);
    return { data: null, error: error.message };
  }
}

// =====================================================
// SENSOR DATA OPERATIONS
// =====================================================

/**
 * Get recent sensor data
 */
export async function getRecentSensorData(
  sensorType?: string,
  limit: number = 100
) {
  try {
    let query = supabase
      .from('sensor_data')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (sensorType) {
      query = query.eq('sensor_type', sensorType);
    }

    const { data, error } = await query;

    if (error) throw error;
    return { data: data as SensorData[], error: null };
  } catch (error: any) {
    console.error('Error fetching sensor data:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Insert mock sensor data (for testing)
 */
export async function insertMockSensorData(records: Partial<SensorData>[]) {
  try {
    const { data, error } = await supabase
      .from('sensor_data')
      .insert(records)
      .select();

    if (error) throw error;
    return { data: data as SensorData[], error: null };
  } catch (error: any) {
    console.error('Error inserting sensor data:', error);
    return { data: null, error: error.message };
  }
}

// =====================================================
// HELPER FUNCTIONS
// =====================================================

/**
 * Get unique areas from alerts
 */
export async function getAlertAreas() {
  try {
    const { data, error } = await supabase
      .from('alerts')
      .select('area')
      .in('status', ['active', 'acknowledged']);

    if (error) throw error;

    const uniqueAreas = [...new Set(data?.map((a: any) => a.area))];
    return { data: uniqueAreas, error: null };
  } catch (error: any) {
    console.error('Error fetching alert areas:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Get unique categories from alerts
 */
export async function getAlertCategories() {
  try {
    const { data, error } = await supabase
      .from('alerts')
      .select('category')
      .in('status', ['active', 'acknowledged']);

    if (error) throw error;

    const uniqueCategories = [...new Set(data?.map((a: any) => a.category))];
    return { data: uniqueCategories, error: null };
  } catch (error: any) {
    console.error('Error fetching alert categories:', error);
    return { data: null, error: error.message };
  }
}

/**
 * Export alerts to JSON
 */
export function exportAlertsToJSON(alerts: Alert[]) {
  const dataStr = JSON.stringify(alerts, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
  const exportFileDefaultName = `alerts_${new Date().toISOString().split('T')[0]}.json`;

  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportFileDefaultName);
  linkElement.click();
}

/**
 * Expire old alerts (call this periodically or via cron)
 */
export async function expireOldAlerts() {
  try {
    const { data, error } = await supabase.rpc('expire_old_alerts');

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error expiring old alerts:', error);
    return { data: null, error: error.message };
  }
}
