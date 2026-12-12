import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/utils/cn.util';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, id, className, children, ...props }, ref) => {
    const selectId = id || props.name;
    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={selectId} className="block text-sm font-semibold text-slate-700">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'block h-10 w-full rounded-xl border bg-white px-3 text-sm text-slate-900 transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-blue-500/20',
            error
              ? 'border-rose-400 focus:border-rose-500'
              : 'border-slate-300 focus:border-blue-500',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
      </div>
    );
  },
);

Select.displayName = 'Select';
