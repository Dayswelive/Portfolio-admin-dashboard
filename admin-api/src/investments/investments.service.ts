import { Injectable } from '@nestjs/common';
import { Investment } from '@prisma/client';
import { BaseCrudService } from '../common/crud/base-crud.service';
import { PrismaService } from '../prisma/prisma.service';
import { InvestmentQueryDto } from './dto/investment.dto';

@Injectable()
export class InvestmentsService extends BaseCrudService<Investment> {
  protected readonly modelName = 'investment';
  protected readonly searchFields = ['name', 'jurisdiction', 'notes'];
  protected readonly sortableFields = [
    'name',
    'status',
    'vehicle',
    'committedAmount',
    'investedAmount',
    'inceptionDate',
    'createdAt',
  ];

  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected buildWhere(query: InvestmentQueryDto) {
    return {
      ...(query.status ? { status: query.status } : {}),
      ...(query.vehicle ? { vehicle: query.vehicle } : {}),
    };
  }

  /** Investment detail page: the record plus everything hanging off it. */
  async findOneWithChildren(id: string) {
    const investment = await this.findOne(id);
    const [assets, transactions, distributions, filings] = await this.prisma.$transaction([
      this.prisma.asset.findMany({ where: { investmentId: id }, orderBy: { createdAt: 'desc' } }),
      this.prisma.transaction.findMany({
        where: { investmentId: id },
        orderBy: { occurredAt: 'desc' },
        take: 50,
      }),
      this.prisma.distribution.findMany({
        where: { investmentId: id },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.filing.findMany({ where: { investmentId: id }, orderBy: { dueDate: 'asc' } }),
    ]);

    return { ...investment, assets, transactions, distributions, filings };
  }

  /** Lightweight list used to populate the "Investment" dropdown in forms. */
  options() {
    return this.prisma.investment.findMany({
      select: { id: true, name: true, currency: true, status: true },
      orderBy: { name: 'asc' },
    });
  }
}
