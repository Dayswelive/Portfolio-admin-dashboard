import { Check, ExternalLink, Minus } from 'lucide-react';
import type { ColumnDef } from '@/lib/resources';
import { formatDate, formatMoney, formatNumber, formatPercent } from '@/lib/format';
import { StatusBadge } from './ui/badge';

function readPath(row: Record<string, any>, path: string) {
  return path.split('.').reduce<any>((acc, key) => (acc == null ? acc : acc[key]), row);
}

const Dash = () => <span className="text-muted-foreground">—</span>;

export function Cell({ row, column }: { row: Record<string, any>; column: ColumnDef }) {
  const value = column.path ? readPath(row, column.path) : row[column.key];

  switch (column.kind) {
    case 'badge':
      return <StatusBadge value={value} />;

    case 'money':
      return <>{formatMoney(value, row[column.currencyKey ?? 'currency'] ?? 'USD')}</>;

    case 'number':
      return value === null || value === undefined || value === '' ? <Dash /> : <>{formatNumber(value, 4)}</>;

    case 'percent':
      return <>{formatPercent(value)}</>;

    case 'date':
      return <>{formatDate(value)}</>;

    case 'boolean':
      return value ? (
        <Check className="h-4 w-4 text-success" aria-label="Yes" />
      ) : (
        <Minus className="h-4 w-4 text-muted-foreground" aria-label="No" />
      );

    case 'url':
      return value ? (
        <a
          href={String(value)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 text-primary hover:underline"
        >
          Open <ExternalLink className="h-3 w-3" />
        </a>
      ) : (
        <Dash />
      );

    case 'relation':
      return value ? <span className="text-foreground">{String(value)}</span> : <Dash />;

    default:
      return value === null || value === undefined || value === '' ? <Dash /> : <>{String(value)}</>;
  }
}
