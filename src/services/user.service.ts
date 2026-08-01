import { apiClient } from './api';
import {
  PlatformUser,
  ClientUser,
  CreateUserRequest,
  UpdateUserRequest,
} from '@/models/user.model';

export const userService = {
  // Platform Users
  platform: {
    list: async (
      page: number = 1,
      pageSize: number = 20
    ): Promise<{ data: PlatformUser[]; total: number }> => {
      const params: Record<string, any> = {
        limit: pageSize,
        offset: (page - 1) * pageSize,
      };

      const response = await apiClient.get<{
        data: PlatformUser[];
        meta: { total: number };
      }>('/api/v1/platform/users', { params });
      return {
        data: response.data.data ?? [],
        total: response.data.meta.total ?? 0,
      };
    },

    get: async (userId: string): Promise<PlatformUser> => {
      const response = await apiClient.get<{ data: PlatformUser }>(
        `/api/v1/platform/users/${userId}`
      );
      return response.data.data;
    },

    create: async (data: CreateUserRequest): Promise<PlatformUser> => {
      const response = await apiClient.post<{ data: PlatformUser }>(
        '/api/v1/platform/users',
        data
      );
      return response.data.data;
    },

    update: async (userId: string, data: UpdateUserRequest): Promise<PlatformUser> => {
      const response = await apiClient.put<{ data: PlatformUser }>(
        `/api/v1/platform/users/${userId}`,
        data
      );
      return response.data.data;
    },

    delete: async (userId: string): Promise<void> => {
      await apiClient.delete(`/api/v1/platform/users/${userId}`);
    },

    search: async (
      query: string,
      page: number = 1,
      pageSize: number = 20
    ): Promise<{ data: PlatformUser[]; total: number }> => {
      const response = await apiClient.get<{ data: PlatformUser[]; meta: { total: number } }>(
        '/api/v1/platform/users/search',
        {
          params: {
            q: query,
            limit: pageSize,
            offset: (page - 1) * pageSize,
          },
        }
      );
      return {
        data: response.data.data ?? [],
        total: response.data.meta.total,
      };
    },
  },

  // Client Users
  // Note: JWT provides clientId to the API, so URLs do not include clientId
  client: {
    list: async (
      clientId: string,
      page: number = 1,
      pageSize: number = 20
    ): Promise<{ data: ClientUser[]; total: number }> => {
      const response = await apiClient.get<{ data: ClientUser[]; meta: { total: number } }>(
        `/api/v1/users`,
        { params: { limit: pageSize, offset: (page - 1) * pageSize, ...(clientId ? { client_id: clientId } : {}) } }
      );
      return {
        data: response.data.data ?? [],
        total: response.data.meta.total,
      };
    },

    get: async (_clientId: string, userId: string): Promise<ClientUser> => {
      const response = await apiClient.get<{ data: ClientUser }>(`/api/v1/users/${userId}`);
      return response.data.data;
    },

    create: async (clientId: string, data: CreateUserRequest): Promise<ClientUser> => {
      const url = clientId ? `/api/v1/clients/${clientId}/users` : `/api/v1/users`;
      const response = await apiClient.post<{ data: ClientUser }>(url, data);
      return response.data.data;
    },

    update: async (
      _clientId: string,
      userId: string,
      data: UpdateUserRequest
    ): Promise<ClientUser> => {
      const response = await apiClient.put<{ data: ClientUser }>(`/api/v1/users/${userId}`, data);
      return response.data.data;
    },

    delete: async (_clientId: string, userId: string): Promise<void> => {
      await apiClient.delete(`/api/v1/users/${userId}`);
    },

    assignRole: async (userId: string, roleName: string): Promise<void> => {
      await apiClient.post(`/api/v1/users/${userId}/roles`, { role_name: roleName });
    },

    removeRole: async (userId: string, roleName: string): Promise<void> => {
      await apiClient.delete(`/api/v1/users/${userId}/roles/${roleName}`);
    },

    search: async (
      _clientId: string,
      query: string,
      page: number = 1,
      pageSize: number = 20
    ): Promise<{ data: ClientUser[]; total: number }> => {
      const response = await apiClient.get<{ data: ClientUser[]; meta: { total: number } }>(
        `/api/v1/users/search`,
        { params: { q: query, limit: pageSize, offset: (page - 1) * pageSize } }
      );
      return {
        data: response.data.data ?? [],
        total: response.data.meta.total,
      };
    },
  },
};
