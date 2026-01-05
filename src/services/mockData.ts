import { Location, Product, InventoryItem, Order, Alert, DashboardMetrics } from '@/types';

export const locations: Location[] = [
  { id: 'loc-1', name: 'Main Warehouse', address: '123 Industrial Blvd, Chicago, IL', type: 'warehouse' },
  { id: 'loc-2', name: 'Downtown Store', address: '456 Main St, Chicago, IL', type: 'store' },
  { id: 'loc-3', name: 'Suburban Outlet', address: '789 Mall Way, Naperville, IL', type: 'store' },
  { id: 'loc-4', name: 'Distribution Center', address: '321 Logistics Ave, Gary, IN', type: 'distribution' },
];

export const products: Product[] = [
  { id: 'prod-1', sku: 'ELEC-001', name: 'Wireless Bluetooth Headphones', category: 'Electronics', price: 79.99, cost: 35.00 },
  { id: 'prod-2', sku: 'ELEC-002', name: 'USB-C Fast Charger', category: 'Electronics', price: 29.99, cost: 12.00 },
  { id: 'prod-3', sku: 'APRL-001', name: 'Classic Denim Jacket', category: 'Apparel', price: 89.99, cost: 40.00 },
  { id: 'prod-4', sku: 'APRL-002', name: 'Cotton T-Shirt Pack (3)', category: 'Apparel', price: 34.99, cost: 15.00 },
  { id: 'prod-5', sku: 'HOME-001', name: 'Smart LED Bulb Set', category: 'Home', price: 49.99, cost: 20.00 },
  { id: 'prod-6', sku: 'HOME-002', name: 'Stainless Steel Cookware Set', category: 'Home', price: 149.99, cost: 65.00 },
  { id: 'prod-7', sku: 'SPRT-001', name: 'Yoga Mat Premium', category: 'Sports', price: 44.99, cost: 18.00 },
  { id: 'prod-8', sku: 'SPRT-002', name: 'Resistance Band Set', category: 'Sports', price: 24.99, cost: 8.00 },
];

export const inventoryItems: InventoryItem[] = [
  { id: 'inv-1', product_id: 'prod-1', product: products[0], location_id: 'loc-1', location: locations[0], quantity: 245, min_threshold: 50, max_threshold: 500, last_updated: '2025-01-05T10:30:00Z' },
  { id: 'inv-2', product_id: 'prod-2', product: products[1], location_id: 'loc-1', location: locations[0], quantity: 12, min_threshold: 100, max_threshold: 1000, last_updated: '2025-01-05T09:15:00Z' },
  { id: 'inv-3', product_id: 'prod-3', product: products[2], location_id: 'loc-2', location: locations[1], quantity: 67, min_threshold: 30, max_threshold: 200, last_updated: '2025-01-05T08:45:00Z' },
  { id: 'inv-4', product_id: 'prod-4', product: products[3], location_id: 'loc-2', location: locations[1], quantity: 8, min_threshold: 50, max_threshold: 300, last_updated: '2025-01-05T11:00:00Z' },
  { id: 'inv-5', product_id: 'prod-5', product: products[4], location_id: 'loc-3', location: locations[2], quantity: 156, min_threshold: 40, max_threshold: 400, last_updated: '2025-01-04T16:20:00Z' },
  { id: 'inv-6', product_id: 'prod-6', product: products[5], location_id: 'loc-1', location: locations[0], quantity: 23, min_threshold: 20, max_threshold: 150, last_updated: '2025-01-05T07:30:00Z' },
  { id: 'inv-7', product_id: 'prod-7', product: products[6], location_id: 'loc-3', location: locations[2], quantity: 89, min_threshold: 25, max_threshold: 200, last_updated: '2025-01-04T14:10:00Z' },
  { id: 'inv-8', product_id: 'prod-8', product: products[7], location_id: 'loc-4', location: locations[3], quantity: 5, min_threshold: 75, max_threshold: 500, last_updated: '2025-01-05T12:00:00Z' },
];

