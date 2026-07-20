export interface LoginRequest {
  email: string;
  password: string;
  clientSlug?: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  user: User;
}

export interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  roleName: string;
  permissions: string[];
  clientId?: string;
  shopId?: string;
}
