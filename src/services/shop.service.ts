import { apiClient } from './api';
import {
  Shop,
  CreateShopRequest,
  UpdateShopRequest,
  ShopUser,
} from '@/models/shop.model';

export const shopService = {
  list: async (
    clientId: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<{ data: Shop[]; total: number }> => {
    const params: Record<string, any> = {
      limit: pageSize,
      offset: (page - 1) * pageSize,
    };

    const response = await apiClient.get<{ data: Shop[]; meta: { total: number } }>(
      `/api/v1/clients/${clientId}/shops`,
      { params }
    );
    return {
      data: response.data.data ?? [],
      total: response.data.meta.total,
    };
  },

  listMine: async (clientId: string): Promise<{ data: Shop[]; total: number }> => {
    const response = await apiClient.get<{ data: Shop[]; meta: { total: number } }>(
      `/api/v1/clients/${clientId}/shops/mine`
    );
    return {
      data: response.data.data,
      total: response.data.meta.total,
    };
  },

  get: async (clientId: string, shopId: string): Promise<Shop> => {
    const response = await apiClient.get<{ data: Shop }>(
      `/api/v1/clients/${clientId}/shops/${shopId}`
    );
    return response.data.data;
  },

  getBySlug: async (clientId: string, slug: string): Promise<Shop> => {
    const response = await apiClient.get<{ data: Shop }>(
      `/api/v1/clients/${clientId}/shops/slug/${slug}`
    );
    return response.data.data;
  },

  create: async (clientId: string, data: CreateShopRequest): Promise<Shop> => {
    const response = await apiClient.post<{ data: Shop }>(
      `/api/v1/clients/${clientId}/shops`,
      data
    );
    return response.data.data;
  },

  update: async (
    clientId: string,
    shopId: string,
    data: UpdateShopRequest
  ): Promise<Shop> => {
    const response = await apiClient.put<{ data: Shop }>(
      `/api/v1/clients/${clientId}/shops/${shopId}`,
      data
    );
    return response.data.data;
  },

  delete: async (clientId: string, shopId: string): Promise<void> => {
    await apiClient.delete(`/api/v1/clients/${clientId}/shops/${shopId}`);
  },

  assignUser: async (
    clientId: string,
    shopId: string,
    userId: string,
    roleId: string
  ): Promise<void> => {
    await apiClient.post(`/api/v1/clients/${clientId}/shops/${shopId}/users`, {
      userId,
      roleId,
    });
  },

  removeUser: async (clientId: string, shopId: string, userRoleId: string): Promise<void> => {
    await apiClient.delete(`/api/v1/clients/${clientId}/shops/${shopId}/users/${userRoleId}`);
  },

  getUsers: async (clientId: string, shopId: string): Promise<ShopUser[]> => {
    const response = await apiClient.get<{ data: ShopUser[] }>(
      `/api/v1/clients/${clientId}/shops/${shopId}/users`
    );
    return response.data.data;
  },
};
