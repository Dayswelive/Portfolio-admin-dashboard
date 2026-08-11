import { BadRequestException, Injectable } from '@nestjs/common';
import { Distribution } from '@prisma/client';
import { BaseCrudService } from '../common/crud/base-crud.service';
import { PrismaService } from '../prisma/prisma.service';
import { DistributionQueryDto } from './dto/distribution.dto';

@Injectable()
export class DistributionsService extends BaseCrudService<Distribution> {
  protected readonly modelName = 'distribution';
  protected readonly searchFields = ['recipient', 'periodLabel', 'reference', 'notes'];
  protected readonly sortableFields = ['grossAmount', 'netAmount', 'status', 'type', 'declaredAt', 'paidAt', 'createdAt'];
  protected readonly include = { investment: { select: { id: true, name: true } } };

  constructor(prisma: PrismaService) {
    super(prisma);
  }

  protected buildWhere(query: DistributionQueryDto) {
    return {
      ...(query.investmentId ? { investmentId: query.investmentId } : {}),
      ...(query.type ? { type: query.type } : {}),
      ...(query.status ? { status: query.status } : {}),
    };
  }

  async create(dto: Record<string, any>) {
    return super.create(this.withNetAmount(dto.grossAmount ?? 0, dto.withholdingTax ?? 0, dto));
  }

  async update(id: string, dto: Record<string, any>) {
    // PATCH bodies are partial, so fall back to the stored values before
    // recomputing net, otherwise editing only the tax would leave net stale.
    const current = await this.findOne(id);
    const gross = dto.grossAmount ?? Number(current.grossAmount);
    const withholding = dto.withholdingTax ?? Number(current.withholdingTax);
    return super.update(id, this.withNetAmount(gross, withholding, dto));
  }

  private withNetAmount(gross: number, withholding: number, dto: Record<string, any>) {
    if (withholding > gross) {
      throw new BadRequestException('Withholding tax cannot exceed the gross amount');
    }
    const netProvided = dto.netAmount !== undefined && dto.netAmount !== null;
    return { ...dto, netAmount: netProvided ? dto.netAmount : Number((gross - withholding).toFixed(2)) };
  }
}
