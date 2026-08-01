import { Shop } from '@/models/shop.model';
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
import { Eye, Pencil, Trash2, MapPin, Store } from 'lucide-react';

interface ShopTableProps {
  shops: Shop[];
  onView: (shopId: string) => void;
  onEdit?: (shopId: string) => void;
  onDelete?: (shopId: string) => void;
}

export function ShopTable({ shops, onView, onEdit, onDelete }: ShopTableProps) {
  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Address</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shops.map((shop) => (
            <TableRow key={shop.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 bg-(--accent-light) rounded-lg flex items-center justify-center">
                    <Store className="h-4 w-4 text-(--primary-blue)" />
                  </div>
                  <p className="font-medium text-(--text-dark)">{shop.name}</p>
                </div>
              </TableCell>
              <TableCell>
                <code className="text-sm bg-(--bg-light) px-2 py-1 rounded text-(--text-medium)">
                  {shop.slug}
                </code>
              </TableCell>
              <TableCell>
                {shop.address ? (
                  <div className="flex items-center gap-2 text-sm text-(--text-medium)">
                    <MapPin className="h-3 w-3" />
                    <span className="line-clamp-1">{shop.address}</span>
                  </div>
                ) : (
                  <span className="text-(--text-light)">-</span>
                )}
              </TableCell>
              <TableCell>
                <Badge variant={shop.isActive ? 'default' : 'secondary'}>
                  {shop.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onView(shop.id)}
                    title="View details"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  {onEdit && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(shop.id)}
                      title="Edit shop"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  )}
                  {onDelete && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(shop.id)}
                      title="Delete shop"
                      className="text-(--danger) hover:text-(--danger)"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
