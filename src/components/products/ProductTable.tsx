import { Product } from '@/models/product.model';
import { CircleIconButton } from '@/components/ui/CircleIconButton';
import { StockCell } from '@/components/ui/StockCell';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Share2, Copy, Trash2, EyeOff } from 'lucide-react';

interface ProductTableProps {
  products: Product[];
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleAll: () => void;
  onDelete?: (productId: string) => void;
}

function ProductThumbnail({ product }: { product: Product }) {
  const url = product.media?.[0]?.cdnUrl ?? product.media?.[0]?.url;
  if (url) {
    return (
      <img
        src={url}
        alt={product.name}
        className="h-14 w-14 rounded-md object-cover shrink-0 border border-(--border-color)"
      />
    );
  }
  return (
    <div className="h-14 w-14 rounded-md bg-(--bg-surface-2) border border-(--border-color) shrink-0 flex items-center justify-center">
      <span className="text-xl text-(--text-light)">📦</span>
    </div>
  );
}

function PriceCell({ value }: { value?: number | null }) {
  return (
    <div className="flex items-center border border-(--border-color) rounded-md px-2 py-1.5 bg-white w-28">
      <span className="text-sm text-(--text-medium) mr-1">$</span>
      <span className="text-sm text-(--text-dark)">{value != null ? value.toLocaleString('es-AR') : ''}</span>
    </div>
  );
}

export function ProductTable({ products, selected, onToggleSelect, onToggleAll, onDelete }: ProductTableProps) {
  const allSelected = products.length > 0 && products.every((p) => selected.has(p.id));

  return (
    <div className="bg-white border border-(--border-color) rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-(--bg-surface-2)">
            <TableHead className="w-10 pl-4">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleAll}
                className="rounded border-(--border-color)"
              />
            </TableHead>
            <TableHead>Producto</TableHead>
            <TableHead className="w-36">Stock</TableHead>
            <TableHead className="w-36">Precio</TableHead>
            <TableHead className="w-36">Promocional</TableHead>
            <TableHead className="w-32 text-right pr-4">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => {
            const defaultVariant = product.variants?.find((v) => v.isDefault) ?? product.variants?.[0];
            const price = defaultVariant?.price;
            const compareAtPrice = defaultVariant?.compareAtPrice;
            const quantity = defaultVariant?.quantity ?? null;

            return (
              <TableRow key={product.id} className="hover:bg-(--bg-surface-2)/50">
                <TableCell className="pl-4 w-10">
                  <input
                    type="checkbox"
                    checked={selected.has(product.id)}
                    onChange={() => onToggleSelect(product.id)}
                    className="rounded border-(--border-color)"
                  />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <ProductThumbnail product={product} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-(--primary-blue) truncate">{product.name}</p>
                      {!product.isActive && (
                        <span className="inline-flex items-center gap-1 mt-1 text-xs text-gray-500 bg-gray-100 border border-gray-200 rounded-full px-2 py-0.5">
                          <EyeOff className="h-3 w-3" />
                          Oculto
                        </span>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <StockCell quantity={quantity} />
                </TableCell>
                <TableCell>
                  <PriceCell value={compareAtPrice ?? price} />
                </TableCell>
                <TableCell>
                  <PriceCell value={compareAtPrice != null ? price : undefined} />
                </TableCell>
                <TableCell className="pr-4">
                  <div className="flex items-center justify-end gap-1.5">
                    <CircleIconButton title="Compartir">
                      <Share2 className="h-3.5 w-3.5" />
                    </CircleIconButton>
                    <CircleIconButton title="Duplicar">
                      <Copy className="h-3.5 w-3.5" />
                    </CircleIconButton>
                    {onDelete && (
                      <CircleIconButton
                        danger
                        title="Eliminar"
                        onClick={() => onDelete(product.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </CircleIconButton>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
