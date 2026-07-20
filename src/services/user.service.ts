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
        page,
        page_size: pageSize,
      };

      const response = await apiClient.get<{ data: PlatformUser[]; meta: { total: number } }>(
        '/api/v1/platform/users',
        { params }
      );
      return {
        data: response.data.data,
        total: response.data.meta.total,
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
            page,
            page_size: pageSize,
          },
        }
      );
      return {
        data: response.data.data,
        total: response.data.meta.total,
      };
    },
  },

  // Client Users
  client: {
    list: async (
      clientId: string,
      page: number = 1,
      pageSize: number = 20
    ): Promise<{ data: ClientUser[]; total: number }> => {
      const params: Record<string, any> = {
        page,
        page_size: pageSize,
      };

      const response = await apiClient.get<{ data: ClientUser[]; meta: { total: number } }>(
        `/api/v1/clients/${clientId}/users`,
        { params }
      );
      return {
        data: response.data.data,
        total: response.data.meta.total,
      };
    },

    get: async (clientId: string, userId: string): Promise<ClientUser> => {
      const response = await apiClient.get<{ data: ClientUser }>(
        `/api/v1/clients/${clientId}/users/${userId}`
      );
      return response.data.data;
    },

    create: async (clientId: string, data: CreateUserRequest): Promise<ClientUser> => {
      const response = await apiClient.post<{ data: ClientUser }>(
        `/api/v1/clients/${clientId}/users`,
        data
      );
      return response.data.data;
    },

    update: async (
      clientId: string,
      userId: string,
      data: UpdateUserRequest
    ): Promise<ClientUser> => {
      const response = await apiClient.put<{ data: ClientUser }>(
        `/api/v1/clients/${clientId}/users/${userId}`,
        data
      );
      return response.data.data;
    },

    delete: async (clientId: string, userId: string): Promise<void> => {
      await apiClient.delete(`/api/v1/clients/${clientId}/users/${userId}`);
    },

    search: async (
      clientId: string,
      query: string,
      page: number = 1,
      pageSize: number = 20
    ): Promise<{ data: ClientUser[]; total: number }> => {
      const response = await apiClient.get<{ data: ClientUser[]; meta: { total: number } }>(
        `/api/v1/clients/${clientId}/users/search`,
        {
          params: {
            q: query,
            page,
            page_size: pageSize,
          },
        }
      );
      return {
        data: response.data.data,
        total: response.data.meta.total,
      };
    },
  },
};
