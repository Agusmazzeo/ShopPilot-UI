import { PurchaseOrder } from '@/models/purchase-order.model';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Eye, Pencil, Trash2, Send, XCircle, CheckCircle } from 'lucide-react';

interface PurchaseOrderTableProps {
  purchaseOrders: PurchaseOrder[];
  onView: (orderId: string) => void;
  onEdit: (orderId: string) => void;
  onDelete: (orderId: string) => void;
  onSubmit: (orderId: string) => void;
  onCancel: (orderId: string) => void;
  onReceive: (orderId: string) => void;
}

const getStatusBadgeVariant = (status: PurchaseOrder['status']) => {
  switch (status) {
    case 'draft':
      return 'secondary';
    case 'submitted':
      return 'default';
    case 'received':
      return 'default';
    case 'cancelled':
      return 'secondary';
    default:
      return 'secondary';
  }
};

const getStatusLabel = (status: PurchaseOrder['status']) => {
  switch (status) {
    case 'draft':
      return 'Borrador';
    case 'submitted':
      return 'Enviado';
    case 'received':
      return 'Recibido';
    case 'cancelled':
      return 'Cancelado';
    default:
      return status;
  }
};

export function PurchaseOrderTable({
  purchaseOrders,
  onView,
  onEdit,
  onDelete,
  onSubmit,
  onCancel,
  onReceive,
}: PurchaseOrderTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Orden de compra</TableHead>
            <TableHead>Proveedor</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {purchaseOrders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-medium">{order.orderNumber}</TableCell>
              <TableCell>
                <span className="text-(--text-dark)">{order.supplierId}</span>
              </TableCell>
              <TableCell>
                <Badge variant={getStatusBadgeVariant(order.status)}>
                  {getStatusLabel(order.status)}
                </Badge>
              </TableCell>
              <TableCell className="text-right font-medium">
                {formatCurrency(order.totalAmount)}
              </TableCell>
              <TableCell className="text-(--text-medium)">
                {formatDate(order.createdAt)}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onView(order.id)}
                    title="Ver detalles"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  {order.status === 'draft' && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(order.id)}
                        title="Editar orden de compra"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onSubmit(order.id)}
                        title="Enviar orden de compra"
                        className="text-(--success) hover:text-(--success)"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                  {order.status === 'submitted' && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onReceive(order.id)}
                        title="Marcar como recibida"
                        className="text-(--success) hover:text-(--success)"
                      >
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onCancel(order.id)}
                        title="Cancelar orden de compra"
                        className="text-(--warning) hover:text-(--warning)"
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                  {(order.status === 'draft' || order.status === 'cancelled') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(order.id)}
                      title="Eliminar orden de compra"
                      className="text-(--danger) hover:text-(--danger)"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
