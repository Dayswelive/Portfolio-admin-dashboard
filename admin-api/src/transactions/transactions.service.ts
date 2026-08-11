import { Injectable } from '@nestjs/common';
import { Transaction } from '@prisma/client';
import { BaseCrudService } from '../common/crud/base-crud.service';
import { PrismaService } from '../prisma/prisma.service';
import { TransactionQueryDto } from './dto/transaction.dto';

@Injectable()
export class TransactionsService extends BaseCrudService<Transaction> {
  protected readonly modelName = 'transaction';
  protected readonly searchFields = ['description', 'counterparty', 'category', 'reference'];
  protected readonly sortableFields = ['occurredAt', 'amount', 'type', 'direction', 'status', 'createdAt'];
  protected readonly defaultSort = 'occurredAt';
  protected readonly include = {
    investment: { select: { id: true, name: true } },
    asset: { select: { id: true, name: true } },
  };

  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected buildWhere(query: TransactionQueryDto) {
    const occurredAt: Record<string, Date> = {};
    if (query.from) occurredAt.gte = query.from;
    if (query.to) occurredAt.lte = query.to;

    return {
      ...(query.investmentId ? { investmentId: query.investmentId } : {}),
      ...(query.assetId ? { assetId: query.assetId } : {}),
      ...(query.type ? { type: query.type } : {}),
      ...(query.direction ? { direction: query.direction } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(Object.keys(occurredAt).length ? { occurredAt } : {}),
    };
  }
}
