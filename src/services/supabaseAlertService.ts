import { supabase } from '@/integrations/supabase/client';
import { Alert } from '@/types';
import { supabaseInventoryService } from './supabaseInventoryService';

class SupabaseAlertService {
  private mapToAlert(row: any): Alert {
    return {
      id: row.id,
      type: row.type as Alert['type'],
      title: row.title,
      message: row.message,
      severity: row.severity as Alert['severity'],
      timestamp: row.created_at,
      read: row.read,
    };
  }

  async getAll(): Promise<Alert[]> {
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(row => this.mapToAlert(row));
  }

  async getUnread(): Promise<Alert[]> {
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .eq('read', false)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(row => this.mapToAlert(row));
  }

  async getBySeverity(severity: Alert['severity']): Promise<Alert[]> {
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .eq('severity', severity)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(row => this.mapToAlert(row));
  }

  async markAsRead(alertId: string): Promise<void> {
    const { error } = await supabase
      .from('alerts')
      .update({ read: true })
      .eq('id', alertId);

    if (error) throw error;
  }

  async markAllAsRead(): Promise<void> {
    const { error } = await supabase
      .from('alerts')
      .update({ read: true })
      .eq('read', false);

    if (error) throw error;
  }

  async generateLowStockAlerts(): Promise<Alert[]> {
    const lowStockItems = await supabaseInventoryService.getLowStock();
    const existingAlerts = await this.getAll();
    const newAlerts: Alert[] = [];

    for (const item of lowStockItems) {
      const existingAlert = existingAlerts.find(
        a => a.type === 'low_stock' && a.message.includes(item.product.name)
      );

      if (!existingAlert) {
        const isCritical = item.quantity < item.min_threshold * 0.5;
        const alertData = {
          type: 'low_stock',
          title: `${isCritical ? 'Critical' : 'Low Stock'}: ${item.product.name}`,
          message: `Stock at ${item.quantity} units (threshold: ${item.min_threshold}) at ${item.location.name}`,
          severity: isCritical ? 'critical' : 'warning',
          location_id: item.location_id,
        };

        const { data, error } = await supabase
          .from('alerts')
          .insert(alertData)
          .select()
          .single();

        if (!error && data) {
          newAlerts.push(this.mapToAlert(data));
        }
      }
    }

    return newAlerts;
  }

  async getCriticalCount(): Promise<number> {
    const { count, error } = await supabase
      .from('alerts')
      .select('*', { count: 'exact', head: true })
      .eq('severity', 'critical')
      .eq('read', false);

    if (error) throw error;
    return count || 0;
  }
}

export const supabaseAlertService = new SupabaseAlertService();
