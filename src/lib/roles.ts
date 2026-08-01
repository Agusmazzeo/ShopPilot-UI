import { User } from '@/models/auth.model';

export function isPlatformUser(user: User | null | undefined): boolean {
  return !!user && !user.clientId;
}

export function isClientUser(user: User | null | undefined): boolean {
  return !!user && !!user.clientId;
}

export function isClientAdmin(user: User | null | undefined): boolean {
  return isClientUser(user) && user!.roleName === 'client_admin';
}

export function isInventoryManager(user: User | null | undefined): boolean {
  return isClientUser(user) && user!.roleName === 'inventory_manager';
}

export function isViewer(user: User | null | undefined): boolean {
  return isClientUser(user) && user!.roleName === 'viewer';
}

/** Can create/edit/delete shop records */
export function canManageShops(user: User | null | undefined): boolean {
  return isClientAdmin(user);
}

/** Can create/edit/delete products */
export function canManageProducts(user: User | null | undefined): boolean {
  return isClientAdmin(user) || isInventoryManager(user);
}

/** Can manage client users and assign roles */
export function canManageUsers(user: User | null | undefined): boolean {
  return isClientAdmin(user) || isPlatformUser(user);
}

/** Must use /shops/mine (assigned shops only) instead of /shops (all shops) */
export function needsAssignedShopsOnly(user: User | null | undefined): boolean {
  return isInventoryManager(user) || isViewer(user);
}

/** Display label for the role badge in the sidebar */
export function getRoleLabel(user: User | null | undefined): string {
  if (!user) return '';
  if (isPlatformUser(user)) return 'Platform Admin';
  const labels: Record<string, string> = {
    client_admin: 'Admin',
    inventory_manager: 'Manager',
    viewer: 'View Only',
  };
  return labels[user.roleName] ?? user.roleName;
}
