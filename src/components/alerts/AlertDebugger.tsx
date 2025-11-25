import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

/**
 * Debug component - Add this temporarily to AlertsPage to see what's happening
 * 
 * Usage in AlertsPage.tsx:
 * import { AlertDebugger } from '@/components/alerts/AlertDebugger';
 * 
 * Then add in JSX:
 * <AlertDebugger />
 */
export function AlertDebugger() {
  const [debugInfo, setDebugInfo] = useState<any>(null);

  useEffect(() => {
    async function debug() {
      try {
        // Try the exact same query the app uses
        const { data, error, count } = await supabase
          .from('alerts')
          .select('*', { count: 'exact' })
          .order('severity_level', { ascending: true })
          .order('created_at', { ascending: false });

        setDebugInfo({
          success: !error,
          error: error?.message || null,
          count: count || 0,
          dataLength: data?.length || 0,
          data: data || [],
          timestamp: new Date().toLocaleTimeString()
        });
      } catch (err: any) {
        setDebugInfo({
          success: false,
          error: err.message,
          timestamp: new Date().toLocaleTimeString()
        });
      }
    }

    debug();
    
    // Re-check every 5 seconds
    const interval = setInterval(debug, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!debugInfo) return <div className="p-4 bg-gray-100">Loading debug info...</div>;

  return (
    <div className="mb-4 p-4 bg-yellow-50 border-2 border-yellow-400 rounded-lg">
      <h3 className="font-bold text-lg mb-2">🐛 Alert System Debug Info</h3>
      <div className="space-y-2 font-mono text-sm">
        <div>
          <strong>Status:</strong>{' '}
          {debugInfo.success ? (
            <span className="text-green-600">✅ Connected</span>
          ) : (
            <span className="text-red-600">❌ Error</span>
          )}
        </div>
        
        {debugInfo.error && (
          <div>
            <strong className="text-red-600">Error:</strong> {debugInfo.error}
          </div>
        )}
        
        <div>
          <strong>Total Alerts in DB:</strong> {debugInfo.count}
        </div>
        
        <div>
          <strong>Alerts Fetched:</strong> {debugInfo.dataLength}
        </div>
        
        <div>
          <strong>Last Check:</strong> {debugInfo.timestamp}
        </div>

        {debugInfo.data && debugInfo.data.length > 0 && (
          <div className="mt-3">
            <strong>Alerts in Database:</strong>
            <ul className="list-disc pl-5 mt-2">
              {debugInfo.data.map((alert: any, i: number) => (
                <li key={i} className="text-xs">
                  [{alert.alert_type}] {alert.title} - {alert.status}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-3 pt-3 border-t border-yellow-300">
          <p className="text-xs text-gray-600">
            If you see alerts above but not in the page, check:
            <br />• Filter settings (Type, Status, Category, Area)
            <br />• Browser console (F12) for errors
            <br />• Make sure you refreshed the page (Cmd+Shift+R)
          </p>
        </div>
      </div>
    </div>
  );
}
