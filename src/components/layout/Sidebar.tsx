import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { isPlatformUser, isClientAdmin, isInventoryManager, isViewer, getRoleLabel } from '@/lib/roles';
import {
  Store,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Warehouse,
  TruckIcon,
  Receipt,
  Settings,
  Building2,
  UserCircle,
} from 'lucide-react';

type NavItem = { name: string; href: string; icon: React.ElementType };

function getNavItems(user: any): NavItem[] {
  if (!user) return [];

  if (isPlatformUser(user)) {
    return [
      { name: 'Clients', href: '/clients', icon: Building2 },
      { name: 'Users', href: '/users', icon: UserCircle },
    ];
  }
  if (isClientAdmin(user)) {
    return [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Shops', href: '/shops', icon: Store },
      { name: 'Products', href: '/products', icon: Package },
      { name: 'Inventory', href: '/inventory', icon: Warehouse },
      { name: 'Sales Orders', href: '/sales-orders', icon: ShoppingCart },
      { name: 'Purchase Orders', href: '/purchase-orders', icon: Receipt },
      { name: 'Customers', href: '/customers', icon: Users },
      { name: 'Suppliers', href: '/suppliers', icon: TruckIcon },
      { name: 'Users', href: '/users', icon: UserCircle },
    ];
  }
  if (isInventoryManager(user)) {
    return [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { name: 'My Shops', href: '/my-shops', icon: Store },
      { name: 'Products', href: '/products', icon: Package },
      { name: 'Inventory', href: '/inventory', icon: Warehouse },
    ];
  }
  if (isViewer(user)) {
    return [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { name: 'My Shops', href: '/my-shops', icon: Store },
      { name: 'Products', href: '/products', icon: Package },
    ];
  }
  return [{ name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard }];
}

export function Sidebar() {
  const location = useLocation();
  const { user } = useAuth();
  const navItems = getNavItems(user);

  return (
    <div className="flex h-full w-64 flex-col bg-(--bg-surface) border-r border-(--border-color)">
      <div className="flex h-16 items-center gap-2 px-6 border-b border-(--border-color)">
        <div className="h-8 w-8 bg-(--primary-blue) rounded-lg flex items-center justify-center">
          <Store className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-base font-semibold text-(--text-dark) leading-tight">ShopPilot</p>
          {user && <p className="text-xs text-(--text-light)">{getRoleLabel(user)}</p>}
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-(--accent-light) text-(--primary-blue)'
                  : 'text-(--text-medium) hover:bg-(--bg-surface-2) hover:text-(--text-dark)'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 px-3 py-4 border-t border-(--border-color)">
        <Link
          to="/settings"
          className={cn(
            'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
            location.pathname.startsWith('/settings')
              ? 'bg-(--accent-light) text-(--primary-blue)'
              : 'text-(--text-medium) hover:bg-(--bg-surface-2) hover:text-(--text-dark)'
          )}
        >
          <Settings className="h-5 w-5" />
          Settings
        </Link>
      </div>
    </div>
  );
}
