'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import type { FieldDef } from '@/lib/resources';
import { toDateInputValue } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { FormField, Input, Select, Textarea } from './ui/field';

type FormState = Record<string, string | boolean>;

interface RefOption {
  value: string;
  label: string;
  /** Present on asset options so they can be filtered by investment. */
  parentId?: string;
}

/** Options are shared by every form on the page, so fetch them once here. */
function useReferenceOptions(fields: FieldDef[]) {
  const needsInvestments = fields.some((f) => f.refSource === 'investments');
  const needsAssets = fields.some((f) => f.refSource === 'assets');
  const [investments, setInvestments] = useState<RefOption[]>([]);
  const [assets, setAssets] = useState<RefOption[]>([]);

  useEffect(() => {
    if (!needsInvestments) return;
    api
      .investmentOptions()
      .then((rows) => setInvestments(rows.map((r) => ({ value: r.id, label: r.name }))))
      .catch(() => setInvestments([]));
  }, [needsInvestments]);

  useEffect(() => {
    if (!needsAssets) return;
    api
      .assetOptions()
      .then((rows) => setAssets(rows.map((r) => ({ value: r.id, label: r.name, parentId: r.investmentId }))))
      .catch(() => setAssets([]));
  }, [needsAssets]);

  return { investments, assets };
}

function initialState(fields: FieldDef[], record: Record<string, any> | null): FormState {
  const state: FormState = {};
  for (const field of fields) {
    const raw = record ? record[field.key] : undefined;

    if (field.kind === 'checkbox') {
      state[field.key] = raw === undefined ? Boolean(field.defaultValue) : Boolean(raw);
      continue;
    }
    if (field.kind === 'date') {
      state[field.key] = toDateInputValue(raw);
      continue;
    }
    if (raw !== undefined && raw !== null) {
      state[field.key] = String(raw);
      continue;
    }
    state[field.key] = record ? '' : field.defaultValue !== undefined ? String(field.defaultValue) : '';
  }
  return state;
}

/** Builds the JSON body. Only declared field keys are sent — the API rejects extras. */
function toPayload(fields: FieldDef[], state: FormState) {
  const payload: Record<string, unknown> = {};

  for (const field of fields) {
    const value = state[field.key];

    if (field.kind === 'checkbox') {
      payload[field.key] = Boolean(value);
      continue;
    }

    const str = typeof value === 'string' ? value.trim() : '';

    if (str === '') {
      payload[field.key] = null;
      continue;
    }

    if (field.kind === 'money' || field.kind === 'number' || field.kind === 'percent') {
      payload[field.key] = Number(str.replace(/,/g, ''));
      continue;
    }

    payload[field.key] = str;
  }

  return payload;
}

function validate(fields: FieldDef[], state: FormState): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    if (!field.required || field.kind === 'checkbox') continue;
    const value = state[field.key];
    if (typeof value !== 'string' || value.trim() === '') {
      errors[field.key] = 'Required';
      continue;
    }
    if ((field.kind === 'money' || field.kind === 'number' || field.kind === 'percent') && Number.isNaN(Number(value))) {
      errors[field.key] = 'Must be a number';
    }
  }
  return errors;
}

export function RecordForm({
  fields,
  record,
  submitLabel,
  onCancel,
  onSubmit,
}: {
  fields: FieldDef[];
  record: Record<string, any> | null;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
}) {
  const [state, setState] = useState<FormState>(() => initialState(fields, record));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [serverDetails, setServerDetails] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const { investments, assets } = useReferenceOptions(fields);

  // Re-seed when switching which record is being edited.
  useEffect(() => {
    setState(initialState(fields, record));
    setErrors({});
    setFormError(null);
    setServerDetails([]);
  }, [fields, record]);

  const set = (key: string, value: string | boolean) => {
    setState((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: '' } : prev));
  };

  const optionsFor = useMemo(
    () => (field: FieldDef) => {
      if (field.refSource === 'investments') return investments;
      if (field.refSource === 'assets') {
        const parent = field.dependsOn ? String(state[field.dependsOn] ?? '') : '';
        return parent ? assets.filter((a) => a.parentId === parent) : assets;
      }
      return [];
    },
    [investments, assets, state],
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const found = validate(fields, state);
    if (Object.keys(found).length) {
      setErrors(found);
      setFormError('Fix the highlighted fields.');
      return;
    }

    setSaving(true);
    setFormError(null);
    setServerDetails([]);
    try {
      await onSubmit(toPayload(fields, state));
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
        setServerDetails(error.details ?? []);
        // Server messages are prefixed with the property name.
        const mapped: Record<string, string> = {};
        for (const detail of error.details ?? []) {
          const field = fields.find((f) => detail.startsWith(f.key));
          if (field) mapped[field.key] = detail.slice(field.key.length).trim();
        }
        setErrors(mapped);
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {formError && (
        <div className="flex gap-2 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <div className="space-y-1">
            <p className="font-medium">{formError}</p>
            {serverDetails.length > 1 && (
              <ul className="list-disc space-y-0.5 pl-4">
                {serverDetails.slice(0, 6).map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
        {fields.map((field) => {
          const id = `field-${field.key}`;
          const value = state[field.key];
          const common = { id, 'aria-invalid': Boolean(errors[field.key]) };

          if (field.kind === 'checkbox') {
            return (
              <label
                key={field.key}
                htmlFor={id}
                className={cn(
                  'flex cursor-pointer items-center gap-2.5 rounded-md border border-border bg-muted/40 px-3 py-2.5 text-sm',
                  field.span === 2 && 'sm:col-span-2',
                )}
              >
                <input
                  id={id}
                  type="checkbox"
                  checked={Boolean(value)}
                  onChange={(e) => set(field.key, e.target.checked)}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                <span>{field.label}</span>
              </label>
            );
          }

          return (
            <FormField
              key={field.key}
              label={field.label}
              htmlFor={id}
              required={field.required}
              error={errors[field.key]}
              hint={field.hint}
              className={field.span === 2 ? 'sm:col-span-2' : undefined}
            >
              {field.kind === 'textarea' ? (
                <Textarea {...common} value={String(value)} onChange={(e) => set(field.key, e.target.value)} />
              ) : field.kind === 'select' ? (
                <Select {...common} value={String(value)} onChange={(e) => set(field.key, e.target.value)}>
                  {!field.required && <option value="">—</option>}
                  {field.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              ) : field.kind === 'reference' ? (
                <Select {...common} value={String(value)} onChange={(e) => set(field.key, e.target.value)}>
                  <option value="">{field.required ? 'Select…' : '—'}</option>
                  {optionsFor(field).map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              ) : (
                <Input
                  {...common}
                  type={
                    field.kind === 'date'
                      ? 'date'
                      : field.kind === 'email'
                        ? 'email'
                        : field.kind === 'money' || field.kind === 'number' || field.kind === 'percent'
                          ? 'number'
                          : 'text'
                  }
                  step={field.kind === 'money' ? '0.01' : field.kind === 'percent' ? '0.01' : 'any'}
                  inputMode={field.kind === 'money' || field.kind === 'number' ? 'decimal' : undefined}
                  placeholder={field.placeholder}
                  value={String(value)}
                  onChange={(e) => set(field.key, e.target.value)}
                />
              )}
            </FormField>
          );
        })}
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
