export type PurchaseOrderStatus = 'draft' | 'submitted' | 'partially_received' | 'received' | 'cancelled';

export interface PurchaseOrder {
  id: string;
  clientId: string;
  supplierId: string;
  shopId?: string;
  orderNumber: string;
  poNumber: string;
  status: PurchaseOrderStatus;
  orderDate: string;
  expectedDeliveryDate?: string;
  receivedDate?: string;
  totalAmount: number;
  notes?: string;
  items: PurchaseOrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrderItem {
  id: string;
  purchaseOrderId: string;
  variantId: string;
  quantityOrdered: number;
  quantityReceived: number;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  totalPrice: number;
  totalCost: number;
}

export interface CreatePurchaseOrderRequest {
  supplierId: string;
  shopId: string;
  orderDate: string;
  totalAmount: number;
  notes?: string;
  items: CreatePurchaseOrderItemRequest[];
}

export interface CreatePurchaseOrderItemRequest {
  variantId: string;
  quantityOrdered: number;
  unitPrice: number;
  totalPrice: number;
}

export interface UpdatePurchaseOrderRequest {
  supplierId?: string;
  status?: string;
}
