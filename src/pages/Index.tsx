import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { DashboardView } from '@/components/views/DashboardView';
import { InventoryView } from '@/components/views/InventoryView';
import { OrdersView } from '@/components/views/OrdersView';
import { AlertsView } from '@/components/views/AlertsView';
import { PlaceholderView } from '@/components/views/PlaceholderView';
import { alertService } from '@/services/alertService';
import { Warehouse, BarChart3, Users, Settings } from 'lucide-react';

const viewConfig: Record<string, { title: string; subtitle?: string }> = {
  dashboard: { title: 'Manager Dashboard', subtitle: 'Welcome back! Here\'s your store overview.' },
  inventory: { title: 'Inventory Management', subtitle: 'Track stock across all locations' },
  orders: { title: 'Order Processing', subtitle: 'Manage and fulfill customer orders' },
  alerts: { title: 'Alerts & Notifications', subtitle: 'Stay updated on important events' },
  locations: { title: 'Locations', subtitle: 'Manage warehouses and stores' },
  analytics: { title: 'Analytics', subtitle: 'Business insights and reports' },
  users: { title: 'User Management', subtitle: 'Manage staff and permissions' },
  settings: { title: 'Settings', subtitle: 'Configure your preferences' },
};

function Index() {
  const [activeView, setActiveView] = useState('dashboard');
  const [alertCount, setAlertCount] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const loadAlertCount = async () => {
      const count = alertService.getCriticalCount();
      setAlertCount(count);
    };
    loadAlertCount();
  }, [activeView]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate data refresh
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView onNavigate={setActiveView} />;
      case 'inventory':
        return <InventoryView />;
      case 'orders':
        return <OrdersView />;
      case 'alerts':
        return <AlertsView />;
      case 'locations':
        return (
          <PlaceholderView
            title="Location Management"
            description="Manage your warehouses, stores, and distribution centers from one place."
            icon={Warehouse}
          />
        );
      case 'analytics':
        return (
          <PlaceholderView
            title="Analytics Dashboard"
            description="View sales trends, inventory metrics, and business insights."
            icon={BarChart3}
          />
        );
      case 'users':
        return (
          <PlaceholderView
            title="User Management"
            description="Manage staff accounts, roles, and access permissions."
            icon={Users}
          />
        );
      case 'settings':
        return (
          <PlaceholderView
            title="System Settings"
            description="Configure notifications, integrations, and system preferences."
            icon={Settings}
          />
        );
      default:
        return <DashboardView onNavigate={setActiveView} />;
    }
  };

  const currentView = viewConfig[activeView] || viewConfig.dashboard;

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        alertCount={alertCount}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          title={currentView.title}
          subtitle={currentView.subtitle}
          alertCount={alertCount}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          onNotificationsClick={() => setActiveView('alerts')}
          onNavigate={setActiveView}
        />
        <main className="flex-1 overflow-y-auto">
          {renderView()}
        </main>
      </div>
    </div>
  );
}

export default Index;
