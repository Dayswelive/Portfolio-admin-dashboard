import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, Matches } from 'class-validator';

const normalizeEmail = Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value));

export class RequestOtpDto {
  @normalizeEmail
  @IsEmail({}, { message: 'Enter a valid email address' })
  email: string;
}

export class VerifyOtpDto {
  @normalizeEmail
  @IsEmail({}, { message: 'Enter a valid email address' })
  email: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.replace(/\s/g, '') : value))
  @IsString()
  @Length(4, 10)
  @Matches(/^\d+$/, { message: 'Code must be digits only' })
  code: string;
}

export class RefreshDto {
  @IsString()
  refreshToken: string;
}
