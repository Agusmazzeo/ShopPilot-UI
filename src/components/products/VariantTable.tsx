import { ProductVariant } from '@/models/product.model';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2 } from 'lucide-react';

interface VariantTableProps {
  variants: ProductVariant[];
  onEdit?: (variant: ProductVariant) => void;
  onDelete?: (variantId: string) => void;
}

export function VariantTable({ variants, onEdit, onDelete }: VariantTableProps) {
  if (variants.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-(--text-medium)">No variants found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-(--border-color)">
            <th className="text-left py-2 pr-4 font-medium text-(--text-medium)">SKU</th>
            <th className="text-left py-2 pr-4 font-medium text-(--text-medium)">Name</th>
            <th className="text-right py-2 pr-4 font-medium text-(--text-medium)">Price</th>
            <th className="text-right py-2 pr-4 font-medium text-(--text-medium)">Compare At</th>
            <th className="text-right py-2 pr-4 font-medium text-(--text-medium)">Stock</th>
            <th className="text-left py-2 pr-4 font-medium text-(--text-medium)">Weight</th>
            <th className="text-left py-2 pr-4 font-medium text-(--text-medium)">Status</th>
            {(onEdit || onDelete) && (
              <th className="text-right py-2 font-medium text-(--text-medium)">Actions</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-(--border-color)">
          {variants.map((v) => (
            <tr key={v.id} className="hover:bg-(--bg-surface-2)">
              <td className="py-3 pr-4 font-mono text-xs text-(--text-medium)">{v.sku}</td>
              <td className="py-3 pr-4 text-(--text-dark)">
                {v.name}
                {v.isDefault && (
                  <span className="ml-2 text-xs bg-(--accent-light) text-(--primary-blue) px-1.5 py-0.5 rounded-full">
                    Default
                  </span>
                )}
              </td>
              <td className="py-3 pr-4 text-right text-(--text-dark)">${v.price.toFixed(2)}</td>
              <td className="py-3 pr-4 text-right text-(--text-medium)">
                {v.compareAtPrice != null ? (
                  <span className="line-through">${v.compareAtPrice.toFixed(2)}</span>
                ) : '—'}
              </td>
              <td className="py-3 pr-4 text-right">
                <span className={v.quantity > 0 ? 'text-green-600' : 'text-(--danger)'}>
                  {v.quantity}
                </span>
              </td>
              <td className="py-3 pr-4 text-(--text-medium)">
                {v.weight != null ? `${v.weight} ${v.weightUnit || ''}` : '—'}
              </td>
              <td className="py-3 pr-4">
                <Badge variant={v.isActive ? 'default' : 'secondary'}>
                  {v.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </td>
              {(onEdit || onDelete) && (
                <td className="py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {onEdit && (
                      <Button variant="ghost" size="sm" onClick={() => onEdit(v)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-(--danger)"
                        onClick={() => onDelete(v.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
