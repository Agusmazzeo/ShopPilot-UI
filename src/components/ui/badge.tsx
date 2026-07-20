import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium transition-colors',
  {
    variants: {
      variant: {
        default:
          'bg-(--primary-blue)/10 text-(--primary-blue) border border-(--primary-blue)/20',
        secondary:
          'bg-(--bg-surface-2) text-(--text-medium) border border-(--border-color)',
        destructive:
          'bg-(--danger-bg) text-(--danger) border border-(--danger)/20',
        outline:
          'border border-(--border-color) text-(--text-medium)',
        success:
          'bg-(--success-bg) text-(--success) border border-(--success)/20',
        warning:
          'bg-(--warning-bg) text-(--warning) border border-(--warning)/20',
        danger:
          'bg-(--danger-bg) text-(--danger) border border-(--danger)/20',
        info:
          'bg-(--info-bg) text-(--info) border border-(--info)/20',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
