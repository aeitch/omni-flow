// Inventory Service Module - Simulates microservice boundary
import { InventoryItem, Product, Location } from '@/types';
import { inventoryItems as mockInventory, products, locations } from './mockData';

class InventoryService {
  private inventory: InventoryItem[] = [...mockInventory];

  async getAll(): Promise<InventoryItem[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.inventory;
  }

  async getByLocation(locationId: string): Promise<InventoryItem[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.inventory.filter(item => item.location_id === locationId);
  }

  async getLowStock(): Promise<InventoryItem[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.inventory.filter(item => item.quantity < item.min_threshold);
  }

  async updateQuantity(itemId: string, newQuantity: number): Promise<InventoryItem | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const index = this.inventory.findIndex(item => item.id === itemId);
    if (index === -1) return null;

    this.inventory[index] = {
      ...this.inventory[index],
      quantity: newQuantity,
      last_updated: new Date().toISOString(),
    };
    return this.inventory[index];
  }

  async reserveStock(productId: string, locationId: string, quantity: number): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const item = this.inventory.find(
      i => i.product_id === productId && i.location_id === locationId
    );
    
    if (!item || item.quantity < quantity) return false;

    item.quantity -= quantity;
    item.last_updated = new Date().toISOString();
    return true;
  }

  async releaseStock(productId: string, locationId: string, quantity: number): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const item = this.inventory.find(
      i => i.product_id === productId && i.location_id === locationId
    );
    
    if (!item) return false;

    item.quantity += quantity;
    item.last_updated = new Date().toISOString();
    return true;
  }

  getProducts(): Product[] {
    return products;
  }

  getLocations(): Location[] {
    return locations;
  }
}

export const inventoryService = new InventoryService();
