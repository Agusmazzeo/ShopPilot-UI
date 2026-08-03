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
  paymentStatus?: string;
  shippingStatus?: string;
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
  shopId: string;
  orderDate: string;       // ISO string
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  notes?: string;
  items: CreateSalesOrderItemRequest[];
}

export interface CreateSalesOrderItemRequest {
  variantId: string;
  quantityOrdered: number;  // was: quantity
  unitPrice: number;
  totalPrice: number;       // = quantityOrdered * unitPrice
}

export interface UpdateSalesOrderRequest {
  notes?: string;
}
