export interface Client {
  id: string;
  name: string;
  slug: string;
  description: string;
  contactEmail: string;
  contactPhone: string;
  websiteUrl: string;
  logoUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClientRequest {
  name: string;
  slug: string;
  description?: string;
  contactEmail: string;
  contactPhone?: string;
  websiteUrl?: string;
}

export interface UpdateClientRequest {
  name?: string;
  slug?: string;
  description?: string;
  contactEmail?: string;
  contactPhone?: string;
  websiteUrl?: string;
}
