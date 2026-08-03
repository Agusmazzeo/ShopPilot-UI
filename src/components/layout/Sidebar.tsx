import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import {
  isPlatformUser,
  isClientAdmin,
  isInventoryManager,
  isViewer,
  getRoleLabel,
} from '@/lib/roles';
import {
  Store,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  TruckIcon,
  Receipt,
  Settings,
  Building2,
  UserCircle,
  ChevronDown,
  Globe,
} from 'lucide-react';

// --- Types ---
type SimpleNavItem = { type: 'link'; name: string; href: string; icon: React.ElementType };
type GroupNavItem = {
  type: 'group';
  name: string;
  icon: React.ElementType;
  matchPrefix: string;
  children: { name: string; href: string }[];
};
type SectionNavItem = { type: 'section'; label: string };
type NavItem = SimpleNavItem | GroupNavItem | SectionNavItem;

// --- Nav definitions per role ---
function getNavItems(user: any): NavItem[] {
  if (!user) return [];

  if (isPlatformUser(user)) {
    return [
      { type: 'link', name: 'Clientes', href: '/clients', icon: Building2 },
      { type: 'link', name: 'Usuarios', href: '/users', icon: UserCircle },
    ];
  }

  if (isClientAdmin(user)) {
    return [
      { type: 'link', name: 'Inicio', href: '/dashboard', icon: LayoutDashboard },
      { type: 'section', label: 'Gestión' },
      { type: 'link', name: 'Ventas', href: '/sales-orders', icon: ShoppingCart },
      { type: 'link', name: 'Órdenes de compra', href: '/purchase-orders', icon: Receipt },
      {
        type: 'group',
        name: 'Productos',
        icon: Package,
        matchPrefix: '/products,/inventory',
        children: [
          { name: 'Lista de productos', href: '/products' },
          { name: 'Inventario', href: '/inventory' },
        ],
      },
      { type: 'link', name: 'Clientes', href: '/customers', icon: Users },
      { type: 'link', name: 'Proveedores', href: '/suppliers', icon: TruckIcon },
      { type: 'section', label: 'Canales de venta' },
      { type: 'link', name: 'Tiendas', href: '/shops', icon: Globe },
      { type: 'section', label: 'Configuración' },
      { type: 'link', name: 'Usuarios', href: '/users', icon: UserCircle },
    ];
  }

  if (isInventoryManager(user)) {
    return [
      { type: 'link', name: 'Inicio', href: '/dashboard', icon: LayoutDashboard },
      { type: 'link', name: 'Mis tiendas', href: '/my-shops', icon: Store },
      {
        type: 'group',
        name: 'Productos',
        icon: Package,
        matchPrefix: '/products,/inventory',
        children: [
          { name: 'Lista de productos', href: '/products' },
          { name: 'Inventario', href: '/inventory' },
        ],
      },
    ];
  }

  if (isViewer(user)) {
    return [
      { type: 'link', name: 'Inicio', href: '/dashboard', icon: LayoutDashboard },
      { type: 'link', name: 'Mis tiendas', href: '/my-shops', icon: Store },
      { type: 'link', name: 'Productos', href: '/products', icon: Package },
    ];
  }

  return [{ type: 'link', name: 'Inicio', href: '/dashboard', icon: LayoutDashboard }];
}

// --- Link styles ---
const linkBase =
  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors';
const linkActive = 'bg-(--accent-light) text-(--primary-blue)';
const linkIdle = 'text-(--text-medium) hover:bg-(--bg-surface-2) hover:text-(--text-dark)';
const subLinkBase = 'flex items-center pl-10 pr-3 py-1.5 text-sm rounded-md transition-colors';
const subLinkActive = 'text-(--primary-blue) font-medium';
const subLinkIdle = 'text-(--text-medium) hover:text-(--text-dark) hover:bg-(--bg-surface-2)';

export function Sidebar() {
  const location = useLocation();
  const { user } = useAuth();
  const navItems = getNavItems(user);

  // Track which groups are open; auto-open if a child is active
  const isGroupActive = (item: GroupNavItem) =>
    item.matchPrefix.split(',').some((p) => location.pathname.startsWith(p));

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    navItems.forEach((item) => {
      if (item.type === 'group' && isGroupActive(item)) {
        init[item.name] = true;
      }
    });
    return init;
  });

  const toggleGroup = (name: string) =>
    setOpenGroups((prev) => ({ ...prev, [name]: !prev[name] }));

  return (
    <div className="flex h-full w-64 flex-col bg-(--bg-surface) border-r border-(--border-color) shrink-0">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 px-5 border-b border-(--border-color)">
        <div className="h-8 w-8 bg-(--primary-blue) rounded-lg flex items-center justify-center shrink-0">
          <Store className="h-5 w-5 text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-base font-semibold text-(--text-dark) leading-tight truncate">ShopPilot</p>
          {user && <p className="text-xs text-(--text-light) truncate">{getRoleLabel(user)}</p>}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {navItems.map((item, idx) => {
          if (item.type === 'section') {
            return (
              <p key={idx} className="px-3 pt-4 pb-1 text-xs font-semibold text-(--text-light) uppercase tracking-wider">
                {item.label}
              </p>
            );
          }

          if (item.type === 'group') {
            const open = openGroups[item.name] ?? false;
            const active = isGroupActive(item);
            return (
              <div key={item.name}>
                <button
                  type="button"
                  onClick={() => toggleGroup(item.name)}
                  className={cn(
                    linkBase, 'w-full justify-between',
                    active ? linkActive : linkIdle
                  )}
                >
                  <span className="flex items-center gap-3">
                    <item.icon className="h-5 w-5 shrink-0" />
                    {item.name}
                  </span>
                  <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
                </button>
                {open && (
                  <div className="mt-0.5 mb-1">
                    {item.children.map((child) => {
                      const childActive = location.pathname.startsWith(child.href);
                      return (
                        <Link
                          key={child.href}
                          to={child.href}
                          className={cn(subLinkBase, childActive ? subLinkActive : subLinkIdle)}
                        >
                          {child.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          // type === 'link'
          const active = location.pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(linkBase, active ? linkActive : linkIdle)}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: Settings */}
      <div className="px-3 py-3 border-t border-(--border-color)">
        <Link
          to="/settings"
          className={cn(
            linkBase,
            location.pathname.startsWith('/settings') ? linkActive : linkIdle
          )}
        >
          <Settings className="h-5 w-5 shrink-0" />
          Configuración
        </Link>
      </div>
    </div>
  );
}
