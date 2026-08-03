import { SalesOrder } from '@/models/sales-order.model';
import { CircleIconButton } from '@/components/ui/CircleIconButton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { MoreVertical, Eye, Pencil, Trash2 } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(amount);

const formatDate = (dateString: string) => {
  const d = new Date(dateString);
  const day = d.getDate();
  const monthShort = d.toLocaleDateString('es-AR', { month: 'short' });
  const time = d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${day} ${monthShort} ${time}`;
};

function PaymentBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    paid: { label: '$ Recibido', className: 'bg-green-100 text-green-700 border-green-200' },
    pending: { label: '\u23F3 Pendiente', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    refunded: { label: '\u21A9 Reembolsado', className: 'bg-gray-100 text-gray-600 border-gray-200' },
    confirmed: { label: '$ Recibido', className: 'bg-green-100 text-green-700 border-green-200' },
    processing: { label: '\u23F3 Pendiente', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    draft: { label: '\u23F3 Pendiente', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    partially_fulfilled: { label: '\u23F3 Pendiente', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    fulfilled: { label: '$ Recibido', className: 'bg-green-100 text-green-700 border-green-200' },
    cancelled: { label: '\u21A9 Reembolsado', className: 'bg-gray-100 text-gray-600 border-gray-200' },
  };
  const cfg = map[status] ?? { label: status, className: 'bg-gray-100 text-gray-600 border-gray-200' };
  return (
    <span className={`inline-flex items-center text-xs border rounded-full px-2.5 py-1 font-medium ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

function ShippingBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    pending: { label: '\uD83D\uDCE6 Por empaquetar', className: 'bg-gray-100 text-gray-600 border-gray-200' },
    shipped: { label: '\u2713 Enviada', className: 'bg-green-100 text-green-700 border-green-200' },
    delivered: { label: '\u2713 Entregada', className: 'bg-green-100 text-green-700 border-green-200' },
    pickup: { label: '\uD83C\uDFEA Por retirar', className: 'bg-blue-100 text-blue-700 border-blue-200' },
    draft: { label: '\uD83D\uDCE6 Por empaquetar', className: 'bg-gray-100 text-gray-600 border-gray-200' },
    confirmed: { label: '\uD83D\uDCE6 Por empaquetar', className: 'bg-gray-100 text-gray-600 border-gray-200' },
    processing: { label: '\uD83D\uDCE6 Por empaquetar', className: 'bg-gray-100 text-gray-600 border-gray-200' },
    partially_fulfilled: { label: '\uD83D\uDCE6 Por empaquetar', className: 'bg-gray-100 text-gray-600 border-gray-200' },
    fulfilled: { label: '\u2713 Entregada', className: 'bg-green-100 text-green-700 border-green-200' },
    cancelled: { label: '\u2713 Entregada', className: 'bg-gray-100 text-gray-600 border-gray-200' },
  };
  const cfg = map[status] ?? { label: status, className: 'bg-gray-100 text-gray-600 border-gray-200' };
  return (
    <span className={`inline-flex items-center text-xs border rounded-full px-2.5 py-1 font-medium ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

interface SalesOrderTableProps {
  orders: SalesOrder[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function SalesOrderTable({ orders, onView, onEdit, onDelete }: SalesOrderTableProps) {
  return (
    <div className="bg-white border border-(--border-color) rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-(--bg-surface-2)">
            <TableHead className="w-10 pl-4">
              <input type="checkbox" className="rounded border-(--border-color)" />
            </TableHead>
            <TableHead>Venta</TableHead>
            <TableHead>Fecha ↓</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Productos</TableHead>
            <TableHead>Pago</TableHead>
            <TableHead>Envio</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id} className="hover:bg-(--bg-surface-2)/50">
              <TableCell className="pl-4 w-10">
                <input type="checkbox" className="rounded border-(--border-color)" />
              </TableCell>
              <TableCell>
                <button
                  type="button"
                  onClick={() => onView(order.id)}
                  className="text-sm font-medium text-(--primary-blue) hover:underline"
                >
                  #{order.orderNumber}
                </button>
              </TableCell>
              <TableCell>
                <span className="text-sm text-(--text-medium)">{formatDate(order.createdAt)}</span>
              </TableCell>
              <TableCell>
                <span className="text-sm text-(--text-dark)">{order.customerId}</span>
              </TableCell>
              <TableCell className="text-right">
                <span className="text-sm font-medium text-(--text-dark)">
                  {formatCurrency(order.totalAmount)}
                </span>
              </TableCell>
              <TableCell>
                <span className="text-sm text-(--text-medium)">
                  {order.items?.length ?? 1} unid.
                </span>
              </TableCell>
              <TableCell>
                <PaymentBadge status={order.paymentStatus ?? order.status} />
              </TableCell>
              <TableCell>
                <ShippingBadge status={order.shippingStatus ?? order.status} />
              </TableCell>
              <TableCell className="pr-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <CircleIconButton>
                      <MoreVertical className="h-3.5 w-3.5" />
                    </CircleIconButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onView(order.id)}>
                      <Eye className="mr-2 h-4 w-4" /> Ver detalles
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onEdit(order.id)}>
                      <Pencil className="mr-2 h-4 w-4" /> Editar
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onDelete(order.id)} className="text-(--danger)">
                      <Trash2 className="mr-2 h-4 w-4" /> Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
