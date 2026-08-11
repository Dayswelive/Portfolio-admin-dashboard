import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

const toInt = (fallback: number) =>
  Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return fallback;
    const parsed = Number.parseInt(String(value), 10);
    return Number.isNaN(parsed) ? fallback : parsed;
  });

export class ListQueryDto {
  @toInt(1)
  @IsInt()
  @Min(1)
  page: number = 1;

  @toInt(25)
  @IsInt()
  @Min(1)
  @Max(200)
  pageSize: number = 25;

  /** Free-text search. Which columns it hits is decided per resource. */
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  sort?: string;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc';
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
}
