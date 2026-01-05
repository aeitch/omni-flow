import { Alert } from '@/types';
import { AlertTriangle, Package, CheckCircle, Clock, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface AlertPanelProps {
  alerts: Alert[];
  onDismiss?: (alertId: string) => void;
  compact?: boolean;
}

export function AlertPanel({ alerts, onDismiss, compact = false }: AlertPanelProps) {
  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'low_stock':
        return Package;
      case 'order_delayed':
        return Clock;
      case 'success':
        return CheckCircle;
      default:
        return AlertTriangle;
    }
  };

  const getAlertStyle = (severity: Alert['severity']) => {
    switch (severity) {
      case 'critical':
        return 'border-destructive/50 bg-destructive/5';
      case 'warning':
        return 'border-warning/50 bg-warning/5';
      default:
        return 'border-info/50 bg-info/5';
    }
  };

  const getIconStyle = (severity: Alert['severity']) => {
    switch (severity) {
      case 'critical':
        return 'text-destructive';
      case 'warning':
        return 'text-warning';
      default:
        return 'text-info';
    }
  };

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <CheckCircle className="mb-2 h-10 w-10 text-success/50" />
        <p className="text-sm text-muted-foreground">No active alerts</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {alerts.slice(0, compact ? 4 : undefined).map((alert) => {
        const Icon = getAlertIcon(alert.type);
        return (
          <div
            key={alert.id}
            className={cn(
              'relative flex items-start gap-3 rounded-lg border p-3 transition-all',
              getAlertStyle(alert.severity),
              alert.severity === 'critical' && !alert.read && 'alert-pulse'
            )}
          >
            <Icon className={cn('mt-0.5 h-5 w-5 flex-shrink-0', getIconStyle(alert.severity))} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground">{alert.title}</p>
              {!compact && <p className="mt-0.5 text-xs text-muted-foreground">{alert.message}</p>}
              <p className="mt-1 text-[10px] text-muted-foreground">
                {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
              </p>
            </div>
            {onDismiss && (
              <button
                onClick={() => onDismiss(alert.id)}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
