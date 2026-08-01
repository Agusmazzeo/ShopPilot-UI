export interface Permission {
  id: number;
  name: string;
  description: string;
  resource: string;
  action: string;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  phone: string;
  avatarUrl: string | null;
  userStatusId: number;
  roleId: number;
  roleName: string;
  permissions: Permission[];
  clientId: string | null; // null = PlatformUser, uuid string = ClientUser
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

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
