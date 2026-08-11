/** Prisma serialises Decimal columns as strings; everything here tolerates both. */
export function toNumber(value: unknown): number {
  if (value === null || value === undefined || value === '') return 0;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isNaN(n) ? 0 : n;
}

export function formatMoney(value: unknown, currency = 'USD', options: { compact?: boolean } = {}) {
  const n = toNumber(value);
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      notation: options.compact ? 'compact' : 'standard',
      maximumFractionDigits: options.compact ? 1 : 2,
      minimumFractionDigits: options.compact ? 0 : 2,
    }).format(n);
  } catch {
    // Unknown currency code entered by hand - fall back to a plain number.
    return `${currency} ${n.toFixed(2)}`;
  }
}

export function formatNumber(value: unknown, maximumFractionDigits = 2) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits }).format(toNumber(value));
}

export function formatPercent(value: unknown) {
  if (value === null || value === undefined || value === '') return '—';
  return `${formatNumber(value, 2)}%`;
}

export function formatDate(value: unknown) {
  if (!value) return '—';
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

/** yyyy-mm-dd for <input type="date"> round-tripping. */
export function toDateInputValue(value: unknown): string {
  if (!value) return '';
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export function formatMonthLabel(month: string) {
  const [year, m] = month.split('-');
  const d = new Date(Number(year), Number(m) - 1, 1);
  return d.toLocaleDateString('en-GB', { month: 'short' });
}

/** Words that must not be sentence-cased into "Spv" / "Kyc". */
const ACRONYMS = new Set(['SPV', 'KYC', 'MRV', 'LP', 'GP', 'VAT']);

/** SCREAMING_SNAKE enum -> "Screaming snake", acronyms preserved. */
export function humanizeEnum(value: unknown): string {
  if (!value) return '—';
  const words = String(value).split('_');
  return words
    .map((word, i) => {
      if (ACRONYMS.has(word.toUpperCase())) return word.toUpperCase();
      const lower = word.toLowerCase();
      return i === 0 ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
    })
    .join(' ');
}

export function daysUntil(value: unknown): number | null {
  if (!value) return null;
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return null;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - startOfToday.getTime()) / 86_400_000);
}
