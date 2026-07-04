import { SalesOrderItem } from '@/models/sales-order.model';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

interface OrderItemsTableProps {
  items: SalesOrderItem[];
  onRemove?: (itemId: string) => void;
  readonly?: boolean;
}

export function OrderItemsTable({ items, onRemove, readonly = false }: OrderItemsTableProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-[--text-medium]">No items in this order</p>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Variant ID</TableHead>
            <TableHead className="text-right">Quantity Ordered</TableHead>
            <TableHead className="text-right">Quantity Fulfilled</TableHead>
            <TableHead className="text-right">Unit Price</TableHead>
            <TableHead className="text-right">Discount</TableHead>
            <TableHead className="text-right">Total Price</TableHead>
            {!readonly && <TableHead className="text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-mono text-sm">{item.variantId}</TableCell>
              <TableCell className="text-right">{item.quantityOrdered}</TableCell>
              <TableCell className="text-right">{item.quantityFulfilled}</TableCell>
              <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
              <TableCell className="text-right">{formatCurrency(item.discountAmount)}</TableCell>
              <TableCell className="text-right font-medium">
                {formatCurrency(item.totalPrice)}
              </TableCell>
              {!readonly && (
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemove?.(item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
