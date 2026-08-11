import { PartialType } from '@nestjs/mapped-types';
import { InvestmentStatus, InvestmentVehicle } from '@prisma/client';
import { IsEnum, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import {
  EmptyStringToNull,
  MoneyField,
  OptionalDateField,
  PercentField,
} from '../../common/dto/transformers';

export class CreateInvestmentDto {
  @IsString()
  @Length(1, 200)
  name: string;

  @IsEnum(InvestmentVehicle)
  vehicle: InvestmentVehicle = InvestmentVehicle.DIRECT;

  @IsEnum(InvestmentStatus)
  status: InvestmentStatus = InvestmentStatus.ACTIVE;

  @IsString()
  @Length(3, 3, { message: 'Use a 3-letter currency code' })
  currency: string = 'USD';

  @MoneyField()
  committedAmount: number = 0;

  @MoneyField()
  investedAmount: number = 0;

  @PercentField()
  ownershipPct?: number | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  jurisdiction?: string | null;

  @OptionalDateField()
  inceptionDate?: Date | null;

  @OptionalDateField()
  exitDate?: Date | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  notes?: string | null;
}

export class UpdateInvestmentDto extends PartialType(CreateInvestmentDto) {}

export class InvestmentQueryDto extends ListQueryDto {
  @IsOptional()
  @IsEnum(InvestmentStatus)
  status?: InvestmentStatus;

  @IsOptional()
  @IsEnum(InvestmentVehicle)
  vehicle?: InvestmentVehicle;
}
