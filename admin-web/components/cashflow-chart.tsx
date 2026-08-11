'use client';

import { formatMonthLabel, formatNumber } from '@/lib/format';

/**
 * Deliberately dependency-free: two stacked bars per month, sized as a
 * percentage of the largest value in the window. Good enough for a trend read,
 * and nothing to keep in step with React versions.
 */
export function CashflowChart({ data }: { data: { month: string; inflow: number; outflow: number; net: number }[] }) {
  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-muted-foreground">No transactions in the last 12 months.</p>;
  }

  const peak = Math.max(...data.flatMap((d) => [d.inflow, d.outflow]), 1);

  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3" style={{ height: 170 }}>
        {data.map((row) => (
          <div key={row.month} className="group flex h-full min-w-0 flex-1 flex-col justify-end gap-1">
            <div className="flex h-full items-end justify-center gap-[3px]">
              <div
                className="w-1/2 max-w-[16px] rounded-t bg-success/70 transition-colors group-hover:bg-success"
                style={{ height: `${(row.inflow / peak) * 100}%` }}
                title={`Inflow ${formatNumber(row.inflow, 0)}`}
              />
              <div
                className="w-1/2 max-w-[16px] rounded-t bg-warning/70 transition-colors group-hover:bg-warning"
                style={{ height: `${(row.outflow / peak) * 100}%` }}
                title={`Outflow ${formatNumber(row.outflow, 0)}`}
              />
            </div>
            <span className="truncate text-center text-[10px] text-muted-foreground">
              {formatMonthLabel(row.month)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-4 border-t border-border pt-2.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-success/70" /> Inflow
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-warning/70" /> Outflow
        </span>
        <span className="ml-auto">Peak {formatNumber(peak, 0)}</span>
      </div>
    </div>
  );
}
