import { apiClient } from './api';
import {
  InventoryLevel,
  InventoryMovement,
  InventoryAlert,
  AdjustInventoryRequest,
  SetInventoryRequest,
  LowStockItem,
} from '@/models/inventory.model';

export const inventoryService = {
  // Adjust inventory
  adjustInventory: async (
    clientId: string,
    variantId: string,
    data: AdjustInventoryRequest
  ): Promise<InventoryLevel> => {
    const response = await apiClient.post<{ data: InventoryLevel }>(
      `/api/v1/clients/${clientId}/variants/${variantId}/inventory/adjust`,
      data
    );
    return response.data.data;
  },

  // Set inventory
  setInventory: async (
    clientId: string,
    variantId: string,
    data: SetInventoryRequest
  ): Promise<InventoryLevel> => {
    const response = await apiClient.put<{ data: InventoryLevel }>(
      `/api/v1/clients/${clientId}/variants/${variantId}/inventory`,
      data
    );
    return response.data.data;
  },

  // Check stock
  checkStock: async (clientId: string, variantId: string): Promise<InventoryLevel> => {
    const response = await apiClient.get<{ data: InventoryLevel }>(
      `/api/v1/clients/${clientId}/variants/${variantId}/inventory`
    );
    return response.data.data;
  },

  // Get movements
  getMovements: async (
    clientId: string,
    variantId: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<{ data: InventoryMovement[]; total: number }> => {
    const response = await apiClient.get<{
      data: InventoryMovement[];
      meta: { total: number };
    }>(`/api/v1/clients/${clientId}/variants/${variantId}/movements`, {
      params: {
        limit: pageSize,
        offset: (page - 1) * pageSize,
      },
    });
    return {
      data: response.data.data ?? [],
      total: response.data.meta.total,
    };
  },

  // Record movement
  recordMovement: async (
    clientId: string,
    variantId: string,
    data: Omit<InventoryMovement, 'id' | 'createdAt'>
  ): Promise<InventoryMovement> => {
    const response = await apiClient.post<{ data: InventoryMovement }>(
      `/api/v1/clients/${clientId}/variants/${variantId}/movements`,
      data
    );
    return response.data.data;
  },

  // Set alert
  setAlert: async (
    clientId: string,
    variantId: string,
    data: Omit<InventoryAlert, 'variantId'>
  ): Promise<InventoryAlert> => {
    const response = await apiClient.put<{ data: InventoryAlert }>(
      `/api/v1/clients/${clientId}/variants/${variantId}/alerts`,
      data
    );
    return response.data.data;
  },

  // Get alert
  getAlert: async (clientId: string, variantId: string): Promise<InventoryAlert> => {
    const response = await apiClient.get<{ data: InventoryAlert }>(
      `/api/v1/clients/${clientId}/variants/${variantId}/alerts`
    );
    return response.data.data;
  },

  // Get low stock items
  getLowStockItems: async (
    clientId: string,
    shopId: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<{ data: LowStockItem[]; total: number }> => {
    const response = await apiClient.get<{
      data: LowStockItem[];
      meta: { total: number };
    }>(`/api/v1/clients/${clientId}/shops/${shopId}/low-stock`, {
      params: {
        limit: pageSize,
        offset: (page - 1) * pageSize,
      },
    });
    return {
      data: response.data.data ?? [],
      total: response.data.meta.total,
    };
  },
};
