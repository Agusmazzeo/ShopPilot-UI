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
      return 'Draft';
    case 'submitted':
      return 'Submitted';
    case 'received':
      return 'Received';
    case 'cancelled':
      return 'Cancelled';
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
            <TableHead>Order Number</TableHead>
            <TableHead>Supplier</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Total Amount</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead className="text-right">Actions</TableHead>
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
                    title="View details"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  {order.status === 'draft' && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(order.id)}
                        title="Edit purchase order"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onSubmit(order.id)}
                        title="Submit purchase order"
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
                        title="Mark as received"
                        className="text-(--success) hover:text-(--success)"
                      >
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onCancel(order.id)}
                        title="Cancel purchase order"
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
                      title="Delete purchase order"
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
