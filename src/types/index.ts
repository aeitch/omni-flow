// Core domain types for Omni Market Retail

export type UserRole = 'admin' | 'manager' | 'staff';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  location_id: string;
  created_at: string;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  type: 'warehouse' | 'store' | 'distribution';
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  image_url?: string;
}

export interface InventoryItem {
  id: string;
  product_id: string;
  product: Product;
  location_id: string;
  location: Location;
  quantity: number;
  min_threshold: number;
  max_threshold: number;
  last_updated: string;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: string;
  product_id: string;
  product: Product;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  status: OrderStatus;
  items: OrderItem[];
  total_amount: number;
  location_id: string;
  location: Location;
  created_at: string;
  updated_at: string;
}

export interface Alert {
  id: string;
  type: 'low_stock' | 'order_delayed' | 'system' | 'success';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  timestamp: string;
  read: boolean;
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  lowStockItems: number;
  revenueChange: number;
  ordersChange: number;
}
