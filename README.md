# Omni Market Retail

A modern, role-based retail management dashboard for inventory tracking, order management, and real-time alerts across multiple locations.

## Overview

Omni Market Retail is a comprehensive retail operations platform designed to streamline inventory management, order processing, and operational alerts for multi-location retail businesses. The system implements role-based access control (RBAC) ensuring staff members only access data relevant to their assigned location, while managers and admins have full visibility across all locations.

## Features

- **Dashboard Analytics** - Real-time metrics including revenue, orders, pending orders, and low stock alerts
- **Inventory Management** - Track stock levels across multiple locations with threshold-based alerts
- **Order Processing** - Manage orders through their lifecycle (pending → processing → shipped → delivered)
- **Alert System** - Automated notifications for low stock, delayed orders, and system events
- **Role-Based Access Control** - Three-tier permission system (Admin, Manager, Staff)
- **Multi-Location Support** - Warehouses, stores, and distribution centers

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui components
- **State Management**: TanStack React Query
- **Backend**: Supabase (PostgreSQL, Auth, Row Level Security)
- **Charts**: Recharts
- **Routing**: React Router DOM

## Prerequisites

- Node.js 18+ 
- npm or bun

## Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd omni-market-retail
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to `http://localhost:8080`

## Database Schema

The application uses the following core tables:

| Table | Description |
|-------|-------------|
| `profiles` | User profiles linked to authentication |
| `user_roles` | Role assignments (admin, manager, staff) |
| `locations` | Warehouses, stores, distribution centers |
| `products` | Product catalog with SKU, pricing, categories |
| `inventory` | Stock levels per product per location |
| `orders` | Customer orders with status tracking |
| `order_items` | Line items for each order |
| `alerts` | System notifications and warnings |

## Role Permissions

| Role | Inventory | Orders | Alerts | Scope |
|------|-----------|--------|--------|-------|
| Admin | Full CRUD | Full CRUD | Full CRUD | All locations |
| Manager | Full CRUD | Full CRUD | Full CRUD | All locations |
| Staff | Read only | Read/Update own | Read/Update own | Assigned location only |

## Project Structure

```
src/
├── components/
│   ├── dashboard/      # Dashboard widgets (stats, charts, alerts)
│   ├── layout/         # Header, Sidebar components
│   ├── ui/             # shadcn/ui components
│   └── views/          # Main view components
├── services/           # API service layers
├── types/              # TypeScript type definitions
├── hooks/              # Custom React hooks
└── pages/              # Route pages
```

## Build for Production

```bash
npm run build
```

The build output will be in the `dist/` directory, ready for deployment to any static hosting service.

## License

MIT
