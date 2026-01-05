import { InventoryItem } from '@/types';
import { cn } from '@/lib/utils';
import { AlertTriangle, TrendingDown } from 'lucide-react';

interface InventoryOverviewProps {
  items: InventoryItem[];
  showLowStockOnly?: boolean;
}

export function InventoryOverview({ items, showLowStockOnly = false }: InventoryOverviewProps) {
  const displayItems = showLowStockOnly
    ? items.filter((item) => item.quantity < item.min_threshold)
    : items;

  const getStockLevel = (item: InventoryItem) => {
    const ratio = item.quantity / item.max_threshold;
    if (item.quantity < item.min_threshold) return 'critical';
    if (ratio < 0.3) return 'low';
    if (ratio > 0.8) return 'high';
    return 'normal';
  };

  const getProgressColor = (level: string) => {
    switch (level) {
      case 'critical':
        return 'bg-destructive';
      case 'low':
        return 'bg-warning';
      case 'high':
        return 'bg-success';
      default:
        return 'bg-primary';
    }
  };

  return (
    <div className="space-y-4">
      {displayItems.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">
          No items to display
        </div>
      ) : (
        displayItems.map((item) => {
          const level = getStockLevel(item);
          const percentage = Math.min((item.quantity / item.max_threshold) * 100, 100);
          const isCritical = level === 'critical';

          return (
            <div
              key={item.id}
              className={cn(
                'rounded-lg border p-4 transition-all',
                isCritical
                  ? 'border-destructive/30 bg-destructive/5'
                  : 'border-border bg-card/50'
              )}
            >
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="truncate text-sm font-medium text-foreground">
                      {item.product.name}
                    </h4>
                    {isCritical && (
                      <AlertTriangle className="h-4 w-4 flex-shrink-0 text-destructive" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.product.sku} • {item.location.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className={cn(
                    'text-lg font-bold',
                    isCritical ? 'text-destructive' : 'text-foreground'
                  )}>
                    {item.quantity}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    of {item.max_threshold}
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Min: {item.min_threshold}
                  </span>
                  <span className={cn(
                    'flex items-center gap-1',
                    isCritical ? 'text-destructive' : 'text-muted-foreground'
                  )}>
                    {isCritical && <TrendingDown className="h-3 w-3" />}
                    {percentage.toFixed(0)}% capacity
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn('h-full rounded-full transition-all', getProgressColor(level))}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
