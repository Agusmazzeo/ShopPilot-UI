export interface Shop {
  id: string;
  clientId: string;
  name: string;
  slug: string;
  description: string;
  webpageUrl: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
  email: string;
  logoUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateShopRequest {
  name: string;
  slug?: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
}

export interface UpdateShopRequest {
  name?: string;
  slug?: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  logoUrl?: string | null;
  isActive?: boolean;
}

export interface ShopUser {
  userId: string;
  userName: string;
  userEmail: string;
  roleName: string;
}
