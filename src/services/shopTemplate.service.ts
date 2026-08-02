import { apiClient } from './api';
import { ShopTemplate, SaveTemplateRequest } from '@/models/shopTemplate.model';

export const shopTemplateService = {
  get: async (clientId: string, shopId: string): Promise<ShopTemplate | null> => {
    try {
      const response = await apiClient.get<{ data: ShopTemplate }>(
        `/api/v1/clients/${clientId}/shops/${shopId}/template`
      );
      return response.data.data;
    } catch {
      return null;
    }
  },

  save: async (clientId: string, shopId: string, data: SaveTemplateRequest): Promise<ShopTemplate> => {
    const response = await apiClient.put<{ data: ShopTemplate }>(
      `/api/v1/clients/${clientId}/shops/${shopId}/template`,
      data
    );
    return response.data.data;
  },

  publish: async (clientId: string, shopId: string): Promise<void> => {
    await apiClient.post(`/api/v1/clients/${clientId}/shops/${shopId}/template/publish`);
  },

  unpublish: async (clientId: string, shopId: string): Promise<void> => {
    await apiClient.post(`/api/v1/clients/${clientId}/shops/${shopId}/template/unpublish`);
  },
};
