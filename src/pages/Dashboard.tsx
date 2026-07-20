import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/card';
import { Package, ShoppingCart, Users, TruckIcon } from 'lucide-react';
import { productService } from '@/services/product.service';
import { salesOrderService } from '@/services/sales-order.service';
import { customerService } from '@/services/customer.service';
import { supplierService } from '@/services/supplier.service';

export default function Dashboard() {
  const { user } = useAuth();
  const clientId = user?.clientId;
  const [stats, setStats] = useState([
    { name: 'Total Products', value: '—', icon: Package },
    { name: 'Active Orders', value: '—', icon: ShoppingCart },
    { name: 'Customers', value: '—', icon: Users },
    { name: 'Suppliers', value: '—', icon: TruckIcon },
  ]);

  useEffect(() => {
    if (!clientId) return;

    const loadStats = async () => {
      const [products, orders, customers, suppliers] = await Promise.allSettled([
        productService.list(clientId, undefined, 1, 1),
        salesOrderService.list(clientId, 1, 1),
        customerService.list(clientId, 1, 1),
        supplierService.list(clientId, 1, 1),
      ]);

      setStats([
        {
          name: 'Total Products',
          value: products.status === 'fulfilled' ? String(products.value.total) : '—',
          icon: Package,
        },
        {
          name: 'Active Orders',
          value: orders.status === 'fulfilled' ? String(orders.value.total) : '—',
          icon: ShoppingCart,
        },
        {
          name: 'Customers',
          value: customers.status === 'fulfilled' ? String(customers.value.total) : '—',
          icon: Users,
        },
        {
          name: 'Suppliers',
          value: suppliers.status === 'fulfilled' ? String(suppliers.value.total) : '—',
          icon: TruckIcon,
        },
      ]);
    };

    loadStats();
  }, [clientId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[--text-dark]">Dashboard</h1>
        <p className="text-[--text-medium]">Welcome to ShopPilot</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[--text-medium]">{stat.name}</p>
                <p className="text-2xl font-bold text-[--text-dark] mt-1">{stat.value}</p>
              </div>
              <div className="h-12 w-12 bg-[--accent-light] rounded-lg flex items-center justify-center">
                <stat.icon className="h-6 w-6 text-[--primary-blue]" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-[--text-dark] mb-4">Recent Activity</h2>
        <p className="text-[--text-medium]">No recent activity</p>
      </Card>
    </div>
  );
}
