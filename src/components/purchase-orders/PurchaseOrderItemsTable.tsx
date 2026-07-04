import { PurchaseOrderItem } from '@/models/purchase-order.model';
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

interface PurchaseOrderItemsTableProps {
  items: PurchaseOrderItem[];
  onRemove?: (itemId: string) => void;
  readonly?: boolean;
}

export function PurchaseOrderItemsTable({ items, onRemove, readonly = false }: PurchaseOrderItemsTableProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-[--text-medium]">No items in this purchase order</p>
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
            <TableHead className="text-right">Quantity Received</TableHead>
            <TableHead className="text-right">Unit Cost</TableHead>
            <TableHead className="text-right">Total Cost</TableHead>
            {!readonly && <TableHead className="text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-mono text-sm">{item.variantId}</TableCell>
              <TableCell className="text-right">{item.quantityOrdered}</TableCell>
              <TableCell className="text-right">{item.quantityReceived}</TableCell>
              <TableCell className="text-right">{formatCurrency(item.unitCost)}</TableCell>
              <TableCell className="text-right font-medium">
                {formatCurrency(item.totalCost)}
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
