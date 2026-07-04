import { ProductVariant } from '@/models/product.model';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';

interface VariantTableProps {
  variants: ProductVariant[];
  onUpdate: () => void;
}

export function VariantTable({ variants, onUpdate }: VariantTableProps) {
  if (variants.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-[--text-medium]">No variants found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>SKU</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Stock</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {variants.map((variant) => (
            <TableRow key={variant.id}>
              <TableCell className="font-mono">{variant.sku}</TableCell>
              <TableCell>{variant.name}</TableCell>
              <TableCell>${variant.price.toFixed(2)}</TableCell>
              <TableCell>{variant.quantity}</TableCell>
              <TableCell>
                <Badge variant={variant.isActive ? 'default' : 'secondary'}>
                  {variant.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button variant="ghost" size="icon">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
