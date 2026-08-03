import { apiClient } from './api';
import {
  Product,
  ProductMedia,
  ProductVariant,
  CreateProductRequest,
  CreateVariantRequest,
  UpdateProductRequest,
  UpdateVariantRequest,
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

  // Variant CRUD
  listVariants: async (clientId: string, productId: string): Promise<ProductVariant[]> => {
    const response = await apiClient.get<{ data: ProductVariant[] }>(
      `/api/v1/clients/${clientId}/products/${productId}/variants`
    );
    return response.data.data ?? [];
  },

  createVariant: async (
    clientId: string,
    productId: string,
    data: CreateVariantRequest
  ): Promise<ProductVariant> => {
    const response = await apiClient.post<{ data: ProductVariant }>(
      `/api/v1/clients/${clientId}/products/${productId}/variants`,
      data
    );
    return response.data.data;
  },

  getVariant: async (clientId: string, variantId: string): Promise<ProductVariant> => {
    const response = await apiClient.get<{ data: ProductVariant }>(
      `/api/v1/clients/${clientId}/variants/${variantId}`
    );
    return response.data.data;
  },

  updateVariant: async (
    clientId: string,
    variantId: string,
    data: UpdateVariantRequest
  ): Promise<ProductVariant> => {
    const response = await apiClient.put<{ data: ProductVariant }>(
      `/api/v1/clients/${clientId}/variants/${variantId}`,
      data
    );
    return response.data.data;
  },

  deleteVariant: async (clientId: string, variantId: string): Promise<void> => {
    await apiClient.delete(`/api/v1/clients/${clientId}/variants/${variantId}`);
  },

  // Product media
  listMedia: async (clientId: string, productId: string): Promise<ProductMedia[]> => {
    const response = await apiClient.get<{ data: ProductMedia[] }>(
      `/api/v1/clients/${clientId}/products/${productId}/media`
    );
    return response.data.data ?? [];
  },

  addMedia: async (
    clientId: string,
    productId: string,
    mediaFileId: string,
    variantId?: string,
    altText?: string
  ): Promise<ProductMedia> => {
    const response = await apiClient.post<ProductMedia>(
      `/api/v1/clients/${clientId}/products/${productId}/media`,
      { mediaFileId, variantId: variantId ?? null, altText: altText ?? null }
    );
    return response.data;
  },

  updateMedia: async (
    clientId: string,
    productId: string,
    mediaId: string,
    variantId: string | null,
    altText?: string | null
  ): Promise<void> => {
    await apiClient.patch(
      `/api/v1/clients/${clientId}/products/${productId}/media/${mediaId}`,
      { variantId, altText: altText ?? null }
    );
  },

  removeMedia: async (clientId: string, productId: string, mediaId: string): Promise<void> => {
    await apiClient.delete(
      `/api/v1/clients/${clientId}/products/${productId}/media/${mediaId}`
    );
  },

  deleteMedia: async (clientId: string, productId: string, mediaId: string): Promise<void> => {
    await apiClient.delete(
      `/api/v1/clients/${clientId}/products/${productId}/media/${mediaId}`
    );
  },

  reorderMedia: async (
    clientId: string,
    productId: string,
    orders: { id: string; position: number }[]
  ): Promise<void> => {
    await apiClient.patch(
      `/api/v1/clients/${clientId}/products/${productId}/media/reorder`,
      { orders }
    );
  },
};
