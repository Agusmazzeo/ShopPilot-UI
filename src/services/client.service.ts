import { apiClient } from './api';
import {
  Client,
  CreateClientRequest,
  UpdateClientRequest,
} from '@/models/client.model';

export const clientService = {
  list: async (
    page: number = 1,
    pageSize: number = 20
  ): Promise<{ data: Client[]; total: number }> => {
    const params: Record<string, any> = {
      limit: pageSize,
      offset: (page - 1) * pageSize,
    };

    const response = await apiClient.get<{ data: Client[]; meta: { total: number } }>(
      `/api/v1/clients`,
      { params }
    );
    return {
      data: response.data.data ?? [],
      total: response.data.meta.total,
    };
  },

  get: async (clientId: string): Promise<Client> => {
    const response = await apiClient.get<{ data: Client }>(
      `/api/v1/clients/${clientId}`
    );
    return response.data.data;
  },

  getBySlug: async (slug: string): Promise<Client> => {
    const response = await apiClient.get<{ data: Client }>(
      `/api/v1/clients/slug/${slug}`
    );
    return response.data.data;
  },

  create: async (data: CreateClientRequest): Promise<Client> => {
    const response = await apiClient.post<{ data: Client }>(
      `/api/v1/clients`,
      data
    );
    return response.data.data;
  },

  update: async (
    clientId: string,
    data: UpdateClientRequest
  ): Promise<Client> => {
    const response = await apiClient.put<{ data: Client }>(
      `/api/v1/clients/${clientId}`,
      data
    );
    return response.data.data;
  },

  delete: async (clientId: string): Promise<void> => {
    await apiClient.delete(`/api/v1/clients/${clientId}`);
  },

  activate: async (clientId: string): Promise<Client> => {
    const response = await apiClient.post<{ data: Client }>(
      `/api/v1/clients/${clientId}/activate`
    );
    return response.data.data;
  },

  deactivate: async (clientId: string): Promise<Client> => {
    const response = await apiClient.post<{ data: Client }>(
      `/api/v1/clients/${clientId}/deactivate`
    );
    return response.data.data;
  },
};
