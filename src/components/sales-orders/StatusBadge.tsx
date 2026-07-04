import { Badge } from '@/components/ui/badge';
import { SalesOrderStatus } from '@/models/sales-order.model';

const statusConfig: Record<SalesOrderStatus, { label: string; variant: any }> = {
  pending: { label: 'Pending', variant: 'secondary' },
  confirmed: { label: 'Confirmed', variant: 'default' },
  processing: { label: 'Processing', variant: 'default' },
  partially_fulfilled: { label: 'Partially Fulfilled', variant: 'default' },
  fulfilled: { label: 'Fulfilled', variant: 'default' },
  cancelled: { label: 'Cancelled', variant: 'destructive' },
};

interface StatusBadgeProps {
  status: SalesOrderStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
