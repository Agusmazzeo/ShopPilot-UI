import { apiClient } from './api';
import {
  PurchaseOrder,
  PurchaseOrderItem,
  CreatePurchaseOrderRequest,
  UpdatePurchaseOrderRequest,
  CreatePurchaseOrderItemRequest,
} from '@/models/purchase-order.model';

export const purchaseOrderService = {
  list: async (
    clientId: string,
    page: number = 1,
    pageSize: number = 20,
    shopId?: string
  ): Promise<{ data: PurchaseOrder[]; total: number }> => {
    const params: Record<string, any> = {
      limit: pageSize,
      offset: (page - 1) * pageSize,
    };
    if (shopId) params.shopId = shopId;

    const response = await apiClient.get<{ data: PurchaseOrder[]; meta: { total: number } }>(
      `/api/v1/clients/${clientId}/purchase-orders`,
      { params }
    );
    return {
      data: response.data.data ?? [],
      total: response.data.meta.total,
    };
  },

  get: async (clientId: string, orderId: string): Promise<PurchaseOrder> => {
    const response = await apiClient.get<{ data: PurchaseOrder }>(
      `/api/v1/clients/${clientId}/purchase-orders/${orderId}`
    );
    return response.data.data;
  },

  create: async (
    clientId: string,
    data: CreatePurchaseOrderRequest
  ): Promise<PurchaseOrder> => {
    const response = await apiClient.post<{ data: PurchaseOrder }>(
      `/api/v1/clients/${clientId}/purchase-orders`,
      data
    );
    return response.data.data;
  },

  update: async (
    clientId: string,
    orderId: string,
    data: UpdatePurchaseOrderRequest
  ): Promise<PurchaseOrder> => {
    const response = await apiClient.put<{ data: PurchaseOrder }>(
      `/api/v1/clients/${clientId}/purchase-orders/${orderId}`,
      data
    );
    return response.data.data;
  },

  delete: async (clientId: string, orderId: string): Promise<void> => {
    await apiClient.delete(`/api/v1/clients/${clientId}/purchase-orders/${orderId}`);
  },

  submit: async (clientId: string, orderId: string): Promise<PurchaseOrder> => {
    const response = await apiClient.post<{ data: PurchaseOrder }>(
      `/api/v1/clients/${clientId}/purchase-orders/${orderId}/submit`
    );
    return response.data.data;
  },

  cancel: async (clientId: string, orderId: string): Promise<PurchaseOrder> => {
    const response = await apiClient.post<{ data: PurchaseOrder }>(
      `/api/v1/clients/${clientId}/purchase-orders/${orderId}/cancel`
    );
    return response.data.data;
  },

  receive: async (
    clientId: string,
    orderId: string,
    items: { itemId: string; quantityReceived: number }[]
  ): Promise<PurchaseOrder> => {
    const response = await apiClient.post<{ data: PurchaseOrder }>(
      `/api/v1/clients/${clientId}/purchase-orders/${orderId}/receive`,
      items
    );
    return response.data.data;
  },

  addItem: async (
    clientId: string,
    orderId: string,
    item: CreatePurchaseOrderItemRequest
  ): Promise<PurchaseOrderItem> => {
    const response = await apiClient.post<{ data: PurchaseOrderItem }>(
      `/api/v1/clients/${clientId}/purchase-orders/${orderId}/items`,
      item
    );
    return response.data.data;
  },

  removeItem: async (
    clientId: string,
    orderId: string,
    itemId: string
  ): Promise<void> => {
    await apiClient.delete(
      `/api/v1/clients/${clientId}/purchase-orders/${orderId}/items/${itemId}`
    );
  },

  listItems: async (
    clientId: string,
    orderId: string
  ): Promise<PurchaseOrderItem[]> => {
    const response = await apiClient.get<{ data: PurchaseOrderItem[] }>(
      `/api/v1/clients/${clientId}/purchase-orders/${orderId}/items`
    );
    return response.data.data;
  },
};
