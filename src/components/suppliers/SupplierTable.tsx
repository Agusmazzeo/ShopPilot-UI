import { Supplier } from '@/models/supplier.model';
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
import { Eye, Pencil, Trash2, Mail, Phone, MapPin } from 'lucide-react';

interface SupplierTableProps {
  suppliers: Supplier[];
  onView: (supplierId: string) => void;
  onEdit: (supplierId: string) => void;
  onDelete: (supplierId: string) => void;
}

export function SupplierTable({ suppliers, onView, onEdit, onDelete }: SupplierTableProps) {
  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Contacto</TableHead>
            <TableHead>Dirección</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {suppliers.map((supplier) => (
            <TableRow key={supplier.id}>
              <TableCell>
                <div>
                  <p className="font-medium text-(--text-dark)">{supplier.name}</p>
                </div>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  {supplier.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-3 w-3 text-(--text-medium)" />
                      <span className="text-(--text-medium)">{supplier.email}</span>
                    </div>
                  )}
                  {supplier.phone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-3 w-3 text-(--text-medium)" />
                      <span className="text-(--text-medium)">{supplier.phone}</span>
                    </div>
                  )}
                  {!supplier.email && !supplier.phone && (
                    <span className="text-(--text-light)">-</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {supplier.address ? (
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-3 w-3 text-(--text-medium)" />
                    <span className="text-(--text-medium) line-clamp-1">{supplier.address}</span>
                  </div>
                ) : (
                  <span className="text-(--text-light)">-</span>
                )}
              </TableCell>
              <TableCell>
                <Badge variant={supplier.isActive ? 'default' : 'secondary'}>
                  {supplier.isActive ? 'Activo' : 'Inactivo'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onView(supplier.id)}
                    title="Ver detalles"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(supplier.id)}
                    title="Editar proveedor"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(supplier.id)}
                    title="Eliminar proveedor"
                    className="text-(--danger) hover:text-(--danger)"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
