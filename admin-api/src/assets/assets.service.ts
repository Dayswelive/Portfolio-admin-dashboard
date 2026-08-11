import { Injectable } from '@nestjs/common';
import { Asset } from '@prisma/client';
import { BaseCrudService } from '../common/crud/base-crud.service';
import { PrismaService } from '../prisma/prisma.service';
import { AssetQueryDto } from './dto/asset.dto';

@Injectable()
export class AssetsService extends BaseCrudService<Asset> {
  protected readonly modelName = 'asset';
  protected readonly searchFields = ['name', 'identifier', 'location', 'notes'];
  protected readonly sortableFields = ['name', 'type', 'status', 'valuation', 'costBasis', 'valuationDate', 'createdAt'];
  protected readonly include = { investment: { select: { id: true, name: true } } };

  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected buildWhere(query: AssetQueryDto) {
    return {
      ...(query.investmentId ? { investmentId: query.investmentId } : {}),
      ...(query.type ? { type: query.type } : {}),
      ...(query.status ? { status: query.status } : {}),
    };
  }

  options() {
    return this.prisma.asset.findMany({
      select: { id: true, name: true, investmentId: true },
      orderBy: { name: 'asc' },
    });
  }
}