export const orders: Order[] = [
  {
    id: 'ord-1',
    order_number: 'OMR-2025-0001',
    customer_name: 'John Smith',
    customer_email: 'john.smith@email.com',
    status: 'processing',
    items: [
      { id: 'oi-1', product_id: 'prod-1', product: products[0], quantity: 2, unit_price: 79.99 },
      { id: 'oi-2', product_id: 'prod-2', product: products[1], quantity: 1, unit_price: 29.99 },
    ],
    total_amount: 189.97,
    location_id: 'loc-2',
    location: locations[1],
    created_at: '2025-01-05T09:00:00Z',
    updated_at: '2025-01-05T09:30:00Z',
  },
  {
    id: 'ord-2',
    order_number: 'OMR-2025-0002',
    customer_name: 'Emily Davis',
    customer_email: 'emily.d@email.com',
    status: 'pending',
    items: [
      { id: 'oi-3', product_id: 'prod-3', product: products[2], quantity: 1, unit_price: 89.99 },
    ],
    total_amount: 89.99,
    location_id: 'loc-3',
    location: locations[2],
    created_at: '2025-01-05T10:15:00Z',
    updated_at: '2025-01-05T10:15:00Z',
  },
  {
    id: 'ord-3',
    order_number: 'OMR-2025-0003',
    customer_name: 'Michael Chen',
    customer_email: 'm.chen@email.com',
    status: 'shipped',
    items: [
      { id: 'oi-4', product_id: 'prod-5', product: products[4], quantity: 3, unit_price: 49.99 },
      { id: 'oi-5', product_id: 'prod-6', product: products[5], quantity: 1, unit_price: 149.99 },
    ],
    total_amount: 299.96,
    location_id: 'loc-1',
    location: locations[0],
    created_at: '2025-01-04T14:00:00Z',
    updated_at: '2025-01-05T08:00:00Z',
  },
  {
    id: 'ord-4',
    order_number: 'OMR-2025-0004',
    customer_name: 'Sarah Johnson',
    customer_email: 'sarah.j@email.com',
    status: 'delivered',
    items: [
      { id: 'oi-6', product_id: 'prod-7', product: products[6], quantity: 2, unit_price: 44.99 },
    ],
    total_amount: 89.98,
    location_id: 'loc-3',
    location: locations[2],
    created_at: '2025-01-03T11:30:00Z',
    updated_at: '2025-01-05T06:00:00Z',
  },
  {
    id: 'ord-5',
    order_number: 'OMR-2025-0005',
    customer_name: 'Robert Williams',
    customer_email: 'r.williams@email.com',
    status: 'pending',
    items: [
      { id: 'oi-7', product_id: 'prod-4', product: products[3], quantity: 5, unit_price: 34.99 },
      { id: 'oi-8', product_id: 'prod-8', product: products[7], quantity: 2, unit_price: 24.99 },
    ],
    total_amount: 224.93,
    location_id: 'loc-2',
    location: locations[1],
    created_at: '2025-01-05T11:45:00Z',
    updated_at: '2025-01-05T11:45:00Z',
  },
];

export const alerts: Alert[] = [
  {
    id: 'alert-1',
    type: 'low_stock',
    title: 'Critical: USB-C Fast Charger',
    message: 'Stock at 12 units (threshold: 100) at Main Warehouse',
    severity: 'critical',
    timestamp: '2025-01-05T09:15:00Z',
    read: false,
  },
  {
    id: 'alert-2',
    type: 'low_stock',
    title: 'Low Stock: Cotton T-Shirt Pack',
    message: 'Stock at 8 units (threshold: 50) at Downtown Store',
    severity: 'critical',
    timestamp: '2025-01-05T11:00:00Z',
    read: false,
  },
  {
    id: 'alert-3',
    type: 'low_stock',
    title: 'Low Stock: Resistance Band Set',
    message: 'Stock at 5 units (threshold: 75) at Distribution Center',
    severity: 'critical',
    timestamp: '2025-01-05T12:00:00Z',
    read: false,
  },
  {
    id: 'alert-4',
    type: 'order_delayed',
    title: 'Order Processing Delayed',
    message: 'Order OMR-2025-0002 pending for over 1 hour',
    severity: 'warning',
    timestamp: '2025-01-05T11:30:00Z',
    read: false,
  },
  {
    id: 'alert-5',
    type: 'success',
    title: 'Order Delivered',
    message: 'Order OMR-2025-0004 successfully delivered to customer',
    severity: 'info',
    timestamp: '2025-01-05T06:00:00Z',
    read: true,
  },
];

export const dashboardMetrics: DashboardMetrics = {
  totalRevenue: 894.83,
  totalOrders: 5,
  pendingOrders: 2,
  lowStockItems: 3,
  revenueChange: 12.5,
  ordersChange: 8.3,
};
