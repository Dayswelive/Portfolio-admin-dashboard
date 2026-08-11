'use client';

import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * `minWidth` forces horizontal scrolling for wide column sets. Pass 0 for
 * narrow tables (3-4 columns) so they fit a phone without scrolling.
 */
export function TableShell({ children, minWidth = 720 }: { children: ReactNode; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table
        className="w-full border-collapse text-sm"
        style={minWidth ? { minWidth: `${minWidth}px` } : undefined}
      >
        {children}
      </table>
    </div>
  );
}

export function Th({
  children,
  align = 'left',
  sortKey,
  activeSort,
  activeOrder,
  onSort,
  className,
}: {
  children: ReactNode;
  align?: 'left' | 'right';
  sortKey?: string;
  activeSort?: string;
  activeOrder?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  className?: string;
}) {
  const sortable = Boolean(sortKey && onSort);
  const isActive = sortable && activeSort === sortKey;

  return (
    <th
      scope="col"
      className={cn(
        'sticky top-0 z-10 border-b border-border bg-muted/60 px-3 py-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase',
        align === 'right' ? 'text-right' : 'text-left',
        className,
      )}
    >
      {sortable ? (
        <button
          type="button"
          onClick={() => onSort!(sortKey!)}
          className={cn(
            'inline-flex items-center gap-1 transition-colors hover:text-foreground',
            align === 'right' && 'flex-row-reverse',
            isActive && 'text-foreground',
          )}
        >
          {children}
          {isActive ? (
            activeOrder === 'asc' ? (
              <ArrowUp className="h-3 w-3" />
            ) : (
              <ArrowDown className="h-3 w-3" />
            )
          ) : (
            <ChevronsUpDown className="h-3 w-3 opacity-40" />
          )}
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export function Td({
  children,
  align = 'left',
  className,
}: {
  children: ReactNode;
  align?: 'left' | 'right';
  className?: string;
}) {
  return (
    <td
      className={cn(
        'border-b border-border px-3 py-2.5 align-middle',
        align === 'right' ? 'tabular text-right' : 'text-left',
        className,
      )}
    >
      {children}
    </td>
  );
}

export function EmptyRow({ colSpan, message }: { colSpan: number; message: string }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-14 text-center text-sm text-muted-foreground">
        {message}
      </td>
    </tr>
  );
}

export function SkeletonRows({ rows, cols }: { rows: number; cols: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r}>
          {Array.from({ length: cols }).map((__, c) => (
            <td key={c} className="border-b border-border px-3 py-3">
              <div className="h-3 animate-pulse rounded bg-muted" style={{ width: `${45 + ((r + c) % 4) * 14}%` }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
