import { Order, OrderStatus } from '@/types';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface RecentOrdersProps {
  orders: Order[];
  onViewOrder?: (orderId: string) => void;
}

const statusConfig: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-warning/10 text-warning' },
  processing: { label: 'Processing', className: 'bg-info/10 text-info' },
  shipped: { label: 'Shipped', className: 'bg-primary/10 text-primary' },
  delivered: { label: 'Delivered', className: 'bg-success/10 text-success' },
  cancelled: { label: 'Cancelled', className: 'bg-destructive/10 text-destructive' },
};

export function RecentOrders({ orders, onViewOrder }: RecentOrdersProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <table className="data-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Status</th>
            <th>Amount</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const status = statusConfig[order.status];
            return (
              <tr
                key={order.id}
                onClick={() => onViewOrder?.(order.id)}
                className="cursor-pointer"
              >
                <td>
                  <span className="font-mono text-sm font-medium text-foreground">
                    {order.order_number}
                  </span>
                </td>
                <td>
                  <div>
                    <p className="text-sm text-foreground">{order.customer_name}</p>
                    <p className="text-xs text-muted-foreground">{order.location.name}</p>
                  </div>
                </td>
                <td>
                  <span className={cn('status-badge', status.className)}>
                    {status.label}
                  </span>
                </td>
                <td>
                  <span className="font-medium text-foreground">
                    ${order.total_amount.toFixed(2)}
                  </span>
                </td>
                <td>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
