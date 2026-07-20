import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { purchaseOrderService } from '@/services/purchase-order.service';
import { PurchaseOrder, PurchaseOrderItem } from '@/models/purchase-order.model';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Pencil, Send, XCircle, PackageCheck } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { useAuth } from '@/contexts/AuthContext';
import { PurchaseOrderStatusBadge } from '@/components/purchase-orders/PurchaseOrderStatusBadge';
import { PurchaseOrderItemsTable } from '@/components/purchase-orders/PurchaseOrderItemsTable';

export default function PurchaseOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [order, setOrder] = useState<PurchaseOrder | null>(null);
  const [items, setItems] = useState<PurchaseOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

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
      const data = await purchaseOrderService.get(clientId, id!);
      setOrder(data);
    } catch (error: any) {
      toast.error('Failed to load purchase order', error.response?.data?.message);
      navigate('/purchase-orders');
    } finally {
      setLoading(false);
    }
  };

  const loadItems = async () => {
    if (!clientId) return;
    try {
      const data = await purchaseOrderService.listItems(clientId, id!);
      setItems(data);
    } catch (error: any) {
      console.error('Failed to load order items:', error);
    }
  };

  const handleSubmit = async () => {
    if (!clientId || !order) return;
    try {
      setActionLoading(true);
      await purchaseOrderService.submit(clientId, order.id);
      toast.success('Purchase order submitted successfully');
      loadOrder();
    } catch (error: any) {
      toast.error('Failed to submit order', error.response?.data?.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!clientId || !order) return;
    if (!confirm('Are you sure you want to cancel this purchase order?')) return;
    try {
      setActionLoading(true);
      await purchaseOrderService.cancel(clientId, order.id);
      toast.success('Purchase order cancelled successfully');
      loadOrder();
    } catch (error: any) {
      toast.error('Failed to cancel order', error.response?.data?.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReceive = async () => {
    if (!clientId || !order) return;
    if (!confirm('Receive all items at ordered quantities?')) return;
    try {
      setActionLoading(true);
      const payload = items.map(item => ({
        itemId: item.id,
        quantityReceived: item.quantityOrdered,
      }));
      const updated = await purchaseOrderService.receive(clientId, order.id, payload);
      setOrder(updated);
      toast.success('Items received successfully');
    } catch (error: any) {
      toast.error('Failed to receive items', error.response?.data?.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !order) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-(--text-medium)">Loading...</p>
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

  const canSubmit = order.status === 'draft';
  const canCancel = order.status !== 'cancelled' && order.status !== 'received';
  const canReceive = order.status === 'submitted' || order.status === 'partially_received';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/purchase-orders')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-(--text-dark)">{order.poNumber}</h1>
            <p className="text-(--text-medium)">Purchase Order</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {canSubmit && (
            <Button
              onClick={handleSubmit}
              disabled={actionLoading}
              className="gap-2"
            >
              <Send className="h-4 w-4" />
              Submit Order
            </Button>
          )}
          {canReceive && (
            <Button
              onClick={handleReceive}
              disabled={actionLoading}
              variant="secondary"
              className="gap-2"
            >
              <PackageCheck className="h-4 w-4" />
              Receive Items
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
              Cancel
            </Button>
          )}
          <Button onClick={() => navigate(`/purchase-orders/${id}/edit`)} variant="outline">
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="items">Items ({items.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card className="p-6">
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Status</h3>
                  <PurchaseOrderStatusBadge status={order.status} />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Supplier</h3>
                  <p className="text-(--text-dark)">{order.supplierId}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Order Date</h3>
                  <p className="text-(--text-dark)">
                    {new Date(order.orderDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Total Amount</h3>
                  <p className="text-(--text-dark) font-semibold text-lg">
                    {formatCurrency(order.totalAmount)}
                  </p>
                </div>
              </div>

              {order.expectedDeliveryDate && (
                <div className="border-t pt-6">
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Expected Delivery</h3>
                  <p className="text-(--text-dark)">
                    {new Date(order.expectedDeliveryDate).toLocaleDateString()}
                  </p>
                </div>
              )}

              {order.receivedDate && (
                <div className="border-t pt-6">
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Received Date</h3>
                  <p className="text-(--text-dark)">
                    {new Date(order.receivedDate).toLocaleDateString()}
                  </p>
                </div>
              )}

              {order.notes && (
                <div className="border-t pt-6">
                  <h3 className="text-sm font-medium text-(--text-medium) mb-2">Notes</h3>
                  <p className="text-(--text-dark)">{order.notes}</p>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="items">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-(--text-dark) mb-6">Purchase Order Items</h2>
            <PurchaseOrderItemsTable items={items} readonly />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
