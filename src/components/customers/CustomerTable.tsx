import { Customer } from '@/models/customer.model';
import { CircleIconButton } from '@/components/ui/CircleIconButton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Pencil, Trash2, Mail, Phone } from 'lucide-react';

function CustomerAvatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
  const colors = [
    'bg-blue-100 text-blue-700',
    'bg-purple-100 text-purple-700',
    'bg-green-100 text-green-700',
    'bg-orange-100 text-orange-700',
    'bg-pink-100 text-pink-700',
  ];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className={`h-9 w-9 rounded-full ${color} flex items-center justify-center text-sm font-semibold shrink-0`}>
      {initials}
    </div>
  );
}

interface CustomerTableProps {
  customers: Customer[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function CustomerTable({ customers, onView, onEdit, onDelete }: CustomerTableProps) {
  return (
    <div className="bg-white border border-(--border-color) rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-(--bg-surface-2)">
            <TableHead className="w-10 pl-4">
              <input type="checkbox" className="rounded border-(--border-color)" />
            </TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Contacto</TableHead>
            <TableHead>Dirección</TableHead>
            <TableHead className="w-24 text-right pr-4">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.map((customer) => (
            <TableRow key={customer.id} className="hover:bg-(--bg-surface-2)/50">
              <TableCell className="pl-4 w-10">
                <input type="checkbox" className="rounded border-(--border-color)" />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <CustomerAvatar name={customer.name} />
                  <button
                    type="button"
                    onClick={() => onView(customer.id)}
                    className="text-sm font-medium text-(--primary-blue) hover:underline text-left"
                  >
                    {customer.name}
                  </button>
                </div>
              </TableCell>
              <TableCell>
                <div className="space-y-0.5">
                  {customer.email && (
                    <div className="flex items-center gap-1.5 text-sm text-(--text-medium)">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span>{customer.email}</span>
                    </div>
                  )}
                  {customer.phone && (
                    <div className="flex items-center gap-1.5 text-sm text-(--text-medium)">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      <span>{customer.phone}</span>
                    </div>
                  )}
                  {!customer.email && !customer.phone && (
                    <span className="text-sm text-(--text-light)">—</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <span className="text-sm text-(--text-medium) line-clamp-1">
                  {customer.address || '—'}
                </span>
              </TableCell>
              <TableCell className="pr-4">
                <div className="flex items-center justify-end gap-1.5">
                  <CircleIconButton title="Editar" onClick={() => onEdit(customer.id)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </CircleIconButton>
                  <CircleIconButton danger title="Eliminar" onClick={() => onDelete(customer.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </CircleIconButton>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
