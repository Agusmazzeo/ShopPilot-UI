import { useState } from 'react';
import { CircleIconButton } from '@/components/ui/CircleIconButton';
import { EyeOff, History, Pencil } from 'lucide-react';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';

// Matches LowStockItem from inventory.model.ts (no productImageUrl / isActive available)
interface InventoryRow {
  id: string;          // variantId
  productName: string;
  productImageUrl?: string;
  isActive?: boolean;
  variantName?: string;
  sku?: string;
  quantity: number | null; // currentQuantity; null/-1 = infinite
}

interface InventoryTableProps {
  rows: InventoryRow[];
  onQuantityChange?: (id: string, quantity: number | null) => void;
}

function StockInput({
  quantity,
  onChange,
}: {
  quantity: number | null;
  onChange: (q: number | null) => void;
}) {
  const isInfinite = quantity === null || quantity < 0;
  const borderClass = isInfinite
    ? 'border-(--border-color)'
    : quantity === 0
    ? 'border-red-400 bg-red-50'
    : quantity <= 4
    ? 'border-yellow-400 bg-yellow-50'
    : 'border-(--border-color)';

  return (
    <div className="flex items-center gap-1.5">
      <input
        type={isInfinite ? 'text' : 'number'}
        value={isInfinite ? '∞' : quantity ?? ''}
        onChange={(e) => {
          const v = e.target.value;
          if (v === '∞' || v === '') onChange(null);
          else onChange(parseInt(v, 10) || 0);
        }}
        className={`w-20 text-sm border rounded-md px-2 py-1.5 text-center outline-none focus:ring-1 focus:ring-(--primary-blue) ${borderClass}`}
      />
      <CircleIconButton title="Editar variantes" className="h-7 w-7">
        <Pencil className="h-3 w-3" />
      </CircleIconButton>
    </div>
  );
}

export function InventoryTable({ rows, onQuantityChange }: InventoryTableProps) {
  const [localQuantities, setLocalQuantities] = useState<Record<string, number | null>>({});

  const handleChange = (id: string, q: number | null) => {
    setLocalQuantities((prev) => ({ ...prev, [id]: q }));
    onQuantityChange?.(id, q);
  };

  return (
    <div className="bg-white border border-(--border-color) rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-(--bg-surface-2)">
            <TableHead>Producto</TableHead>
            <TableHead className="w-40">Stock</TableHead>
            <TableHead className="w-48">Variantes</TableHead>
            <TableHead className="w-36">SKU</TableHead>
            <TableHead className="w-16 text-center">Historial</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const qty = localQuantities[row.id] !== undefined ? localQuantities[row.id] : row.quantity;
            return (
              <TableRow key={row.id} className="hover:bg-(--bg-surface-2)/40">
                <TableCell>
                  <div className="flex items-center gap-3">
                    {row.productImageUrl ? (
                      <img
                        src={row.productImageUrl}
                        alt={row.productName}
                        className="h-12 w-12 rounded-md object-cover border border-(--border-color) shrink-0"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-md bg-(--bg-surface-2) border border-(--border-color) shrink-0 flex items-center justify-center text-lg">
                        📦
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-(--primary-blue)">{row.productName}</p>
                      {row.isActive === false && (
                        <span className="inline-flex items-center gap-1 mt-0.5 text-xs text-gray-500 bg-gray-100 border border-gray-200 rounded-full px-2 py-0.5">
                          <EyeOff className="h-3 w-3" /> Oculto
                        </span>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <StockInput quantity={qty} onChange={(q) => handleChange(row.id, q)} />
                </TableCell>
                <TableCell>
                  <span className="text-sm text-(--text-medium)">{row.variantName || '—'}</span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-(--text-medium)">{row.sku || 'Sin SKU'}</span>
                </TableCell>
                <TableCell className="text-center">
                  <CircleIconButton title="Ver historial">
                    <History className="h-3.5 w-3.5" />
                  </CircleIconButton>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
