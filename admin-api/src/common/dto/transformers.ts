import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsDate, IsNumber, IsOptional, Max, Min } from 'class-validator';

/**
 * Accepts an ISO string / Date / empty value and produces `Date | null`.
 * The frontend sends "" for a cleared date input, which must land as NULL.
 */
export function OptionalDateField() {
  return applyDecorators(
    Transform(({ value }) => {
      if (value === undefined) return undefined;
      if (value === null || value === '') return null;
      const d = value instanceof Date ? value : new Date(String(value));
      return Number.isNaN(d.getTime()) ? new Date('invalid') : d;
    }),
    IsOptional(),
    IsDate({ message: 'must be a valid date' }),
  );
}

/** Same coercion, but the field is mandatory. */
export function RequiredDateField() {
  return applyDecorators(
    Transform(({ value }) => {
      if (value === null || value === undefined || value === '') return value;
      const d = value instanceof Date ? value : new Date(String(value));
      return Number.isNaN(d.getTime()) ? new Date('invalid') : d;
    }),
    IsDate({ message: 'must be a valid date' }),
  );
}

/** Money / quantity: accepts "1234.50" from a form input, validates as a number. */
export function MoneyField(options: { optional?: boolean; allowNegative?: boolean } = {}) {
  const decorators = [
    Transform(({ value }) => {
      if (value === undefined) return undefined;
      if (value === null || value === '') return options.optional ? null : value;
      const n = typeof value === 'number' ? value : Number(String(value).replace(/,/g, ''));
      return Number.isNaN(n) ? value : n;
    }),
    IsNumber({ maxDecimalPlaces: 4 }),
  ];
  if (options.optional) decorators.unshift(IsOptional());
  if (!options.allowNegative) decorators.push(Min(0));
  return applyDecorators(...decorators);
}

export function PercentField() {
  return applyDecorators(
    Transform(({ value }) => {
      if (value === undefined) return undefined;
      if (value === null || value === '') return null;
      const n = typeof value === 'number' ? value : Number(value);
      return Number.isNaN(n) ? value : n;
    }),
    IsOptional(),
    IsNumber({ maxDecimalPlaces: 4 }),
    Min(0),
    Max(100),
  );
}

/** Treats "" as null so optional text inputs clear cleanly. */
export function EmptyStringToNull() {
  return Transform(({ value }) => (value === '' ? null : value));
}
