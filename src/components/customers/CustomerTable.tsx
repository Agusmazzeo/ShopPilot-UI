import { Customer } from '@/models/customer.model';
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

interface CustomerTableProps {
  customers: Customer[];
  onView: (customerId: string) => void;
  onEdit: (customerId: string) => void;
  onDelete: (customerId: string) => void;
}

export function CustomerTable({ customers, onView, onEdit, onDelete }: CustomerTableProps) {
  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Address</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.map((customer) => (
            <TableRow key={customer.id}>
              <TableCell>
                <div>
                  <p className="font-medium text-(--text-dark)">{customer.name}</p>
                </div>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  {customer.email && (
                    <div className="flex items-center gap-2 text-sm text-(--text-medium)">
                      <Mail className="h-3 w-3" />
                      <span>{customer.email}</span>
                    </div>
                  )}
                  {customer.phone && (
                    <div className="flex items-center gap-2 text-sm text-(--text-medium)">
                      <Phone className="h-3 w-3" />
                      <span>{customer.phone}</span>
                    </div>
                  )}
                  {!customer.email && !customer.phone && (
                    <span className="text-sm text-(--text-light)">-</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {customer.address ? (
                  <div className="flex items-center gap-2 text-sm text-(--text-medium)">
                    <MapPin className="h-3 w-3" />
                    <span className="line-clamp-1">{customer.address}</span>
                  </div>
                ) : (
                  <span className="text-(--text-light)">-</span>
                )}
              </TableCell>
              <TableCell>
                <Badge variant={customer.isActive ? 'default' : 'secondary'}>
                  {customer.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onView(customer.id)}
                    title="View details"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(customer.id)}
                    title="Edit customer"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(customer.id)}
                    title="Delete customer"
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
