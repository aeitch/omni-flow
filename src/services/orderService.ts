// Order Service Module - Simulates microservice boundary
import { Order, OrderStatus, OrderItem } from '@/types';
import { orders as mockOrders } from './mockData';
import { inventoryService } from './inventoryService';

class OrderService {
  private orders: Order[] = [...mockOrders];

  async getAll(): Promise<Order[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.orders;
  }

  async getById(orderId: string): Promise<Order | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.orders.find(order => order.id === orderId) || null;
  }

  async getByStatus(status: OrderStatus): Promise<Order[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.orders.filter(order => order.status === status);
  }

  async getByLocation(locationId: string): Promise<Order[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.orders.filter(order => order.location_id === locationId);
  }

  async updateStatus(orderId: string, newStatus: OrderStatus): Promise<Order | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const index = this.orders.findIndex(order => order.id === orderId);
    if (index === -1) return null;

    const previousStatus = this.orders[index].status;
    
    // If cancelling, release reserved stock back to inventory
    if (newStatus === 'cancelled' && previousStatus !== 'cancelled') {
      for (const item of this.orders[index].items) {
        await inventoryService.releaseStock(
          item.product_id,
          this.orders[index].location_id,
          item.quantity
        );
      }
    }

    this.orders[index] = {
      ...this.orders[index],
      status: newStatus,
      updated_at: new Date().toISOString(),
    };

    return this.orders[index];
  }

  async createOrder(
    customerName: string,
    customerEmail: string,
    items: Omit<OrderItem, 'id'>[],
    locationId: string
  ): Promise<Order | null> {
    await new Promise(resolve => setTimeout(resolve, 100));

    // Verify and reserve stock for all items
    for (const item of items) {
      const reserved = await inventoryService.reserveStock(
        item.product_id,
        locationId,
        item.quantity
      );
      if (!reserved) {
        // Rollback any reservations made
        return null;
      }
    }

    const location = inventoryService.getLocations().find(l => l.id === locationId);
    if (!location) return null;

    const orderNumber = `OMR-2025-${String(this.orders.length + 1).padStart(4, '0')}`;
    const totalAmount = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      order_number: orderNumber,
      customer_name: customerName,
      customer_email: customerEmail,
      status: 'pending',
      items: items.map((item, idx) => ({ ...item, id: `oi-${Date.now()}-${idx}` })),
      total_amount: totalAmount,
      location_id: locationId,
      location: location,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.orders.unshift(newOrder);
    return newOrder;
  }

  getRecentOrders(limit: number = 5): Order[] {
    return this.orders.slice(0, limit);
  }

  getOrderStats() {
    const total = this.orders.length;
    const pending = this.orders.filter(o => o.status === 'pending').length;
    const processing = this.orders.filter(o => o.status === 'processing').length;
    const shipped = this.orders.filter(o => o.status === 'shipped').length;
    const delivered = this.orders.filter(o => o.status === 'delivered').length;
    const cancelled = this.orders.filter(o => o.status === 'cancelled').length;
    const totalRevenue = this.orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total_amount, 0);

    return { total, pending, processing, shipped, delivered, cancelled, totalRevenue };
  }
}

export const orderService = new OrderService();
