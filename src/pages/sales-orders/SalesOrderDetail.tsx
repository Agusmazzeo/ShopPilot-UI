import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { salesOrderService } from '@/services/sales-order.service';
import { SalesOrder, SalesOrderItem } from '@/models/sales-order.model';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Pencil, CheckCircle, XCircle, Package } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { useAuth } from '@/contexts/AuthContext';
import { StatusBadge } from '@/components/sales-orders/StatusBadge';
import { OrderItemsTable } from '@/components/sales-orders/OrderItemsTable';
import { customerService } from '@/services/customer.service';
import { Customer } from '@/models/customer.model';

export default function SalesOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [order, setOrder] = useState<SalesOrder | null>(null);
  const [items, setItems] = useState<SalesOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [customer, setCustomer] = useState<Customer | null>(null);

  const clientId = user?.clientId;

  useEffect(() => {
    if (clientId) {
      loadOrder();
      loadItems();
    }
  }, [id, clientId]);

  const loadOrder = async () => {
    if (!clientId) return;
    try {
      const data = await salesOrderService.get(clientId, id!);
      setOrder(data);
      customerService.get(clientId, data.customerId)
        .then(setCustomer)
        .catch(() => {});
    } catch (error: any) {
      toast.error('Failed to load sales order', error.response?.data?.message);
      navigate('/sales-orders');
    } finally {
      setLoading(false);
    }
  };

  const loadItems = async () => {
    if (!clientId) return;
    try {
      const data = await salesOrderService.listItems(clientId, id!);
      setItems(data);
    } catch (error: any) {
      console.error('Failed to load order items:', error);
    }
  };

  const handleConfirm = async () => {
    if (!clientId || !order) return;
    try {
      setActionLoading(true);
      await salesOrderService.confirm(clientId, order.id);
      toast.success('Order confirmed successfully');
      loadOrder();
    } catch (error: any) {
      toast.error('Failed to confirm order', error.response?.data?.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!clientId || !order) return;
    if (!confirm('Are you sure you want to cancel this order?')) return;
    try {
      setActionLoading(true);
      await salesOrderService.cancel(clientId, order.id);
      toast.success('Order cancelled successfully');
      loadOrder();
    } catch (error: any) {
      toast.error('Failed to cancel order', error.response?.data?.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleFulfill = async () => {
    if (!clientId || !order) return;
    if (!confirm('Mark this order as fulfilled?')) return;
    try {
      setActionLoading(true);
      const payload = items.map(item => ({
        itemId: item.id,
        quantityFulfilled: item.quantityOrdered,
      }));
      const updated = await salesOrderService.fulfill(clientId, order.id, payload);
      setOrder(updated);
      toast.success('Order fulfilled successfully');
    } catch (error: any) {
      toast.error('Failed to fulfill order', error.response?.data?.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !order) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-(--text-medium)">Cargando...</p>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const canConfirm = order.status === 'draft';
  const canCancel = order.status !== 'cancelled' && order.status !== 'fulfilled';
  const canFulfill = order.status === 'confirmed' || order.status === 'processing';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/sales-orders')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-(--text-dark)">{order.orderNumber}</h1>
            <p className="text-(--text-medium)">Venta</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {canConfirm && (
            <Button
              onClick={handleConfirm}
              disabled={actionLoading}
              className="gap-2"
            >
              <CheckCircle className="h-4 w-4" />
              Confirmar orden
            </Button>
          )}
          {canFulfill && (
            <Button
              onClick={handleFulfill}
              disabled={actionLoading}
              variant="secondary"
              className="gap-2"
            >
              <Package className="h-4 w-4" />
              Despachar
            </Button>
          )}
          {canCancel && (
            <Button
              onClick={handleCancel}
              disabled={actionLoading}
              variant="destructive"
              className="gap-2"
            >
              <XCircle className="h-4 w-4" />
              Cancelar
            </Button>
          )}
          <Button onClick={() => navigate(`/sales-orders/${id}/edit`)} variant="outline">
            <Pencil className="h-4 w-4" />
            Editar
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Resumen</TabsTrigger>
          <TabsTrigger value="items">Artículos ({items.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card className="p-6">
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Estado</h3>
                  <StatusBadge status={order.status} />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Cliente</h3>
                  <p className="text-(--text-dark)">{customer?.name ?? order.customerId}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Fecha de la orden</h3>
                  <p className="text-(--text-dark)">
                    {new Date(order.orderDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Total</h3>
                  <p className="text-(--text-dark) font-semibold text-lg">
                    {formatCurrency(order.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-sm font-medium text-(--text-medium) mb-4">Resumen de la orden</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-(--text-medium)">Subtotal</span>
                    <span className="text-(--text-dark)">{formatCurrency(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-(--text-medium)">Impuestos</span>
                    <span className="text-(--text-dark)">{formatCurrency(order.taxAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-(--text-medium)">Envío</span>
                    <span className="text-(--text-dark)">{formatCurrency(order.shippingAmount)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t font-semibold">
                    <span className="text-(--text-dark)">Total</span>
                    <span className="text-(--text-dark)">{formatCurrency(order.totalAmount)}</span>
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-sm font-medium text-(--text-medium) mb-4">Direcciones</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-medium text-(--text-dark) mb-2">Dirección de envío</h4>
                    <p className="text-(--text-medium) whitespace-pre-line">{order.shippingAddress}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-(--text-dark) mb-2">Dirección de facturación</h4>
                    <p className="text-(--text-medium) whitespace-pre-line">{order.billingAddress}</p>
                  </div>
                </div>
              </div>

              {order.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Notas</h3>
                  <p className="text-(--text-dark)">{order.notes}</p>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="items">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-(--text-dark) mb-6">Artículos de la orden</h2>
            <OrderItemsTable items={items} readonly />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
