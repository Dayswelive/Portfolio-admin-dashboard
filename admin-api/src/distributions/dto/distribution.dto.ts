import { PartialType } from '@nestjs/mapped-types';
import { DistributionStatus, DistributionType } from '@prisma/client';
import { IsEnum, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import { EmptyStringToNull, MoneyField, OptionalDateField } from '../../common/dto/transformers';

export class CreateDistributionDto {
  @IsString()
  @Length(1, 100)
  investmentId: string;

  @IsEnum(DistributionType)
  type: DistributionType = DistributionType.DIVIDEND;

  @IsEnum(DistributionStatus)
  status: DistributionStatus = DistributionStatus.DECLARED;

  @IsString()
  @Length(3, 3, { message: 'Use a 3-letter currency code' })
  currency: string = 'USD';

  @MoneyField()
  grossAmount: number;

  @MoneyField()
  withholdingTax: number = 0;

  /** Derived server-side when omitted: gross - withholding. */
  @MoneyField({ optional: true })
  netAmount?: number | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  recipient?: string | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  periodLabel?: string | null;

  @OptionalDateField()
  declaredAt?: Date | null;

  @OptionalDateField()
  paidAt?: Date | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  reference?: string | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  notes?: string | null;
}

export class UpdateDistributionDto extends PartialType(CreateDistributionDto) {}

export class DistributionQueryDto extends ListQueryDto {
  @IsOptional()
  @IsString()
  investmentId?: string;

  @IsOptional()
  @IsEnum(DistributionType)
  type?: DistributionType;

  @IsOptional()
  @IsEnum(DistributionStatus)
  status?: DistributionStatus;
}
