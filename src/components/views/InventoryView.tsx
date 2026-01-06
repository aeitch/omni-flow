import { useState, useEffect } from 'react';
import { Search, Filter, Download, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabaseInventoryService } from '@/services/supabaseInventoryService';
import { InventoryItem, Location } from '@/types';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

export function InventoryView() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [inventoryData, locationsData] = await Promise.all([
          supabaseInventoryService.getAll(),
          supabaseInventoryService.getLocations(),
        ]);
        setInventory(inventoryData);
        setLocations(locationsData);
      } catch (error) {
        console.error('Error loading inventory data:', error);
      }
    };
    loadData();
  }, []);

  const filteredInventory = inventory.filter((item) => {
    const matchesSearch =
      item.product.name.toLowerCase().includes(search.toLowerCase()) ||
      item.product.sku.toLowerCase().includes(search.toLowerCase());
    const matchesLocation = locationFilter === 'all' || item.location_id === locationFilter;
    const matchesStock =
      stockFilter === 'all' ||
      (stockFilter === 'low' && item.quantity < item.min_threshold) ||
      (stockFilter === 'normal' && item.quantity >= item.min_threshold);

    return matchesSearch && matchesLocation && matchesStock;
  });

  const getStockStatus = (item: InventoryItem) => {
    if (item.quantity < item.min_threshold) return 'critical';
    if (item.quantity < item.min_threshold * 1.5) return 'low';
    return 'normal';
  };

  const getStockBadge = (status: string) => {
    switch (status) {
      case 'critical':
        return 'bg-destructive/10 text-destructive';
      case 'low':
        return 'bg-warning/10 text-warning';
      default:
        return 'bg-success/10 text-success';
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Inventory Management</h1>
          <p className="text-muted-foreground">
            Track and manage stock across {locations.length} locations
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by product name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Select value={locationFilter} onValueChange={setLocationFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Locations" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {locations.map((loc) => (
                <SelectItem key={loc.id} value={loc.id}>
                  {loc.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={stockFilter} onValueChange={setStockFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Stock Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stock</SelectItem>
              <SelectItem value="low">Low Stock</SelectItem>
              <SelectItem value="normal">Normal Stock</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-xl border border-border">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Location</th>
              <th>Quantity</th>
              <th>Status</th>
              <th>Last Updated</th>
            </tr>
          </thead>
          <tbody>
            {filteredInventory.map((item) => {
              const status = getStockStatus(item);
              const percentage = Math.min((item.quantity / item.max_threshold) * 100, 100);

              return (
                <tr key={item.id} className="cursor-pointer">
                  <td>
                    <div>
                      <p className="font-medium text-foreground">{item.product.name}</p>
                      <p className="text-xs text-muted-foreground">{item.product.category}</p>
                    </div>
                  </td>
                  <td>
                    <span className="font-mono text-sm">{item.product.sku}</span>
                  </td>
                  <td>
                    <div>
                      <p className="text-sm text-foreground">{item.location.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{item.location.type}</p>
                    </div>
                  </td>
                  <td>
                    <div className="w-32">
                      <div className="flex items-center justify-between text-sm">
                        <span className={cn(
                          'font-bold',
                          status === 'critical' && 'text-destructive'
                        )}>
                          {item.quantity}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          /{item.max_threshold}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all',
                            status === 'critical' ? 'bg-destructive' :
                            status === 'low' ? 'bg-warning' : 'bg-primary'
                          )}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={cn('status-badge', getStockBadge(status))}>
                      {status === 'critical' ? 'Critical' : status === 'low' ? 'Low' : 'Normal'}
                    </span>
                  </td>
                  <td>
                    <span className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(item.last_updated), { addSuffix: true })}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredInventory.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            No inventory items found matching your criteria.
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Showing {filteredInventory.length} of {inventory.length} items
        </span>
        <span>
          {inventory.filter((i) => i.quantity < i.min_threshold).length} items below threshold
        </span>
      </div>
    </div>
  );
}
