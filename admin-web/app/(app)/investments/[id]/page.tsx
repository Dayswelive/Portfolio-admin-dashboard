'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Loader2, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatDate, formatMoney, formatPercent, humanizeEnum } from '@/lib/format';
import { assetsResource, distributionsResource, filingsResource, investmentsResource, transactionsResource } from '@/lib/resources';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { RecordForm } from '@/components/record-form';
import { ResourcePage } from '@/components/resource-page';
import { cn } from '@/lib/utils';

const TABS = [
  { key: 'assets', label: 'Assets', resource: assetsResource },
  { key: 'transactions', label: 'Finances', resource: transactionsResource },
  { key: 'distributions', label: 'Distributions', resource: distributionsResource },
  { key: 'filings', label: 'Filings', resource: filingsResource },
] as const;

export default function InvestmentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { canWrite } = useAuth();

  const [record, setRecord] = useState<Record<string, any> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('assets');

  const load = useCallback(async () => {
    try {
      setRecord(await api.get<Record<string, any>>('investments', id));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load this investment.');
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <Card>
        <CardBody className="space-y-3 py-12 text-center">
          <p className="text-sm text-danger">{error}</p>
          <Link href="/investments" className="text-xs text-primary hover:underline">
            Back to investments
          </Link>
        </CardBody>
      </Card>
    );
  }

  if (!record) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const currency = record.currency ?? 'USD';
  const facts: { label: string; value: React.ReactNode }[] = [
    { label: 'Vehicle', value: <StatusBadge value={record.vehicle} /> },
    { label: 'Status', value: <StatusBadge value={record.status} /> },
    { label: 'Committed', value: formatMoney(record.committedAmount, currency) },
    { label: 'Invested', value: formatMoney(record.investedAmount, currency) },
    { label: 'Ownership', value: formatPercent(record.ownershipPct) },
    { label: 'Jurisdiction', value: record.jurisdiction ?? '—' },
    { label: 'Inception', value: formatDate(record.inceptionDate) },
    { label: 'Exit', value: formatDate(record.exitDate) },
  ];

  const activeTab = TABS.find((t) => t.key === tab)!;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href="/investments"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" />
            Investments
          </Link>
          <h1 className="mt-1 text-xl font-semibold tracking-tight">{record.name}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {humanizeEnum(record.vehicle)} · {currency} · created {formatDate(record.createdAt)}
          </p>
        </div>
        {canWrite && (
          <Button variant="outline" onClick={() => setEditing(true)}>
            <Pencil className="h-3.5 w-3.5" />
            Edit investment
          </Button>
        )}
      </div>

      <Card>
        <CardBody className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label}>
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{fact.label}</p>
              <p className="tabular mt-0.5 text-sm">{fact.value}</p>
            </div>
          ))}
        </CardBody>
        {record.notes && (
          <div className="border-t border-border px-4 py-3">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Notes</p>
            <p className="mt-1 text-sm whitespace-pre-wrap">{record.notes}</p>
          </div>
        )}
      </Card>

      <div>
        <div className="mb-3 flex flex-wrap gap-1 border-b border-border">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                '-mb-px border-b-2 px-3 py-2 text-sm transition-colors',
                tab === t.key
                  ? 'border-primary font-medium text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <ResourcePage
          key={activeTab.key}
          resource={activeTab.resource}
          fixedFilters={{ investmentId: id }}
          compact
        />
      </div>

      <Modal
        open={editing}
        onOpenChange={(next) => !next && setEditing(false)}
        title="Edit investment"
        description={record.name}
      >
        <RecordForm
          fields={investmentsResource.fields}
          record={record}
          submitLabel="Save changes"
          onCancel={() => setEditing(false)}
          onSubmit={async (payload) => {
            await api.update('investments', id, payload);
            toast.success('Investment updated');
            setEditing(false);
            await load();
          }}
        />
      </Modal>
    </div>
  );
}
