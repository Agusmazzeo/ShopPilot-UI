export interface PlatformUser {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  phone?: string;
  status: string;
  roles: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ClientUser {
  id: string;
  clientId: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  phone?: string;
  status: string;
  roles: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface UpdateUserRequest {
  email?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}
