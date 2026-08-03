import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { purchaseOrderService } from '@/services/purchase-order.service';
import { PurchaseOrder } from '@/models/purchase-order.model';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PurchaseOrderTable } from '@/components/purchase-orders/PurchaseOrderTable';
import { ShoppingCart, Plus } from 'lucide-react';
import { useShopStore } from '@/stores/shop.store';

export default function PurchaseOrderList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { selectedShopId } = useShopStore();
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 20;

  const clientId = user?.clientId;

  useEffect(() => {
    if (clientId) {
      loadPurchaseOrders();
    }
  }, [clientId, page, selectedShopId]);

  const loadPurchaseOrders = async () => {
    if (!clientId) return;

    try {
      setLoading(true);
      const result = await purchaseOrderService.list(clientId, page, pageSize, selectedShopId ?? undefined);
      setPurchaseOrders(result.data);
      setTotal(result.total);
    } catch (error: any) {
      toast.error('Failed to load purchase orders', error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (orderId: string) => {
    if (!clientId) return;
    if (!confirm('Are you sure you want to delete this purchase order?')) return;

    try {
      await purchaseOrderService.delete(clientId, orderId);
      toast.success('Purchase order deleted successfully');
      loadPurchaseOrders();
    } catch (error: any) {
      toast.error('Failed to delete purchase order', error.response?.data?.message);
    }
  };

  const handleView = (orderId: string) => {
    navigate(`/purchase-orders/${orderId}`);
  };

  const handleEdit = (orderId: string) => {
    navigate(`/purchase-orders/${orderId}/edit`);
  };

  const handleSubmit = async (orderId: string) => {
    if (!clientId) return;
    if (!confirm('Are you sure you want to submit this purchase order?')) return;

    try {
      await purchaseOrderService.submit(clientId, orderId);
      toast.success('Purchase order submitted successfully');
      loadPurchaseOrders();
    } catch (error: any) {
      toast.error('Failed to submit purchase order', error.response?.data?.message);
    }
  };

  const handleCancel = async (orderId: string) => {
    if (!clientId) return;
    if (!confirm('Are you sure you want to cancel this purchase order?')) return;

    try {
      await purchaseOrderService.cancel(clientId, orderId);
      toast.success('Purchase order cancelled successfully');
      loadPurchaseOrders();
    } catch (error: any) {
      toast.error('Failed to cancel purchase order', error.response?.data?.message);
    }
  };

  const handleReceive = async (orderId: string) => {
    if (!clientId) return;
    if (!confirm('Are you sure you want to mark this purchase order as received?')) return;

    try {
      await purchaseOrderService.receive(clientId, orderId, []);
      toast.success('Purchase order marked as received');
      loadPurchaseOrders();
    } catch (error: any) {
      toast.error('Failed to receive purchase order', error.response?.data?.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-(--text-dark)">Órdenes de compra</h1>
          <p className="text-(--text-medium)">Gestioná las órdenes de compra a proveedores</p>
        </div>
        <Button onClick={() => navigate('/purchase-orders/new')} className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva orden de compra
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-(--text-medium)">Cargando órdenes de compra...</p>
          </div>
        </div>
      ) : purchaseOrders.length === 0 ? (
        <Card className="p-12">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 bg-(--accent-light) rounded-lg flex items-center justify-center mb-4">
              <ShoppingCart className="h-6 w-6 text-(--primary-blue)" />
            </div>
            <h3 className="text-lg font-medium text-(--text-dark) mb-2">No se encontraron órdenes de compra</h3>
            <p className="text-(--text-medium) mb-4">
              Comenzá creando tu primera orden de compra
            </p>
            <Button onClick={() => navigate('/purchase-orders/new')} className="gap-2">
              <Plus className="h-4 w-4" />
              Nueva orden de compra
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <PurchaseOrderTable
            purchaseOrders={purchaseOrders}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            onReceive={handleReceive}
          />

          {total > pageSize && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-(--text-medium)">
                Mostrando {(page - 1) * pageSize + 1} a {Math.min(page * pageSize, total)} de {total}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setPage(page + 1)}
                  disabled={page * pageSize >= total}
                >
                  Siguiente
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
