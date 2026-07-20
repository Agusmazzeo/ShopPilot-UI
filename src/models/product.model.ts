export interface Product {
  id: string;
  clientId: string;
  shopId: string;
  name: string;
  description?: string;
  code: string;
  category?: string;
  variants: ProductVariant[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  name: string;
  price: number;
  cost?: number;
  inventory: number;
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
  code: string;
  category?: string;
  variants: CreateVariantRequest[];
}

export interface CreateVariantRequest {
  sku: string;
  name: string;
  price: number;
  cost?: number;
  inventory: number;
  attributes?: Record<string, any>;
  isDefault: boolean;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  code?: string;
  category?: string;
  isActive?: boolean;
}

export interface UpdateVariantRequest {
  sku?: string;
  name?: string;
  price?: number;
  cost?: number;
  inventory?: number;
  attributes?: Record<string, any>;
  isDefault?: boolean;
  isActive?: boolean;
}
