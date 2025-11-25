import { useEffect, useState } from 'react';
import { AlertOctagon, AlertTriangle, X, CheckCircle } from 'lucide-react';
import type { Alert } from '@/services/smartAlerts';

interface AlertToastProps {
  alert: Alert;
  onClose: () => void;
  duration?: number;
}

export function AlertToast({ alert, onClose, duration = 5000 }: AlertToastProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    // Animate in
    setTimeout(() => setIsVisible(true), 10);

    // Auto close after duration
    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration]);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose();
    }, 300);
  };

  const getSeverityConfig = () => {
    switch (alert.alert_type) {
      case 'critical':
        return {
          icon: AlertOctagon,
          bgColor: 'bg-red-500',
          textColor: 'text-red-50',
          borderColor: 'border-red-600',
          ringColor: 'ring-red-500/50'
        };
      case 'warning':
        return {
          icon: AlertTriangle,
          bgColor: 'bg-orange-500',
          textColor: 'text-orange-50',
          borderColor: 'border-orange-600',
          ringColor: 'ring-orange-500/50'
        };
      default:
        return {
          icon: CheckCircle,
          bgColor: 'bg-blue-500',
          textColor: 'text-blue-50',
          borderColor: 'border-blue-600',
          ringColor: 'ring-blue-500/50'
        };
    }
  };

  const config = getSeverityConfig();
  const Icon = config.icon;

  return (
    <div
      className={`
        fixed bottom-6 right-6 z-50 max-w-md
        transform transition-all duration-300 ease-out
        ${isVisible && !isLeaving ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
      `}
    >
      <div
        className={`
          ${config.bgColor} ${config.textColor} ${config.borderColor}
          rounded-lg shadow-2xl border-2 overflow-hidden
          animate-pulse-once ring-4 ${config.ringColor}
        `}
      >
        <div className="p-4 flex items-start gap-3">
          <div className="flex-shrink-0 mt-0.5">
            <Icon className="h-6 w-6 animate-bounce" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h4 className="font-bold text-sm uppercase tracking-wide">
                {alert.alert_type} Alert
              </h4>
              <button
                onClick={handleClose}
                className={`${config.textColor} hover:opacity-80 transition-opacity flex-shrink-0`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="font-semibold text-base mb-1">{alert.title}</p>
            <p className="text-sm opacity-90 line-clamp-2">{alert.description}</p>
            <div className="mt-2 flex items-center gap-2 text-xs opacity-80">
              <span className="px-2 py-0.5 bg-white/20 rounded-full">
                {alert.area}
              </span>
              <span className="px-2 py-0.5 bg-white/20 rounded-full">
                {alert.category}
              </span>
            </div>
          </div>
        </div>
        <div className="h-1 bg-white/30">
          <div 
            className="h-full bg-white/50 animate-shrink"
            style={{ animationDuration: `${duration}ms` }}
          />
        </div>
      </div>
    </div>
  );
}

interface AlertNotificationManagerProps {
  alerts: Alert[];
}

export function AlertNotificationManager({ alerts }: AlertNotificationManagerProps) {
  const [visibleToasts, setVisibleToasts] = useState<Alert[]>([]);

  useEffect(() => {
    // Only show new alerts (created in last 10 seconds)
    const now = new Date();
    const recentAlerts = alerts.filter(alert => {
      const created = new Date(alert.created_at);
      const diffSeconds = (now.getTime() - created.getTime()) / 1000;
      return diffSeconds <= 10 && alert.status === 'active';
    });

    // Add new alerts that aren't already visible
    const newAlerts = recentAlerts.filter(
      alert => !visibleToasts.some(t => t.id === alert.id)
    );

    if (newAlerts.length > 0) {
      setVisibleToasts(prev => [...newAlerts, ...prev].slice(0, 3)); // Max 3 toasts
    }
  }, [alerts]);

  const handleCloseToast = (alertId: string) => {
    setVisibleToasts(prev => prev.filter(t => t.id !== alertId));
  };

  return (
    <>
      {visibleToasts.map((alert, index) => (
        <div
          key={alert.id}
          style={{
            bottom: `${24 + index * 140}px`,
            right: '24px'
          }}
          className="fixed z-50"
        >
          <AlertToast
            alert={alert}
            onClose={() => handleCloseToast(alert.id)}
            duration={5000}
          />
        </div>
      ))}
    </>
  );
}
