import { apiClient } from './api';
import { ProductMedia } from '@/models/product.model';
import { productService } from './product.service';

export interface UploadImageResult {
  id: string;
  url: string;
  cdnUrl?: string;
  key?: string;
}

export const uploadService = {
  async uploadImage(file: File): Promise<UploadImageResult> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<UploadImageResult>('/api/v1/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return response.data;
  },

  async uploadProductMedia(clientId: string, productId: string, file: File): Promise<ProductMedia> {
    const uploaded = await uploadService.uploadImage(file);
    return productService.addMedia(clientId, productId, uploaded.id);
  },
};
