export interface ProductMedia {
  id: string;
  clientId: string;
  productId: string;
  mediaFileId: string;
  variantId?: string | null;
  position: number;
  altText?: string | null;
  url: string;
  cdnUrl?: string | null;
  contentType?: string | null;
  createdAt: string;
}

export interface Product {
  id: string;
  clientId: string;
  shopId: string;
  name: string;
  description?: string;
  code: string;
  metadata?: Record<string, any>;
  variants?: ProductVariant[];
  media?: ProductMedia[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariant {
  id: string;
  clientId: string;
  shopId: string;
  productId: string;
  sku: string;
  name: string;
  price: number;
  compareAtPrice?: number | null;
  cost?: number | null;
  quantity: number;
  weight?: number | null;
  weightUnit?: string;
  requiresShipping?: boolean;
  attributes?: Record<string, any>;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductRequest {
  shopId: string;
  name: string;
  description?: string;
  code?: string;
  metadata?: Record<string, any>;
}

export interface CreateVariantRequest {
  sku?: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  cost?: number;
  quantity: number;
  weight?: number;
  weightUnit?: string;
  requiresShipping?: boolean;
  attributes?: Record<string, any>;
  isDefault: boolean;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  code?: string;
  metadata?: Record<string, any>;
  isActive?: boolean;
}

export interface UpdateVariantRequest {
  sku?: string;
  name?: string;
  price?: number;
  compareAtPrice?: number | null;
  cost?: number | null;
  quantity?: number;
  weight?: number | null;
  weightUnit?: string;
  requiresShipping?: boolean;
  attributes?: Record<string, any>;
  isDefault?: boolean;
  isActive?: boolean;
}
