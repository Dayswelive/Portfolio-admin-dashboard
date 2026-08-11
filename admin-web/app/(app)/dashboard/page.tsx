'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Boxes, Coins, FileText, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { api, ApiError, type DashboardSummary } from '@/lib/api';
import { daysUntil, formatDate, formatMoney, formatNumber, humanizeEnum } from '@/lib/format';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { Badge, StatusBadge } from '@/components/ui/badge';
import { KpiCard } from '@/components/kpi-card';
import { CashflowChart } from '@/components/cashflow-chart';
import { TableShell, Td, Th } from '@/components/ui/table';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .dashboard()
      .then(setData)
      .catch((e) => setError(e instanceof ApiError ? e.message : 'Could not load the summary.'));
  }, []);

  if (error) {
    return (
      <Card>
        <CardBody className="py-10 text-center text-sm text-danger">{error}</CardBody>
      </Card>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-[86px] animate-pulse rounded-lg border border-border bg-surface" />
        ))}
      </div>
    );
  }

  const k = data.kpis;
  const unrealised = k.portfolioValuation - k.portfolioCostBasis;
  const peakAssetValue = Math.max(...data.assetsByType.map((a) => a.valuation), 1);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Overview</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Totals are summed across currencies without FX conversion — treat them as scale, not as a valuation.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Investments"
          value={formatNumber(k.investmentCount, 0)}
          hint={`${k.activeInvestmentCount} active`}
          icon={<Wallet className="h-4 w-4" />}
        />
        <KpiCard
          label="Committed"
          value={formatMoney(k.committedAmount, 'USD', { compact: true })}
          hint={`${formatMoney(k.investedAmount, 'USD', { compact: true })} deployed`}
        />
        <KpiCard
          label="Portfolio valuation"
          value={formatMoney(k.portfolioValuation, 'USD', { compact: true })}
          hint={`${k.assetCount} assets`}
          icon={<Boxes className="h-4 w-4" />}
        />
        <KpiCard
          label="Unrealised gain"
          value={formatMoney(unrealised, 'USD', { compact: true })}
          hint="Valuation less cost basis"
          tone={unrealised >= 0 ? 'positive' : 'negative'}
          icon={unrealised >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
        />
        <KpiCard
          label="Net cashflow"
          value={formatMoney(k.netCashflow, 'USD', { compact: true })}
          hint={`In ${formatMoney(k.totalInflow, 'USD', { compact: true })} · Out ${formatMoney(k.totalOutflow, 'USD', { compact: true })}`}
          tone={k.netCashflow >= 0 ? 'positive' : 'negative'}
        />
        <KpiCard
          label="Distributions paid"
          value={formatMoney(k.distributionsPaid, 'USD', { compact: true })}
          hint="Net of withholding"
          icon={<Coins className="h-4 w-4" />}
        />
        <KpiCard
          label="Distributions pending"
          value={formatMoney(k.distributionsPending, 'USD', { compact: true })}
          hint="Declared or approved"
          tone={k.distributionsPending > 0 ? 'attention' : 'default'}
        />
        <KpiCard
          label="Filings due ≤30 days"
          value={formatNumber(k.filingsDueSoon, 0)}
          hint={`${k.filingsOpen} open in total`}
          tone={k.filingsDueSoon > 0 ? 'attention' : 'default'}
          icon={<FileText className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Cashflow, last 12 months" description="All investments, excluding voided transactions." />
          <CardBody>
            <CashflowChart data={data.cashflow} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Valuation by asset type" />
          <CardBody className="space-y-2.5">
            {data.assetsByType.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No assets recorded.</p>
            ) : (
              data.assetsByType.map((row) => (
                <div key={row.type}>
                  <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                    <span className="truncate">{humanizeEnum(row.type)}</span>
                    <span className="tabular shrink-0 text-muted-foreground">
                      {formatMoney(row.valuation, 'USD', { compact: true })}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${Math.max(2, (row.valuation / peakAssetValue) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Recent transactions"
            action={
              <Link href="/transactions" className="text-xs text-primary hover:underline">
                View all
              </Link>
            }
          />
          <TableShell minWidth={0}>
            <thead>
              <tr>
                <Th>Date</Th>
                <Th>Description</Th>
                <Th>Flow</Th>
                <Th align="right">Amount</Th>
              </tr>
            </thead>
            <tbody>
              {data.recentTransactions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-10 text-center text-sm text-muted-foreground">
                    Nothing recorded yet.
                  </td>
                </tr>
              ) : (
                data.recentTransactions.map((t) => (
                  <tr key={t.id}>
                    <Td>{formatDate(t.occurredAt)}</Td>
                    <Td>
                      <span className="block truncate">{t.description ?? humanizeEnum(t.type)}</span>
                      {t.investment?.name && (
                        <span className="block truncate text-xs text-muted-foreground">{t.investment.name}</span>
                      )}
                    </Td>
                    <Td>
                      <StatusBadge value={t.direction} />
                    </Td>
                    <Td align="right">{formatMoney(t.amount, t.currency)}</Td>
                  </tr>
                ))
              )}
            </tbody>
          </TableShell>
        </Card>

        <Card>
          <CardHeader
            title="Upcoming filings"
            action={
              <Link href="/filings" className="text-xs text-primary hover:underline">
                View all
              </Link>
            }
          />
          <TableShell minWidth={0}>
            <thead>
              <tr>
                <Th>Filing</Th>
                <Th>Status</Th>
                <Th align="right">Due</Th>
              </tr>
            </thead>
            <tbody>
              {data.upcomingFilings.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-3 py-10 text-center text-sm text-muted-foreground">
                    Nothing outstanding.
                  </td>
                </tr>
              ) : (
                data.upcomingFilings.map((f) => {
                  const days = daysUntil(f.dueDate);
                  const overdue = days !== null && days < 0;
                  return (
                    <tr key={f.id}>
                      <Td>
                        <span className="block truncate">{f.title}</span>
                        {f.investment?.name && (
                          <span className="block truncate text-xs text-muted-foreground">{f.investment.name}</span>
                        )}
                      </Td>
                      <Td>
                        <StatusBadge value={f.status} />
                      </Td>
                      <Td align="right">
                        <div className="flex items-center justify-end gap-1.5">
                          {overdue && <AlertTriangle className="h-3.5 w-3.5 text-danger" />}
                          <span>{formatDate(f.dueDate)}</span>
                        </div>
                        {days !== null && (
                          <Badge tone={overdue ? 'danger' : days <= 14 ? 'warning' : 'neutral'} className="mt-1">
                            {overdue ? `${Math.abs(days)}d overdue` : `in ${days}d`}
                          </Badge>
                        )}
                      </Td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </TableShell>
        </Card>
      </div>
    </div>
  );
}
