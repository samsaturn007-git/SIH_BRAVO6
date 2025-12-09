import { supabase } from '../lib/supabase';

const N8N_WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL;
const N8N_SIMULATION_WEBHOOK_URL = import.meta.env.VITE_N8N_SIMULATION_WEBHOOK_URL;


export async function triggerAlertGeneration() {
  if (!N8N_WEBHOOK_URL || N8N_WEBHOOK_URL.includes('your-n8n-instance')) {
    console.warn('N8N webhook URL not configured');
    return { success: false, error: 'Webhook not configured' };
  }

  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trigger: 'manual',
        timestamp: new Date().toISOString(),
        source: 'web-app'
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error: any) {
    console.error('Failed to trigger n8n workflow:', error);
    return { success: false, error: error.message };
  }
}


export async function getLastWorkflowExecution() {
  try {
    const { data, error } = await supabase
      .from('n8n_workflow_logs')
      .select('*')
      .order('executed_at', { ascending: false })
      .limit(1)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error fetching workflow execution:', error);
    return { data: null, error: error.message };
  }
}


export async function getWorkflowExecutionHistory(limit: number = 24) {
  try {
    const { data, error } = await supabase
      .from('n8n_workflow_logs')
      .select('*')
      .order('executed_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Error fetching workflow history:', error);
    return { data: null, error: error.message };
  }
}


export async function getWorkflowAnalytics() {
  try {
    const { data, error } = await supabase
      .from('n8n_workflow_logs')
      .select('*')
      .gte('executed_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

    if (error) throw error;

    const analytics = {
      total_executions: data?.length || 0,
      successful_executions: data?.filter(d => d.status === 'success').length || 0,
      failed_executions: data?.filter(d => d.status === 'error').length || 0,
      total_alerts_generated: data?.reduce((sum, d) => sum + (d.alerts_generated || 0), 0) || 0,
      total_sensors_processed: data?.reduce((sum, d) => sum + (d.sensors_processed || 0), 0) || 0,
      avg_execution_time: data?.length ? 
        data.reduce((sum, d) => sum + (d.execution_time_ms || 0), 0) / data.length : 0,
      last_execution: data?.[0] || null
    };

    return { data: analytics, error: null };
  } catch (error: any) {
    console.error('Error fetching workflow analytics:', error);
    return { data: null, error: error.message };
  }
}


export async function checkWorkflowHealth() {
  const { data } = await getLastWorkflowExecution();
  
  if (!data) {
    return {
      healthy: false,
      message: 'No workflow executions found',
      status: 'unknown'
    };
  }

  const lastRun = new Date(data.executed_at);
  const now = new Date();
  const minutesSinceLastRun = (now.getTime() - lastRun.getTime()) / (1000 * 60);

  if (minutesSinceLastRun > 5) {
    return {
      healthy: false,
      message: `Workflow hasn't run in ${Math.round(minutesSinceLastRun)} minutes`,
      status: 'stale',
      lastRun: data.executed_at
    };
  }

  if (data.status !== 'success') {
    return {
      healthy: false,
      message: `Last execution failed: ${data.error_message || 'Unknown error'}`,
      status: 'error',
      lastRun: data.executed_at
    };
  }

  return {
    healthy: true,
    message: 'Workflow is running normally',
    status: 'healthy',
    lastRun: data.executed_at,
    alertsGenerated: data.alerts_generated
  };
}


export function subscribeToWorkflowExecutions(callback: (payload: any) => void) {
  const channel = supabase
    .channel('workflow-executions')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'n8n_workflow_logs'
      },
      (payload) => {
        console.log('New workflow execution:', payload);
        callback(payload);
      }
    )
    .subscribe((status) => {
      console.log('Workflow execution subscription status:', status);
    });

  return channel;
}


export async function unsubscribeFromWorkflowExecutions(channel: any) {
  await supabase.removeChannel(channel);
}


export async function startSimulationAlerts() {
  if (!N8N_SIMULATION_WEBHOOK_URL || N8N_SIMULATION_WEBHOOK_URL.includes('your-n8n-instance')) {
    console.warn('N8N simulation webhook URL not configured');
    return { success: false, error: 'Webhook not configured', configured: false };
  }

  try {
    console.log('Starting n8n simulation alert generation...');
    
    const response = await fetch(N8N_SIMULATION_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'start',
        timestamp: new Date().toISOString(),
        source: 'web-app-simulation'
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('n8n simulation alerts started:', data);
    return { success: true, data, configured: true };
  } catch (error: any) {
    console.error('Failed to start n8n simulation alerts:', error);
    return { success: false, error: error.message, configured: true };
  }
}


export async function stopSimulationAlerts() {
  if (!N8N_SIMULATION_WEBHOOK_URL || N8N_SIMULATION_WEBHOOK_URL.includes('your-n8n-instance')) {
    console.log('N8N simulation webhook URL not configured, skipping stop signal');
    return { success: true, error: null, configured: false };
  }

  try {
    console.log('Stopping n8n simulation alert generation...');
    
    const response = await fetch(N8N_SIMULATION_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'stop',
        timestamp: new Date().toISOString(),
        source: 'web-app-simulation'
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('n8n simulation alerts stopped:', data);
    return { success: true, data, configured: true };
  } catch (error: any) {
    console.error('Failed to stop n8n simulation alerts:', error);
    return { success: false, error: error.message, configured: true };
  }
}


export function isN8nSimulationConfigured(): boolean {
  return !!(N8N_SIMULATION_WEBHOOK_URL && !N8N_SIMULATION_WEBHOOK_URL.includes('your-n8n-instance'));
}
