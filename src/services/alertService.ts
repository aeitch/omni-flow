// Alert Service Module - Aggregates alerts from other services
import { Alert } from '@/types';
import { alerts as mockAlerts } from './mockData';
import { inventoryService } from './inventoryService';

class AlertService {
  private alerts: Alert[] = [...mockAlerts];

  async getAll(): Promise<Alert[]> {
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.alerts.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  async getUnread(): Promise<Alert[]> {
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.alerts
      .filter(alert => !alert.read)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  async getBySeverity(severity: Alert['severity']): Promise<Alert[]> {
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.alerts.filter(alert => alert.severity === severity);
  }

  async markAsRead(alertId: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 50));
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) alert.read = true;
  }

  async markAllAsRead(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 50));
    this.alerts.forEach(alert => { alert.read = true; });
  }

  async generateLowStockAlerts(): Promise<Alert[]> {
    const lowStockItems = await inventoryService.getLowStock();
    const newAlerts: Alert[] = [];

    for (const item of lowStockItems) {
      const existingAlert = this.alerts.find(
        a => a.type === 'low_stock' && a.message.includes(item.product.name)
      );

      if (!existingAlert) {
        const isCritical = item.quantity < item.min_threshold * 0.5;
        const alert: Alert = {
          id: `alert-${Date.now()}-${item.id}`,
          type: 'low_stock',
          title: `${isCritical ? 'Critical' : 'Low Stock'}: ${item.product.name}`,
          message: `Stock at ${item.quantity} units (threshold: ${item.min_threshold}) at ${item.location.name}`,
          severity: isCritical ? 'critical' : 'warning',
          timestamp: new Date().toISOString(),
          read: false,
        };
        this.alerts.unshift(alert);
        newAlerts.push(alert);
      }
    }

    return newAlerts;
  }

  getCriticalCount(): number {
    return this.alerts.filter(a => a.severity === 'critical' && !a.read).length;
  }
}

export const alertService = new AlertService();
