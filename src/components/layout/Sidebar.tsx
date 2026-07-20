import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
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

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Products', href: '/products', icon: Package },
  { name: 'Inventory', href: '/inventory', icon: Warehouse },
  { name: 'Sales Orders', href: '/sales-orders', icon: ShoppingCart },
  { name: 'Purchase Orders', href: '/purchase-orders', icon: Receipt },
  { name: 'Customers', href: '/customers', icon: Users },
  { name: 'Suppliers', href: '/suppliers', icon: TruckIcon },
  { name: 'Shops', href: '/shops', icon: Building2 },
  { name: 'Users', href: '/users', icon: UserCircle },
];

const platformAdminNavigation = [
  { name: 'Clients', href: '/clients', icon: Building2 },
];

const bottomNavigation = [
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const location = useLocation();
  const { user } = useAuth();
  const isPlatformAdmin = user?.role === 'platform_admin';

  return (
    <div className="flex h-full w-64 flex-col bg-(--bg-surface) border-r border-(--border-color)">
      <div className="flex h-16 items-center gap-2 px-6 border-b border-(--border-color)">
        <div className="h-8 w-8 bg-(--primary-blue) rounded-lg flex items-center justify-center">
          <Store className="h-5 w-5 text-white" />
        </div>
        <span className="text-lg font-semibold text-(--text-dark)">ShopPilot</span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {navigation.map((item) => {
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

        {isPlatformAdmin && (
          <>
            <div className="my-4 border-t border-(--border-color)" />
            <div className="px-3 py-2 text-xs font-semibold text-(--text-light) uppercase">
              Platform Admin
            </div>
            {platformAdminNavigation.map((item) => {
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
          </>
        )}
      </nav>

      <div className="space-y-1 px-3 py-4 border-t border-(--border-color)">
        {bottomNavigation.map((item) => {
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
      </div>
    </div>
  );
}
