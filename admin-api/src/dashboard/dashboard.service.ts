import { Injectable } from '@nestjs/common';
import {
  DistributionStatus,
  FilingStatus,
  InvestmentStatus,
  TransactionDirection,
  TransactionStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

interface MonthlyCashflowRow {
  month: string;
  inflow: number;
  outflow: number;
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const now = new Date();
    const in30Days = new Date(now.getTime() + 30 * 86_400_000);
    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const [
      investmentCount,
      activeInvestmentCount,
      investmentTotals,
      assetTotals,
      assetCount,
      paidDistributions,
      pendingDistributions,
      inflow,
      outflow,
      filingsDueSoon,
      filingsOpen,
      recentTransactions,
      upcomingFilings,
      assetsByType,
    ] = await this.prisma.$transaction([
      this.prisma.investment.count(),
      this.prisma.investment.count({ where: { status: InvestmentStatus.ACTIVE } }),
      this.prisma.investment.aggregate({
        _sum: { committedAmount: true, investedAmount: true },
      }),
      this.prisma.asset.aggregate({ _sum: { valuation: true, costBasis: true } }),
      this.prisma.asset.count(),
      this.prisma.distribution.aggregate({
        where: { status: DistributionStatus.PAID },
        _sum: { netAmount: true },
      }),
      this.prisma.distribution.aggregate({
        where: { status: { in: [DistributionStatus.DECLARED, DistributionStatus.APPROVED] } },
        _sum: { netAmount: true },
      }),
      this.prisma.transaction.aggregate({
        where: { direction: TransactionDirection.INFLOW, status: { not: TransactionStatus.VOID } },
        _sum: { amount: true },
      }),
      this.prisma.transaction.aggregate({
        where: { direction: TransactionDirection.OUTFLOW, status: { not: TransactionStatus.VOID } },
        _sum: { amount: true },
      }),
      this.prisma.filing.count({
        where: {
          dueDate: { gte: now, lte: in30Days },
          status: { in: [FilingStatus.NOT_STARTED, FilingStatus.IN_PROGRESS] },
        },
      }),
      this.prisma.filing.count({
        where: { status: { in: [FilingStatus.NOT_STARTED, FilingStatus.IN_PROGRESS] } },
      }),
      this.prisma.transaction.findMany({
        orderBy: { occurredAt: 'desc' },
        take: 8,
        include: { investment: { select: { id: true, name: true } } },
      }),
      this.prisma.filing.findMany({
        where: { status: { in: [FilingStatus.NOT_STARTED, FilingStatus.IN_PROGRESS] }, dueDate: { not: null } },
        orderBy: { dueDate: 'asc' },
        take: 8,
        include: { investment: { select: { id: true, name: true } } },
      }),
      this.prisma.asset.groupBy({
        by: ['type'],
        _sum: { valuation: true },
        orderBy: { type: 'asc' },
      }),
    ]);

    // date_trunc grouping is not expressible through the Prisma query builder.
    const cashflow = await this.prisma.$queryRaw<MonthlyCashflowRow[]>`
      SELECT to_char(date_trunc('month', "occurredAt"), 'YYYY-MM') AS month,
             COALESCE(SUM(CASE WHEN "direction" = 'INFLOW'  THEN "amount" ELSE 0 END), 0)::float8 AS inflow,
             COALESCE(SUM(CASE WHEN "direction" = 'OUTFLOW' THEN "amount" ELSE 0 END), 0)::float8 AS outflow
      FROM "Transaction"
      WHERE "occurredAt" >= ${twelveMonthsAgo} AND "status" <> 'VOID'
      GROUP BY 1
      ORDER BY 1
    `;

    const num = (v: unknown) => Number(v ?? 0);
    const totalInflow = num(inflow._sum.amount);
    const totalOutflow = num(outflow._sum.amount);

    return {
      kpis: {
        investmentCount,
        activeInvestmentCount,
        assetCount,
        committedAmount: num(investmentTotals._sum.committedAmount),
        investedAmount: num(investmentTotals._sum.investedAmount),
        portfolioValuation: num(assetTotals._sum.valuation),
        portfolioCostBasis: num(assetTotals._sum.costBasis),
        distributionsPaid: num(paidDistributions._sum.netAmount),
        distributionsPending: num(pendingDistributions._sum.netAmount),
        totalInflow,
        totalOutflow,
        netCashflow: totalInflow - totalOutflow,
        filingsDueSoon,
        filingsOpen,
      },
      cashflow: cashflow.map((row) => ({
        month: row.month,
        inflow: num(row.inflow),
        outflow: num(row.outflow),
        net: num(row.inflow) - num(row.outflow),
      })),
      assetsByType: assetsByType.map((row) => ({
        type: row.type,
        valuation: num(row._sum?.valuation),
      })),
      recentTransactions,
      upcomingFilings,
    };
  }
}
