import { supabase } from '@/integrations/supabase/client';
import { InventoryItem, Product, Location } from '@/types';

class SupabaseInventoryService {
  private mapToInventoryItem(row: any): InventoryItem {
    return {
      id: row.id,
      product_id: row.product_id,
      product: {
        id: row.products.id,
        sku: row.products.sku,
        name: row.products.name,
        category: row.products.category,
        price: Number(row.products.price),
        cost: Number(row.products.cost),
        image_url: row.products.image_url,
      },
      location_id: row.location_id,
      location: {
        id: row.locations.id,
        name: row.locations.name,
        address: row.locations.address,
        type: row.locations.type as Location['type'],
      },
      quantity: row.quantity,
      min_threshold: row.min_threshold,
      max_threshold: row.max_threshold,
      last_updated: row.last_updated,
    };
  }

  async getAll(): Promise<InventoryItem[]> {
    const { data, error } = await supabase
      .from('inventory')
      .select(`
        *,
        products (*),
        locations (*)
      `);

    if (error) throw error;
    return (data || []).map(row => this.mapToInventoryItem(row));
  }

  async getByLocation(locationId: string): Promise<InventoryItem[]> {
    const { data, error } = await supabase
      .from('inventory')
      .select(`
        *,
        products (*),
        locations (*)
      `)
      .eq('location_id', locationId);

    if (error) throw error;
    return (data || []).map(row => this.mapToInventoryItem(row));
  }

  async getLowStock(): Promise<InventoryItem[]> {
    const { data, error } = await supabase
      .from('inventory')
      .select(`
        *,
        products (*),
        locations (*)
      `);

    if (error) throw error;
    return (data || [])
      .filter(item => item.quantity < item.min_threshold)
      .map(row => this.mapToInventoryItem(row));
  }

  async updateQuantity(itemId: string, newQuantity: number): Promise<InventoryItem | null> {
    const { data, error } = await supabase
      .from('inventory')
      .update({ quantity: newQuantity, last_updated: new Date().toISOString() })
      .eq('id', itemId)
      .select(`
        *,
        products (*),
        locations (*)
      `)
      .maybeSingle();

    if (error) throw error;
    return data ? this.mapToInventoryItem(data) : null;
  }

  async reserveStock(productId: string, locationId: string, quantity: number): Promise<boolean> {
    const { data: item, error: fetchError } = await supabase
      .from('inventory')
      .select('id, quantity')
      .eq('product_id', productId)
      .eq('location_id', locationId)
      .maybeSingle();

    if (fetchError || !item || item.quantity < quantity) return false;

    const { error: updateError } = await supabase
      .from('inventory')
      .update({ quantity: item.quantity - quantity, last_updated: new Date().toISOString() })
      .eq('id', item.id);

    return !updateError;
  }

  async releaseStock(productId: string, locationId: string, quantity: number): Promise<boolean> {
    const { data: item, error: fetchError } = await supabase
      .from('inventory')
      .select('id, quantity')
      .eq('product_id', productId)
      .eq('location_id', locationId)
      .maybeSingle();

    if (fetchError || !item) return false;

    const { error: updateError } = await supabase
      .from('inventory')
      .update({ quantity: item.quantity + quantity, last_updated: new Date().toISOString() })
      .eq('id', item.id);

    return !updateError;
  }

  async getProducts(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*');

    if (error) throw error;
    return (data || []).map(row => ({
      id: row.id,
      sku: row.sku,
      name: row.name,
      category: row.category,
      price: Number(row.price),
      cost: Number(row.cost),
      image_url: row.image_url,
    }));
  }

  async getLocations(): Promise<Location[]> {
    const { data, error } = await supabase
      .from('locations')
      .select('*');

    if (error) throw error;
    return (data || []).map(row => ({
      id: row.id,
      name: row.name,
      address: row.address,
      type: row.type as Location['type'],
    }));
  }
}

export const supabaseInventoryService = new SupabaseInventoryService();
