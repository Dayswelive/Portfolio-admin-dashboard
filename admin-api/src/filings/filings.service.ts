import { Injectable } from '@nestjs/common';
import { Filing } from '@prisma/client';
import { BaseCrudService } from '../common/crud/base-crud.service';
import { PrismaService } from '../prisma/prisma.service';
import { FilingQueryDto } from './dto/filing.dto';

@Injectable()
export class FilingsService extends BaseCrudService<Filing> {
  protected readonly modelName = 'filing';
  protected readonly searchFields = ['title', 'authority', 'jurisdiction', 'reference', 'notes'];
  protected readonly sortableFields = ['title', 'kind', 'status', 'dueDate', 'filedAt', 'createdAt'];
  protected readonly defaultSort = 'dueDate';
  protected readonly defaultOrder = 'asc' as const;
  protected readonly include = { investment: { select: { id: true, name: true } } };

  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected buildWhere(query: FilingQueryDto) {
    return {
      ...(query.investmentId ? { investmentId: query.investmentId } : {}),
      ...(query.kind ? { kind: query.kind } : {}),
      ...(query.status ? { status: query.status } : {}),
    };
  }
}
