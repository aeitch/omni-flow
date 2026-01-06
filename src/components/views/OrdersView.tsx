import { useState, useEffect } from 'react';
import { Search, Filter, Download, Plus, ChevronDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { supabaseOrderService } from '@/services/supabaseOrderService';
import { Order, OrderStatus } from '@/types';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

const statusConfig: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-warning/10 text-warning' },
  processing: { label: 'Processing', className: 'bg-info/10 text-info' },
  shipped: { label: 'Shipped', className: 'bg-primary/10 text-primary' },
  delivered: { label: 'Delivered', className: 'bg-success/10 text-success' },
  cancelled: { label: 'Cancelled', className: 'bg-destructive/10 text-destructive' },
};

const statusTransitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export function OrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [stats, setStats] = useState({ total: 0, totalRevenue: 0, pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [ordersData, statsData] = await Promise.all([
          supabaseOrderService.getAll(),
          supabaseOrderService.getOrderStats(),
        ]);
        setOrders(ordersData);
        setStats(statsData);
      } catch (error) {
        console.error('Error loading orders data:', error);
      }
    };
    loadData();
  }, []);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.order_number.toLowerCase().includes(search.toLowerCase()) ||
      order.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      order.customer_email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const updatedOrder = await supabaseOrderService.updateStatus(orderId, newStatus);
      if (updatedOrder) {
        setOrders(orders.map((o) => (o.id === orderId ? updatedOrder : o)));
        const newStats = await supabaseOrderService.getOrderStats();
        setStats(newStats);
        toast.success(`Order status updated to ${statusConfig[newStatus].label}`);
      }
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Order Management</h1>
          <p className="text-muted-foreground">
            {stats.total} orders • ${stats.totalRevenue.toFixed(2)} revenue
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            New Order
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {Object.entries(statusConfig).map(([status, config]) => {
          const count = orders.filter((o) => o.status === status).length;
          return (
            <button
              key={status}
              onClick={() => setStatusFilter(status === statusFilter ? 'all' : status)}
              className={cn(
                'rounded-lg border p-3 text-center transition-all',
                statusFilter === status
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-card/50 hover:bg-card'
              )}
            >
              <p className="text-2xl font-bold text-foreground">{count}</p>
              <p className="text-xs text-muted-foreground">{config.label}</p>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by order number, customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {Object.entries(statusConfig).map(([status, config]) => (
              <SelectItem key={status} value={status}>
                {config.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {filteredOrders.map((order) => {
          const status = statusConfig[order.status];
          const nextStatuses = statusTransitions[order.status];
          const isExpanded = expandedOrder === order.id;

          return (
            <div
              key={order.id}
              className="overflow-hidden rounded-xl border border-border bg-card/50 transition-all hover:bg-card"
            >
              <div
                className="flex cursor-pointer items-center justify-between p-4"
                onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
              >
                <div className="flex items-center gap-4">
                  <div>
                    <p className="font-mono text-sm font-semibold text-foreground">
                      {order.order_number}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                    </p>
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm text-foreground">{order.customer_name}</p>
                    <p className="text-xs text-muted-foreground">{order.customer_email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-semibold text-foreground">
                      ${order.total_amount.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.items.length} item{order.items.length > 1 ? 's' : ''}
                    </p>
                  </div>

                  <span className={cn('status-badge', status.className)}>
                    {status.label}
                  </span>

                  {nextStatuses.length > 0 && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {nextStatuses.map((nextStatus) => (
                          <DropdownMenuItem
                            key={nextStatus}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusChange(order.id, nextStatus);
                            }}
                          >
                            Mark as {statusConfig[nextStatus].label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-border bg-muted/20 p-4">
                  <div className="mb-4 grid gap-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Location</p>
                      <p className="text-sm font-medium text-foreground">{order.location.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Created</p>
                      <p className="text-sm font-medium text-foreground">
                        {format(new Date(order.created_at), 'PPp')}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Last Updated</p>
                      <p className="text-sm font-medium text-foreground">
                        {format(new Date(order.updated_at), 'PPp')}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-border">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-muted/30">
                          <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                            Product
                          </th>
                          <th className="px-3 py-2 text-center font-medium text-muted-foreground">
                            Qty
                          </th>
                          <th className="px-3 py-2 text-right font-medium text-muted-foreground">
                            Price
                          </th>
                          <th className="px-3 py-2 text-right font-medium text-muted-foreground">
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items.map((item) => (
                          <tr key={item.id} className="border-b border-border/50 last:border-0">
                            <td className="px-3 py-2 text-foreground">{item.product.name}</td>
                            <td className="px-3 py-2 text-center text-muted-foreground">
                              {item.quantity}
                            </td>
                            <td className="px-3 py-2 text-right text-muted-foreground">
                              ${item.unit_price.toFixed(2)}
                            </td>
                            <td className="px-3 py-2 text-right font-medium text-foreground">
                              ${(item.quantity * item.unit_price).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredOrders.length === 0 && (
          <div className="rounded-xl border border-border bg-card/50 py-12 text-center text-muted-foreground">
            No orders found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
}
