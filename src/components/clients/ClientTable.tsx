import { Client } from '@/models/client.model';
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
import { Eye, Pencil, Trash2, Mail, Phone, CheckCircle, XCircle } from 'lucide-react';

interface ClientTableProps {
  clients: Client[];
  onView: (clientId: string) => void;
  onEdit: (clientId: string) => void;
  onDelete: (clientId: string) => void;
  onActivate: (clientId: string) => void;
  onDeactivate: (clientId: string) => void;
}

export function ClientTable({
  clients,
  onView,
  onEdit,
  onDelete,
  onActivate,
  onDeactivate
}: ClientTableProps) {
  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <TableRow key={client.id}>
              <TableCell>
                <div>
                  <p className="font-medium text-(--text-dark)">{client.name}</p>
                </div>
              </TableCell>
              <TableCell>
                <code className="text-sm bg-(--accent-light) px-2 py-1 rounded">
                  {client.slug}
                </code>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  {client.email && (
                    <div className="flex items-center gap-2 text-sm text-(--text-medium)">
                      <Mail className="h-3 w-3" />
                      <span>{client.email}</span>
                    </div>
                  )}
                  {client.phone && (
                    <div className="flex items-center gap-2 text-sm text-(--text-medium)">
                      <Phone className="h-3 w-3" />
                      <span>{client.phone}</span>
                    </div>
                  )}
                  {!client.email && !client.phone && (
                    <span className="text-sm text-(--text-light)">-</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={client.isActive ? 'default' : 'secondary'}>
                  {client.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onView(client.id)}
                    title="View details"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(client.id)}
                    title="Edit client"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  {client.isActive ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeactivate(client.id)}
                      title="Deactivate client"
                      className="text-(--warning) hover:text-(--warning)"
                    >
                      <XCircle className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onActivate(client.id)}
                      title="Activate client"
                      className="text-(--success) hover:text-(--success)"
                    >
                      <CheckCircle className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(client.id)}
                    title="Delete client"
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
