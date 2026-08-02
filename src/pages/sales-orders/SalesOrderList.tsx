import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { salesOrderService } from '@/services/sales-order.service';
import { SalesOrder } from '@/models/sales-order.model';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { SalesOrderTable } from '@/components/sales-orders/SalesOrderTable';
import { ShoppingCart, Plus, Search } from 'lucide-react';
import { useShopStore } from '@/stores/shop.store';

export default function SalesOrderList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { selectedShopId } = useShopStore();
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 20;

  const clientId = user?.clientId;

  useEffect(() => {
    if (clientId) {
      loadOrders();
    }
  }, [clientId, page, selectedShopId]);

  const loadOrders = async () => {
    if (!clientId) return;

    try {
      setLoading(true);
      const result = await salesOrderService.list(clientId, page, pageSize, selectedShopId ?? undefined);
      setOrders(result.data);
      setTotal(result.total);
    } catch (error: any) {
      toast.error('Failed to load sales orders', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (orderId: string) => {
    if (!clientId) return;
    if (!confirm('Are you sure you want to delete this sales order?')) return;

    try {
      await salesOrderService.delete(clientId, orderId);
      toast.success('Sales order deleted successfully');
      loadOrders();
    } catch (error: any) {
      toast.error('Failed to delete sales order', error.response?.data?.message);
    }
  };

  const handleView = (orderId: string) => {
    navigate(`/sales-orders/${orderId}`);
  };

  const handleEdit = (orderId: string) => {
    navigate(`/sales-orders/${orderId}/edit`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">Sales Orders</h1>
          <p className="text-(--text-medium)">Manage customer orders and fulfillment</p>
        </div>
        <Button onClick={() => navigate('/sales-orders/new')} className="gap-2">
          <Plus className="h-4 w-4" />
          New Order
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-medium)" />
            <Input
              placeholder="Search orders by number or customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button variant="outline">
            Search
          </Button>
        </div>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-(--text-medium)">Loading sales orders...</p>
          </div>
        </div>
      ) : orders.length === 0 ? (
        <Card className="p-12">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 bg-(--accent-light) rounded-lg flex items-center justify-center mb-4">
              <ShoppingCart className="h-6 w-6 text-(--primary-blue)" />
            </div>
            <h3 className="text-lg font-medium text-(--text-dark) mb-2">No sales orders found</h3>
            <p className="text-(--text-medium) mb-4">
              {searchQuery ? 'Try a different search term' : 'Get started by creating your first sales order'}
            </p>
            {!searchQuery && (
              <Button onClick={() => navigate('/sales-orders/new')} className="gap-2">
                <Plus className="h-4 w-4" />
                Create Sales Order
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <>
          <SalesOrderTable
            orders={orders}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />

          {total > pageSize && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-(--text-medium)">
                Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total} orders
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setPage(page + 1)}
                  disabled={page * pageSize >= total}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
