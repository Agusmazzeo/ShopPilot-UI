import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-9 w-full rounded-md border border-(--border-color) bg-(--bg-surface)',
          'px-3 py-1.5 text-sm text-(--text-dark)',
          'placeholder:text-(--text-light)',
          'transition-colors duration-100',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--primary-blue)/30 focus-visible:border-(--primary-blue)',
          'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-(--bg-surface-2)',
          'file:border-0 file:bg-transparent file:text-sm file:font-medium',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
