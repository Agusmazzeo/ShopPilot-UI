import { LowStockItem } from '@/models/inventory.model';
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
import { TrendingDown, Package } from 'lucide-react';

interface InventoryTableProps {
  items: LowStockItem[];
  onAdjust: (item: LowStockItem) => void;
}

export function InventoryTable({ items, onAdjust }: InventoryTableProps) {
  const getStockStatus = (current: number, threshold: number) => {
    const percentage = (current / threshold) * 100;
    if (percentage <= 50) return { label: 'Critical', variant: 'destructive' as const };
    if (percentage <= 100) return { label: 'Low', variant: 'secondary' as const };
    return { label: 'Normal', variant: 'default' as const };
  };

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Variant</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead className="text-right">Current Stock</TableHead>
            <TableHead className="text-right">Threshold</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const status = getStockStatus(item.currentQuantity, item.threshold);
            return (
              <TableRow key={`${item.variantId}-${item.shopId}`}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 bg-(--accent-light) rounded flex items-center justify-center">
                      <Package className="h-4 w-4 text-(--primary-blue)" />
                    </div>
                    <p className="font-medium text-(--text-dark)">{item.productName}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <p className="text-(--text-dark)">{item.variantName}</p>
                </TableCell>
                <TableCell>
                  <code className="text-sm bg-(--accent-light) px-2 py-1 rounded">
                    {item.sku}
                  </code>
                </TableCell>
                <TableCell className="text-right">
                  <span
                    className={`font-medium ${
                      item.currentQuantity <= item.threshold * 0.5
                        ? 'text-(--danger)'
                        : item.currentQuantity <= item.threshold
                        ? 'text-(--warning)'
                        : 'text-(--text-dark)'
                    }`}
                  >
                    {item.currentQuantity}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="text-(--text-medium)">{item.threshold}</span>
                </TableCell>
                <TableCell>
                  <Badge variant={status.variant}>
                    {status.label === 'Critical' && (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onAdjust(item)}
                    title="Adjust inventory"
                  >
                    Adjust
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
