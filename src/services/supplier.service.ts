import { apiClient } from './api';
import {
  Supplier,
  CreateSupplierRequest,
  UpdateSupplierRequest,
} from '@/models/supplier.model';

export const supplierService = {
  list: async (
    clientId: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<{ data: Supplier[]; total: number }> => {
    const params: Record<string, any> = {
      limit: pageSize,
      offset: (page - 1) * pageSize,
    };

    const response = await apiClient.get<{ data: Supplier[]; meta: { total: number } }>(
      `/api/v1/clients/${clientId}/suppliers`,
      { params }
    );
    return {
      data: response.data.data ?? [],
      total: response.data.meta.total,
    };
  },

  get: async (clientId: string, supplierId: string): Promise<Supplier> => {
    const response = await apiClient.get<{ data: Supplier }>(
      `/api/v1/clients/${clientId}/suppliers/${supplierId}`
    );
    return response.data.data;
  },

  create: async (clientId: string, data: CreateSupplierRequest): Promise<Supplier> => {
    const response = await apiClient.post<{ data: Supplier }>(
      `/api/v1/clients/${clientId}/suppliers`,
      data
    );
    return response.data.data;
  },

  update: async (
    clientId: string,
    supplierId: string,
    data: UpdateSupplierRequest
  ): Promise<Supplier> => {
    const response = await apiClient.put<{ data: Supplier }>(
      `/api/v1/clients/${clientId}/suppliers/${supplierId}`,
      data
    );
    return response.data.data;
  },

  delete: async (clientId: string, supplierId: string): Promise<void> => {
    await apiClient.delete(`/api/v1/clients/${clientId}/suppliers/${supplierId}`);
  },
};
