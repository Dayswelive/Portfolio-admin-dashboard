import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function KpiCard({
  label,
  value,
  hint,
  tone = 'default',
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: 'default' | 'positive' | 'negative' | 'attention';
  icon?: ReactNode;
}) {
  const valueTone = {
    default: 'text-foreground',
    positive: 'text-success',
    negative: 'text-danger',
    attention: 'text-warning',
  }[tone];

  return (
    <div className="rounded-lg border border-border bg-surface px-4 py-3.5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
        {icon && <span className="text-muted-foreground">{icon}</span>}
      </div>
      <p className={cn('tabular mt-1.5 text-xl font-semibold', valueTone)}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
