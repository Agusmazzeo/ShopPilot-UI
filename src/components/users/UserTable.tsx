import { PlatformUser, ClientUser } from '@/models/user.model';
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
import { Eye, Pencil, Trash2, Mail, Phone, Shield } from 'lucide-react';

interface UserTableProps {
  users: (PlatformUser | ClientUser)[];
  onView: (userId: string) => void;
  onEdit: (userId: string) => void;
  onDelete: (userId: string) => void;
}

export function UserTable({ users, onView, onEdit, onDelete }: UserTableProps) {
  const getStatusVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'default';
      case 'inactive':
        return 'secondary';
      case 'suspended':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Username</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Roles</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div>
                  <p className="font-medium text-(--text-dark)">
                    {user.firstName} {user.lastName}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <span className="text-sm text-(--text-medium)">{user.username}</span>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  {user.email && (
                    <div className="flex items-center gap-2 text-sm text-(--text-medium)">
                      <Mail className="h-3 w-3" />
                      <span>{user.email}</span>
                    </div>
                  )}
                  {user.phone && (
                    <div className="flex items-center gap-2 text-sm text-(--text-medium)">
                      <Phone className="h-3 w-3" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  {!user.email && !user.phone && (
                    <span className="text-sm text-(--text-light)">-</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {user.roles && user.roles.length > 0 ? (
                    user.roles.map((role) => (
                      <Badge key={role} variant="outline" className="text-xs">
                        <Shield className="h-3 w-3 mr-1" />
                        {role}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-(--text-light)">No roles</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={getStatusVariant(user.status)}>
                  {user.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onView(user.id)}
                    title="View details"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(user.id)}
                    title="Edit user"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(user.id)}
                    title="Delete user"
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
