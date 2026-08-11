import { cn } from '@/lib/utils';
import { humanizeEnum } from '@/lib/format';

export type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'primary';

const tones: Record<Tone, string> = {
  neutral: 'bg-neutral-soft text-muted-foreground',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  primary: 'bg-primary-soft text-primary',
};

/**
 * Every status enum across the five resources maps to a tone here, so a status
 * reads the same colour wherever it appears.
 */
const TONE_BY_VALUE: Record<string, Tone> = {
  // Investment
  ACTIVE: 'success',
  PROSPECT: 'info',
  EXITED: 'neutral',
  WRITTEN_OFF: 'danger',
  // Asset
  HELD: 'success',
  PENDING: 'warning',
  DISPOSED: 'neutral',
  IMPAIRED: 'danger',
  // Transaction
  CLEARED: 'info',
  RECONCILED: 'success',
  VOID: 'danger',
  INFLOW: 'success',
  OUTFLOW: 'warning',
  // Distribution
  DECLARED: 'info',
  APPROVED: 'primary',
  PAID: 'success',
  CANCELLED: 'danger',
  // Filing
  NOT_STARTED: 'neutral',
  IN_PROGRESS: 'warning',
  SUBMITTED: 'info',
  ACCEPTED: 'success',
  REJECTED: 'danger',
  // Roles
  ADMIN: 'primary',
  EDITOR: 'info',
  VIEWER: 'neutral',
};

export function toneFor(value: unknown): Tone {
  return TONE_BY_VALUE[String(value)] ?? 'neutral';
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ value }: { value: unknown }) {
  if (value === null || value === undefined || value === '') {
    return <span className="text-muted-foreground">—</span>;
  }
  return <Badge tone={toneFor(value)}>{humanizeEnum(value)}</Badge>;
}
