import { cn } from '@/lib/utils';
import { ButtonHTMLAttributes } from 'react';

interface CircleIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  danger?: boolean;
}

export function CircleIconButton({ className, danger, children, ...props }: CircleIconButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'h-8 w-8 rounded-full border border-(--border-color) flex items-center justify-center',
        'text-(--text-medium) hover:bg-(--bg-surface-2) hover:border-(--border-strong)',
        'transition-colors disabled:opacity-50 disabled:pointer-events-none',
        danger && 'hover:text-(--danger) hover:border-red-200',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
