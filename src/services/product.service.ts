import { apiClient } from './api';
import {
  Product,
  CreateProductRequest,
  UpdateProductRequest,
} from '@/models/product.model';

export const productService = {
  list: async (
    clientId: string,
    shopId?: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<{ data: Product[]; total: number }> => {
    const params: Record<string, any> = {
      limit: pageSize,
      offset: (page - 1) * pageSize,
    };
    if (shopId) {
      params.shop_id = shopId;
    }

    const response = await apiClient.get<{ data: Product[]; meta: { total: number } }>(
      `/api/v1/clients/${clientId}/products`,
      { params }
    );
    return {
      data: response.data.data ?? [],
      total: response.data.meta.total,
    };
  },

  get: async (clientId: string, productId: string): Promise<Product> => {
    const response = await apiClient.get<{ data: Product }>(
      `/api/v1/clients/${clientId}/products/${productId}`
    );
    return response.data.data;
  },

  create: async (clientId: string, data: CreateProductRequest): Promise<Product> => {
    const response = await apiClient.post<{ data: Product }>(
      `/api/v1/clients/${clientId}/products`,
      data
    );
    return response.data.data;
  },

  update: async (
    clientId: string,
    productId: string,
    data: UpdateProductRequest
  ): Promise<Product> => {
    const response = await apiClient.put<{ data: Product }>(
      `/api/v1/clients/${clientId}/products/${productId}`,
      data
    );
    return response.data.data;
  },

  delete: async (clientId: string, productId: string): Promise<void> => {
    await apiClient.delete(`/api/v1/clients/${clientId}/products/${productId}`);
  },

  search: async (
    clientId: string,
    query: string,
    page: number = 1,
    pageSize: number = 20
  ): Promise<{ data: Product[]; total: number }> => {
    const response = await apiClient.get<{ data: Product[]; meta: { total: number } }>(
      `/api/v1/clients/${clientId}/products/search`,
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
