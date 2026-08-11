import { PartialType } from '@nestjs/mapped-types';
import { FilingKind, FilingStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString, IsUrl, Length, MaxLength } from 'class-validator';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import { EmptyStringToNull, OptionalDateField } from '../../common/dto/transformers';

export class CreateFilingDto {
  @IsString()
  @Length(1, 100)
  investmentId: string;

  @IsString()
  @Length(1, 250)
  title: string;

  @IsEnum(FilingKind)
  kind: FilingKind = FilingKind.REGULATORY;

  @IsEnum(FilingStatus)
  status: FilingStatus = FilingStatus.NOT_STARTED;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  authority?: string | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  jurisdiction?: string | null;

  @OptionalDateField()
  periodStart?: Date | null;

  @OptionalDateField()
  periodEnd?: Date | null;

  @OptionalDateField()
  dueDate?: Date | null;

  @OptionalDateField()
  filedAt?: Date | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  reference?: string | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsUrl({}, { message: 'Must be a valid URL' })
  documentUrl?: string | null;

  @EmptyStringToNull()
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  notes?: string | null;
}

export class UpdateFilingDto extends PartialType(CreateFilingDto) {}

export class FilingQueryDto extends ListQueryDto {
  @IsOptional()
  @IsString()
  investmentId?: string;

  @IsOptional()
  @IsEnum(FilingKind)
  kind?: FilingKind;

  @IsOptional()
  @IsEnum(FilingStatus)
  status?: FilingStatus;
}
