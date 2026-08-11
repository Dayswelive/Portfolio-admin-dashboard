import { PartialType } from '@nestjs/mapped-types';
import { TransactionDirection, TransactionStatus, TransactionType } from '@prisma/client';
import { IsEnum, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import {
  EmptyStringToNull,
  MoneyField,
  OptionalDateField,
  RequiredDateField,
} from '../../common/dto/transformers';

export class CreateTransactionDto {
  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  investmentId?: string | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  assetId?: string | null;

  @IsEnum(TransactionType)
  type: TransactionType = TransactionType.OTHER;

  @IsEnum(TransactionDirection)
  direction: TransactionDirection = TransactionDirection.OUTFLOW;

  @IsEnum(TransactionStatus)
  status: TransactionStatus = TransactionStatus.CLEARED;

  /** Always stored positive; `direction` carries the sign. */
  @MoneyField()
  amount: number;

  @IsString()
  @Length(3, 3, { message: 'Use a 3-letter currency code' })
  currency: string = 'USD';

  @RequiredDateField()
  occurredAt: Date;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  counterparty?: string | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  reference?: string | null;
}

export class UpdateTransactionDto extends PartialType(CreateTransactionDto) {}

export class TransactionQueryDto extends ListQueryDto {
  @IsOptional()
  @IsString()
  investmentId?: string;

  @IsOptional()
  @IsString()
  assetId?: string;

  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType;

  @IsOptional()
  @IsEnum(TransactionDirection)
  direction?: TransactionDirection;

  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @OptionalDateField()
  from?: Date | null;

  @OptionalDateField()
  to?: Date | null;
}
