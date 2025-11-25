import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Activity, 
  CheckCircle, 
  AlertCircle, 
  Clock,
  TrendingUp,
  RefreshCw,
  XCircle
} from 'lucide-react';
import { 
  getLastWorkflowExecution, 
  checkWorkflowHealth,
  subscribeToWorkflowExecutions,
  unsubscribeFromWorkflowExecutions
} from '@/services/n8nIntegration';

export function WorkflowStatus() {
  const [lastExecution, setLastExecution] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStatus();
    
    // Refresh every minute
    const interval = setInterval(fetchStatus, 60000);
    
    // Subscribe to real-time updates
    const channel = subscribeToWorkflowExecutions(() => {
      fetchStatus();
    });

    return () => {
      clearInterval(interval);
      unsubscribeFromWorkflowExecutions(channel);
    };
  }, []);

  const fetchStatus = async () => {
    setIsLoading(true);
    const [execResult, healthResult] = await Promise.all([
      getLastWorkflowExecution(),
      checkWorkflowHealth()
    ]);

    if (execResult.data) setLastExecution(execResult.data);
    if (healthResult) setHealth(healthResult);
    setIsLoading(false);
  };

  if (isLoading && !lastExecution) {
    return (
      <Card className="p-4 mb-4">
        <div className="flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-gray-400 animate-spin" />
          <span className="text-gray-600">Loading workflow status...</span>
        </div>
      </Card>
    );
  }

  if (!lastExecution) return null;

  const getStatusIcon = () => {
    if (health?.healthy) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    } else if (health?.status === 'stale') {
      return <Clock className="w-5 h-5 text-yellow-500" />;
    } else {
      return <XCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getStatusColor = () => {
    if (health?.healthy) return 'text-green-600';
    if (health?.status === 'stale') return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins === 1) return '1 minute ago';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours === 1) return '1 hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    return date.toLocaleString();
  };

  return (
    <Card className="p-4 mb-4 border-l-4 border-l-blue-500">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-500" />
          <span className="font-semibold text-gray-800">n8n Workflow Status</span>
        </div>
        
        <Button 
          size="sm" 
          variant="ghost"
          onClick={fetchStatus}
          disabled={isLoading}
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      <div className="space-y-3">
        {/* Status Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className={`text-sm font-medium ${getStatusColor()}`}>
              {health?.message || 'Unknown status'}
            </span>
          </div>
          
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            {formatTime(lastExecution.executed_at)}
          </div>
        </div>

        {/* Stats Row */}
        {lastExecution.alerts_generated > 0 && (
          <div className="flex items-center gap-4 pt-2 border-t border-gray-200">
            <div className="flex items-center gap-1 text-sm">
              <AlertCircle className="w-4 h-4 text-orange-500" />
              <span className="text-gray-600">
                {lastExecution.alerts_generated} alert{lastExecution.alerts_generated !== 1 ? 's' : ''} generated
              </span>
            </div>
            
            <div className="flex items-center gap-1 text-sm">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              <span className="text-gray-600">
                {lastExecution.sensors_processed} sensor{lastExecution.sensors_processed !== 1 ? 's' : ''} processed
              </span>
            </div>
          </div>
        )}

        {/* Error Message */}
        {lastExecution.status === 'error' && lastExecution.error_message && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
            <strong>Error:</strong> {lastExecution.error_message}
          </div>
        )}

        {/* Execution Time */}
        {lastExecution.execution_time_ms && (
          <div className="text-xs text-gray-500">
            Execution time: {lastExecution.execution_time_ms}ms
          </div>
        )}
      </div>
    </Card>
  );
}
