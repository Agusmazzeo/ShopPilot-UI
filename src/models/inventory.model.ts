export interface InventoryLevel {
  variantId: string;
  shopId: string;
  quantity: number;
  lastUpdated: string;
}

export interface InventoryMovement {
  id: string;
  variantId: string;
  shopId: string;
  movementType: 'adjustment' | 'sale' | 'purchase' | 'transfer';
  quantity: number;
  reason?: string;
  createdAt: string;
}

export interface InventoryAlert {
  variantId: string;
  shopId: string;
  lowStockThreshold: number;
  enabled: boolean;
}

export interface AdjustInventoryRequest {
  delta: number;
  reason?: string;
}

export interface SetInventoryRequest {
  quantity: number;
}

export interface LowStockItem {
  variantId: string;
  variantName: string;
  sku: string;
  productName: string;
  currentQuantity: number;
  threshold: number;
  shopId: string;
}
