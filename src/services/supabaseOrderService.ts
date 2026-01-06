import { supabase } from '@/integrations/supabase/client';
import { Order, OrderStatus, OrderItem, Location, Product } from '@/types';
import { supabaseInventoryService } from './supabaseInventoryService';

class SupabaseOrderService {
  private mapToOrder(row: any, orderItems: any[]): Order {
    return {
      id: row.id,
      order_number: row.order_number,
      customer_name: row.customer_name,
      customer_email: row.customer_email,
      status: row.status as OrderStatus,
      items: orderItems.map(item => ({
        id: item.id,
        product_id: item.product_id,
        product: {
          id: item.products.id,
          sku: item.products.sku,
          name: item.products.name,
          category: item.products.category,
          price: Number(item.products.price),
          cost: Number(item.products.cost),
          image_url: item.products.image_url,
        },
        quantity: item.quantity,
        unit_price: Number(item.unit_price),
      })),
      total_amount: Number(row.total_amount),
      location_id: row.location_id,
      location: {
        id: row.locations.id,
        name: row.locations.name,
        address: row.locations.address,
        type: row.locations.type as Location['type'],
      },
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  async getAll(): Promise<Order[]> {
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select(`
        *,
        locations (*)
      `)
      .order('created_at', { ascending: false });

    if (ordersError) throw ordersError;

    const result: Order[] = [];
    for (const order of orders || []) {
      const { data: items, error: itemsError } = await supabase
        .from('order_items')
        .select(`
          *,
          products (*)
        `)
        .eq('order_id', order.id);

      if (itemsError) throw itemsError;
      result.push(this.mapToOrder(order, items || []));
    }

    return result;
  }

  async getById(orderId: string): Promise<Order | null> {
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select(`
        *,
        locations (*)
      `)
      .eq('id', orderId)
      .maybeSingle();

    if (orderError) throw orderError;
    if (!order) return null;

    const { data: items, error: itemsError } = await supabase
      .from('order_items')
      .select(`
        *,
        products (*)
      `)
      .eq('order_id', orderId);

    if (itemsError) throw itemsError;
    return this.mapToOrder(order, items || []);
  }

  async getByStatus(status: OrderStatus): Promise<Order[]> {
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select(`
        *,
        locations (*)
      `)
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (ordersError) throw ordersError;

    const result: Order[] = [];
    for (const order of orders || []) {
      const { data: items, error: itemsError } = await supabase
        .from('order_items')
        .select(`
          *,
          products (*)
        `)
        .eq('order_id', order.id);

      if (itemsError) throw itemsError;
      result.push(this.mapToOrder(order, items || []));
    }

    return result;
  }

  async getByLocation(locationId: string): Promise<Order[]> {
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select(`
        *,
        locations (*)
      `)
      .eq('location_id', locationId)
      .order('created_at', { ascending: false });

    if (ordersError) throw ordersError;

    const result: Order[] = [];
    for (const order of orders || []) {
      const { data: items, error: itemsError } = await supabase
        .from('order_items')
        .select(`
          *,
          products (*)
        `)
        .eq('order_id', order.id);

      if (itemsError) throw itemsError;
      result.push(this.mapToOrder(order, items || []));
    }

    return result;
  }

  async updateStatus(orderId: string, newStatus: OrderStatus): Promise<Order | null> {
    // Get current order to check previous status
    const currentOrder = await this.getById(orderId);
    if (!currentOrder) return null;

    const previousStatus = currentOrder.status;

    // If cancelling, release reserved stock back to inventory
    if (newStatus === 'cancelled' && previousStatus !== 'cancelled') {
      for (const item of currentOrder.items) {
        await supabaseInventoryService.releaseStock(
          item.product_id,
          currentOrder.location_id,
          item.quantity
        );
      }
    }

    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', orderId);

    if (error) throw error;
    return this.getById(orderId);
  }

  async createOrder(
    customerName: string,
    customerEmail: string,
    items: Omit<OrderItem, 'id' | 'product'>[],
    locationId: string
  ): Promise<Order | null> {
    // Verify and reserve stock for all items
    for (const item of items) {
      const reserved = await supabaseInventoryService.reserveStock(
        item.product_id,
        locationId,
        item.quantity
      );
      if (!reserved) {
        return null;
      }
    }

    // Get order count for order number
    const { count } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true });

    const orderNumber = `OMR-2025-${String((count || 0) + 1).padStart(4, '0')}`;
    const totalAmount = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

    const { data: newOrder, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_name: customerName,
        customer_email: customerEmail,
        status: 'pending',
        total_amount: totalAmount,
        location_id: locationId,
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // Insert order items
    const orderItems = items.map(item => ({
      order_id: newOrder.id,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    return this.getById(newOrder.id);
  }

  async getRecentOrders(limit: number = 5): Promise<Order[]> {
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select(`
        *,
        locations (*)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (ordersError) throw ordersError;

    const result: Order[] = [];
    for (const order of orders || []) {
      const { data: items, error: itemsError } = await supabase
        .from('order_items')
        .select(`
          *,
          products (*)
        `)
        .eq('order_id', order.id);

      if (itemsError) throw itemsError;
      result.push(this.mapToOrder(order, items || []));
    }

    return result;
  }

  async getOrderStats() {
    const { data: orders, error } = await supabase
      .from('orders')
      .select('status, total_amount');

    if (error) throw error;

    const allOrders = orders || [];
    const total = allOrders.length;
    const pending = allOrders.filter(o => o.status === 'pending').length;
    const processing = allOrders.filter(o => o.status === 'processing').length;
    const shipped = allOrders.filter(o => o.status === 'shipped').length;
    const delivered = allOrders.filter(o => o.status === 'delivered').length;
    const cancelled = allOrders.filter(o => o.status === 'cancelled').length;
    const totalRevenue = allOrders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total_amount), 0);

    return { total, pending, processing, shipped, delivered, cancelled, totalRevenue };
  }
}

export const supabaseOrderService = new SupabaseOrderService();
