import { apiClient } from './api';
import {
  SalesOrder,
  SalesOrderItem,
  CreateSalesOrderRequest,
  UpdateSalesOrderRequest,
  CreateSalesOrderItemRequest,
} from '@/models/sales-order.model';

export const salesOrderService = {
  list: async (
    clientId: string,
    page: number = 1,
    pageSize: number = 20,
    shopId?: string
  ): Promise<{ data: SalesOrder[]; total: number }> => {
    const params: Record<string, any> = {
      limit: pageSize,
      offset: (page - 1) * pageSize,
    };
    if (shopId) params.shopId = shopId;

    const response = await apiClient.get<{ data: SalesOrder[]; meta: { total: number } }>(
      `/api/v1/clients/${clientId}/sales-orders`,
      { params }
    );
    return {
      data: response.data.data ?? [],
      total: response.data.meta.total,
    };
  },

  get: async (clientId: string, orderId: string): Promise<SalesOrder> => {
    const response = await apiClient.get<{ data: SalesOrder }>(
      `/api/v1/clients/${clientId}/sales-orders/${orderId}`
    );
    return response.data.data;
  },

  create: async (clientId: string, data: CreateSalesOrderRequest): Promise<SalesOrder> => {
    const response = await apiClient.post<{ data: SalesOrder }>(
      `/api/v1/clients/${clientId}/sales-orders`,
      data
    );
    return response.data.data;
  },

  update: async (
    clientId: string,
    orderId: string,
    data: UpdateSalesOrderRequest
  ): Promise<SalesOrder> => {
    const response = await apiClient.put<{ data: SalesOrder }>(
      `/api/v1/clients/${clientId}/sales-orders/${orderId}`,
      data
    );
    return response.data.data;
  },

  delete: async (clientId: string, orderId: string): Promise<void> => {
    await apiClient.delete(`/api/v1/clients/${clientId}/sales-orders/${orderId}`);
  },

  confirm: async (clientId: string, orderId: string): Promise<SalesOrder> => {
    const response = await apiClient.post<{ data: SalesOrder }>(
      `/api/v1/clients/${clientId}/sales-orders/${orderId}/confirm`
    );
    return response.data.data;
  },

  cancel: async (clientId: string, orderId: string): Promise<SalesOrder> => {
    const response = await apiClient.post<{ data: SalesOrder }>(
      `/api/v1/clients/${clientId}/sales-orders/${orderId}/cancel`
    );
    return response.data.data;
  },

  fulfill: async (
    clientId: string,
    orderId: string,
    items: { itemId: string; quantityFulfilled: number }[]
  ): Promise<SalesOrder> => {
    const response = await apiClient.post<{ data: SalesOrder }>(
      `/api/v1/clients/${clientId}/sales-orders/${orderId}/fulfill`,
      items
    );
    return response.data.data;
  },

  addItem: async (
    clientId: string,
    orderId: string,
    item: CreateSalesOrderItemRequest
  ): Promise<SalesOrderItem> => {
    const response = await apiClient.post<{ data: SalesOrderItem }>(
      `/api/v1/clients/${clientId}/sales-orders/${orderId}/items`,
      item
    );
    return response.data.data;
  },

  removeItem: async (clientId: string, orderId: string, itemId: string): Promise<void> => {
    await apiClient.delete(
      `/api/v1/clients/${clientId}/sales-orders/${orderId}/items/${itemId}`
    );
  },

  listItems: async (clientId: string, orderId: string): Promise<SalesOrderItem[]> => {
    const response = await apiClient.get<{ data: SalesOrderItem[] }>(
      `/api/v1/clients/${clientId}/sales-orders/${orderId}/items`
    );
    return response.data.data;
  },
};
