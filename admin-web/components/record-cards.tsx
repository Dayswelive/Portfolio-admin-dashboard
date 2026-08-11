'use client';

import Link from 'next/link';
import { ArrowUpRight, Pencil, Trash2 } from 'lucide-react';
import type { ColumnDef, ResourceDef } from '@/lib/resources';
import { Cell } from './cell';
import { Button } from './ui/button';

type Row = Record<string, any>;

/**
 * Phone-sized replacement for the data table. A 720px-wide table on a 375px
 * screen pushes the row actions off-canvas, so below `md` each record becomes a
 * card instead: heading, status chips, then the remaining fields as label/value
 * pairs. Columns come from the same ResourceDef the table uses.
 */
export function RecordCards({
  resource,
  rows,
  canWrite,
  canDelete,
  detailHref,
  onEdit,
  onDelete,
}: {
  resource: ResourceDef;
  rows: Row[];
  canWrite: boolean;
  canDelete: boolean;
  detailHref?: (row: Row) => string;
  onEdit: (row: Row) => void;
  onDelete: (row: Row) => void;
}) {
  const [heading, ...rest] = resource.columns;
  const chips = rest.filter((c) => c.kind === 'badge');
  const details = rest.filter((c) => c.kind !== 'badge');

  return (
    <ul className="divide-y divide-border">
      {rows.map((row) => (
        <li key={row.id} className="px-3 py-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                <Cell row={row} column={heading} />
              </p>
              {chips.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {chips.map((column) => (
                    <Cell key={column.key} row={row} column={column} />
                  ))}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              {detailHref && (
                <Link
                  href={detailHref(row)}
                  aria-label={`Open ${resource.singular}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              )}
              {canWrite && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                  aria-label={`Edit ${resource.singular}`}
                  onClick={() => onEdit(row)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              )}
              {canDelete && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 hover:bg-danger-soft hover:text-danger"
                  aria-label={`Delete ${resource.singular}`}
                  onClick={() => onDelete(row)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>

          <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {details.map((column) => (
              <Field key={column.key} row={row} column={column} />
            ))}
          </dl>
        </li>
      ))}
    </ul>
  );
}

function Field({ row, column }: { row: Row; column: ColumnDef }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">{column.label}</dt>
      <dd className="tabular truncate text-xs text-foreground">
        <Cell row={row} column={column} />
      </dd>
    </div>
  );
}

export function CardSkeleton({ count }: { count: number }) {
  return (
    <ul className="divide-y divide-border">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i} className="space-y-2 px-3 py-3.5">
          <div className="h-3.5 w-1/2 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/4 animate-pulse rounded bg-muted" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-3 animate-pulse rounded bg-muted" />
            <div className="h-3 animate-pulse rounded bg-muted" />
          </div>
        </li>
      ))}
    </ul>
  );
}
