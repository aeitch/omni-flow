import { useState, useEffect } from 'react';
import { DollarSign, ShoppingCart, AlertTriangle, Package, TrendingUp, ArrowRight } from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { AlertPanel } from '@/components/dashboard/AlertPanel';
import { RecentOrders } from '@/components/dashboard/RecentOrders';
import { InventoryOverview } from '@/components/dashboard/InventoryOverview';
import { Button } from '@/components/ui/button';
import { supabaseOrderService } from '@/services/supabaseOrderService';
import { supabaseInventoryService } from '@/services/supabaseInventoryService';
import { supabaseAlertService } from '@/services/supabaseAlertService';
import { Order, InventoryItem, Alert } from '@/types';

interface DashboardViewProps {
  onNavigate: (view: string) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    lowStockItems: 0,
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [ordersData, inventoryData, alertsData, orderStats] = await Promise.all([
          supabaseOrderService.getAll(),
          supabaseInventoryService.getAll(),
          supabaseAlertService.getUnread(),
          supabaseOrderService.getOrderStats(),
        ]);

        setOrders(ordersData);
        setInventory(inventoryData);
        setAlerts(alertsData);

        const lowStockItems = inventoryData.filter(
          (item) => item.quantity < item.min_threshold
        );

        setStats({
          totalRevenue: orderStats.totalRevenue,
          totalOrders: orderStats.total,
          pendingOrders: orderStats.pending,
          lowStockItems: lowStockItems.length,
        });
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      }
    };

    loadData();
  }, []);

  const handleDismissAlert = async (alertId: string) => {
    await supabaseAlertService.markAsRead(alertId);
    setAlerts(alerts.filter((a) => a.id !== alertId));
  };

  return (
    <div className="space-y-6 p-6">
      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={`$${stats.totalRevenue.toFixed(2)}`}
          change={12.5}
          trend="up"
          icon={DollarSign}
          variant="success"
        />
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          change={8.3}
          trend="up"
          icon={ShoppingCart}
        />
        <StatCard
          title="Pending Orders"
          value={stats.pendingOrders}
          icon={TrendingUp}
          variant="warning"
        />
        <StatCard
          title="Low Stock Items"
          value={stats.lowStockItems}
          icon={AlertTriangle}
          variant={stats.lowStockItems > 0 ? 'danger' : 'default'}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Orders Section */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Recent Orders</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('orders')}
              className="text-primary"
            >
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
          <RecentOrders orders={orders.slice(0, 5)} />
        </div>

        {/* Alerts Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Active Alerts</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('alerts')}
              className="text-primary"
            >
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
          <div className="rounded-xl border border-border bg-card/50 p-4">
            <AlertPanel alerts={alerts} onDismiss={handleDismissAlert} compact />
          </div>
        </div>
      </div>

      {/* Inventory Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Low Stock Alerts</h2>
            <p className="text-sm text-muted-foreground">Items below minimum threshold</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('inventory')}
            className="text-primary"
          >
            Manage Inventory <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <InventoryOverview items={inventory} showLowStockOnly />
        </div>
      </div>
    </div>
  );
}
