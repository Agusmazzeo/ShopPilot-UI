export type SalesOrderStatus = 'draft' | 'confirmed' | 'processing' | 'partially_fulfilled' | 'fulfilled' | 'cancelled';

export interface SalesOrder {
  id: string;
  clientId: string;
  customerId: string;
  orderNumber: string;
  status: SalesOrderStatus;
  orderDate: string;
  subtotal: number;
  taxAmount: number;
  shippingAmount: number;
  totalAmount: number;
  shippingAddress?: string;
  billingAddress?: string;
  notes?: string;
  items: SalesOrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface SalesOrderItem {
  id: string;
  salesOrderId: string;
  variantId: string;
  quantityOrdered: number;
  quantityFulfilled: number;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  totalPrice: number;
}

export interface CreateSalesOrderRequest {
  customerId: string;
  items: CreateSalesOrderItemRequest[];
}

export interface CreateSalesOrderItemRequest {
  variantId: string;
  quantity: number;
  unitPrice: number;
}

export interface UpdateSalesOrderRequest {
  customerId?: string;
  status?: string;
}
