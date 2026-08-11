import { PartialType } from '@nestjs/mapped-types';
import { AssetStatus, AssetType } from '@prisma/client';
import { IsEnum, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import { EmptyStringToNull, MoneyField, OptionalDateField } from '../../common/dto/transformers';

export class CreateAssetDto {
  @IsString()
  @Length(1, 100)
  investmentId: string;

  @IsString()
  @Length(1, 200)
  name: string;

  @IsEnum(AssetType)
  type: AssetType = AssetType.EQUITY;

  @IsEnum(AssetStatus)
  status: AssetStatus = AssetStatus.HELD;

  @IsString()
  @Length(3, 3, { message: 'Use a 3-letter currency code' })
  currency: string = 'USD';

  @MoneyField({ optional: true })
  quantity?: number | null;

  @MoneyField()
  costBasis: number = 0;

  @MoneyField()
  valuation: number = 0;

  @OptionalDateField()
  valuationDate?: Date | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  identifier?: string | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  notes?: string | null;
}

export class UpdateAssetDto extends PartialType(CreateAssetDto) {}

export class AssetQueryDto extends ListQueryDto {
  @IsOptional()
  @IsString()
  investmentId?: string;

  @IsOptional()
  @IsEnum(AssetType)
  type?: AssetType;

  @IsOptional()
  @IsEnum(AssetStatus)
  status?: AssetStatus;
}
