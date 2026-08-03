import { cn } from '@/lib/utils';

const TABS = [
  { key: 'all', label: 'Todas' },
  { key: 'por_cobrar', label: 'Por cobrar' },
  { key: 'por_empaquetar', label: 'Por empaquetar' },
  { key: 'por_enviar', label: 'Por enviar' },
  { key: 'por_retirar', label: 'Por retirar' },
  { key: 'archivadas', label: 'Por archivar' },
] as const;

export type OrderStatusFilter = (typeof TABS)[number]['key'];

interface StatusFilterTabsProps {
  active: OrderStatusFilter;
  counts?: Partial<Record<OrderStatusFilter, number>>;
  onChange: (tab: OrderStatusFilter) => void;
}

export function StatusFilterTabs({ active, counts, onChange }: StatusFilterTabsProps) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto">
      {TABS.map((tab) => {
        const count = counts?.[tab.key];
        const isActive = active === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-full border whitespace-nowrap transition-colors',
              isActive
                ? 'border-(--primary-blue) text-(--primary-blue) bg-(--accent-light)'
                : 'border-(--border-color) text-(--text-medium) hover:bg-(--bg-surface-2)'
            )}
          >
            {tab.label}
            {count !== undefined && (
              <span className={cn(
                'text-xs rounded-full px-1.5 py-0.5 min-w-[18px] text-center',
                isActive ? 'bg-(--primary-blue) text-white' : 'bg-(--bg-surface-3) text-(--text-medium)'
              )}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
