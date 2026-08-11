import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ListQueryDto, Paginated } from '../dto/list-query.dto';

/**
 * Thin shared implementation of list/find/create/update/delete.
 *
 * Subclasses declare the Prisma model name plus which columns are searchable
 * and sortable; everything else is identical across the five resources, so it
 * lives here rather than being copy-pasted five times.
 */
export abstract class BaseCrudService<T = any> {
  /** Key on PrismaClient, e.g. 'investment'. */
  protected abstract readonly modelName: string;
  /** Columns hit by `?q=`. Text columns only. */
  protected abstract readonly searchFields: string[];
  /** Columns accepted by `?sort=`. Anything else falls back to defaultSort. */
  protected abstract readonly sortableFields: string[];

  protected readonly defaultSort: string = 'createdAt';
  protected readonly defaultOrder: 'asc' | 'desc' = 'desc';
  /** Relations eagerly loaded on list/find. */
  protected readonly include: Record<string, any> | undefined = undefined;

  constructor(protected readonly prisma: PrismaService) {}

  protected get delegate(): any {
    return (this.prisma as any)[this.modelName];
  }

  /** Resource-specific filters layered on top of the search clause. */
  protected buildWhere(_query: any): Record<string, any> {
    return {};
  }

  protected searchWhere(q?: string): Record<string, any> {
    if (!q?.trim() || this.searchFields.length === 0) return {};
    const term = q.trim();
    return {
      OR: this.searchFields.map((field) => ({
        [field]: { contains: term, mode: 'insensitive' },
      })),
    };
  }

  protected orderBy(query: ListQueryDto) {
    const field = query.sort && this.sortableFields.includes(query.sort) ? query.sort : this.defaultSort;
    return { [field]: query.order ?? this.defaultOrder };
  }

  async list(query: ListQueryDto & Record<string, any>): Promise<Paginated<T>> {
    const where = { ...this.searchWhere(query.q), ...this.buildWhere(query) };
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 25;

    const [data, total] = await this.prisma.$transaction([
      this.delegate.findMany({
        where,
        include: this.include,
        orderBy: this.orderBy(query),
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.delegate.count({ where }),
    ]);

    return {
      data,
      meta: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
    };
  }

  async findOne(id: string): Promise<T> {
    const record = await this.delegate.findUnique({ where: { id }, include: this.include });
    if (!record) throw new NotFoundException(`${this.modelName} ${id} not found`);
    return record;
  }

  async create(dto: Record<string, any>): Promise<T> {
    return this.delegate.create({ data: dto, include: this.include });
  }

  async update(id: string, dto: Record<string, any>): Promise<T> {
    await this.findOne(id);
    return this.delegate.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: string): Promise<{ id: string }> {
    await this.findOne(id);
    await this.delegate.delete({ where: { id } });
    return { id };
  }
}
