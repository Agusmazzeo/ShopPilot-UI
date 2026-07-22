import { apiClient } from './api';
import {
  Customer,
  CreateCustomerRequest,
  UpdateCustomerRequest,
} from '@/models/customer.model';

export const customerService = {
  list: async (
    clientId: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<{ data: Customer[]; total: number }> => {
    const params: Record<string, any> = {
      limit: pageSize,
      offset: (page - 1) * pageSize,
    };

    const response = await apiClient.get<{ data: Customer[]; meta: { total: number } }>(
      `/api/v1/clients/${clientId}/customers`,
      { params }
    );
    return {
      data: response.data.data ?? [],
      total: response.data.meta.total,
    };
  },

  get: async (clientId: string, customerId: string): Promise<Customer> => {
    const response = await apiClient.get<{ data: Customer }>(
      `/api/v1/clients/${clientId}/customers/${customerId}`
    );
    return response.data.data;
  },

  create: async (clientId: string, data: CreateCustomerRequest): Promise<Customer> => {
    const response = await apiClient.post<{ data: Customer }>(
      `/api/v1/clients/${clientId}/customers`,
      data
    );
    return response.data.data;
  },

  update: async (
    clientId: string,
    customerId: string,
    data: UpdateCustomerRequest
  ): Promise<Customer> => {
    const response = await apiClient.put<{ data: Customer }>(
      `/api/v1/clients/${clientId}/customers/${customerId}`,
      data
    );
    return response.data.data;
  },

  delete: async (clientId: string, customerId: string): Promise<void> => {
    await apiClient.delete(`/api/v1/clients/${clientId}/customers/${customerId}`);
  },

  search: async (
    clientId: string,
    query: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<{ data: Customer[]; total: number }> => {
    const response = await apiClient.get<{ data: Customer[]; meta: { total: number } }>(
      `/api/v1/clients/${clientId}/customers/search`,
      {
        params: {
          q: query,
          limit: pageSize,
          offset: (page - 1) * pageSize,
        },
      }
    );
    return {
      data: response.data.data,
      total: response.data.meta.total,
    };
  },
};
