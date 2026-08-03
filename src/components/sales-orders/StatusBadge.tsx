import { Badge } from '@/components/ui/badge';
import { SalesOrderStatus } from '@/models/sales-order.model';

const statusConfig: Record<SalesOrderStatus, { label: string; variant: any }> = {
  draft: { label: 'Borrador', variant: 'secondary' },
  confirmed: { label: 'Confirmado', variant: 'default' },
  processing: { label: 'En proceso', variant: 'default' },
  partially_fulfilled: { label: 'Parcialmente entregado', variant: 'default' },
  fulfilled: { label: 'Entregado', variant: 'default' },
  cancelled: { label: 'Cancelado', variant: 'destructive' },
};

interface StatusBadgeProps {
  status: SalesOrderStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
