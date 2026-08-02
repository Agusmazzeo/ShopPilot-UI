import { apiClient } from './api';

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
};
