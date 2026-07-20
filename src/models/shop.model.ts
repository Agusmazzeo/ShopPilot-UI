export interface Shop {
  id: string;
  clientId: string;
  name: string;
  slug: string;
  address?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateShopRequest {
  name: string;
  address?: string;
}

export interface UpdateShopRequest {
  name?: string;
  address?: string;
  isActive?: boolean;
}

export interface ShopUser {
  userId: string;
  userName: string;
  userEmail: string;
  roleName: string;
}
