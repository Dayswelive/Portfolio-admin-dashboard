'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pencil, Plus, RotateCw, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, ApiError, type Paginated } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { ResourceDef } from '@/lib/resources';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input, Select } from './ui/field';
import { EmptyRow, SkeletonRows, TableShell, Td, Th } from './ui/table';
import { Cell } from './cell';
import { Modal } from './ui/modal';
import { RecordForm } from './record-form';
import { ConfirmDialog } from './confirm-dialog';
import { CardSkeleton, RecordCards } from './record-cards';

type Row = Record<string, any>;

/**
 * One component drives all six list screens. Everything that differs between
 * them is declared in lib/resources.ts.
 */
export function ResourcePage({
  resource,
  /** Locks the list to a parent record, e.g. the investment detail page. */
  fixedFilters,
  compact = false,
  /** When given, each row gets an "open" link to its own page. */
  detailHref,
}: {
  resource: ResourceDef;
  fixedFilters?: Record<string, string>;
  compact?: boolean;
  detailHref?: (row: Row) => string;
}) {
  const { canWrite, canDelete } = useAuth();

  const [rows, setRows] = useState<Row[]>([]);
  const [meta, setMeta] = useState<Paginated<Row>['meta']>({ page: 1, pageSize: 25, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState(resource.defaultSort ?? 'createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>(resource.defaultOrder ?? 'desc');

  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Object identity of fixedFilters would change every render; key on content.
  const fixedKey = JSON.stringify(fixedFilters ?? {});

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const result = await api.list<Row>(resource.endpoint, {
        page,
        pageSize: compact ? 10 : 25,
        q: debouncedSearch || undefined,
        sort,
        order,
        ...filters,
        ...(JSON.parse(fixedKey) as Record<string, string>),
      });
      setRows(result.data);
      setMeta(result.meta);
    } catch (error) {
      setRows([]);
      setLoadError(error instanceof ApiError ? error.message : 'Could not load records.');
    } finally {
      setLoading(false);
    }
  }, [resource.endpoint, page, debouncedSearch, sort, order, filters, fixedKey, compact]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleSort = (key: string) => {
    if (sort === key) {
      setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSort(key);
      setOrder('asc');
    }
    setPage(1);
  };

  const handleCreate = async (payload: Record<string, unknown>) => {
    await api.create(resource.endpoint, { ...payload, ...(fixedFilters ?? {}) });
    toast.success(`${cap(resource.singular)} created`);
    setCreating(false);
    await load();
  };

  const handleUpdate = async (payload: Record<string, unknown>) => {
    await api.update(resource.endpoint, editing!.id, payload);
    toast.success(`${cap(resource.singular)} updated`);
    setEditing(null);
    await load();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await api.remove(resource.endpoint, deleting.id);
      toast.success(`${cap(resource.singular)} deleted`);
      setDeleting(null);
      // Stepping back avoids landing on a page that no longer exists.
      if (rows.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Could not delete this record.');
    } finally {
      setDeletePending(false);
    }
  };

  const actionCols = canWrite || canDelete || detailHref ? 1 : 0;
  const totalCols = resource.columns.length + actionCols;

  // Hide the parent selector when the list is already scoped to that parent.
  // Must be memoised: RecordForm re-seeds its state whenever `fields` changes
  // identity, so a fresh array every render would loop.
  const formFields = useMemo(() => {
    const fixedKeys = Object.keys(JSON.parse(fixedKey) as Record<string, string>);
    return fixedKeys.length ? resource.fields.filter((f) => !fixedKeys.includes(f.key)) : resource.fields;
  }, [resource.fields, fixedKey]);

  return (
    <div className="space-y-4">
      {!compact && (
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">{resource.title}</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">{resource.subtitle}</p>
          </div>
          {canWrite && (
            <Button onClick={() => setCreating(true)}>
              <Plus className="h-4 w-4" />
              New {resource.singular}
            </Button>
          )}
        </div>
      )}

      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={resource.searchPlaceholder}
              className="pl-8"
              aria-label={`Search ${resource.title}`}
            />
          </div>

          {resource.filters?.map((filter) => (
            <Select
              key={filter.key}
              value={filters[filter.key] ?? ''}
              aria-label={filter.label}
              className="w-auto min-w-[130px]"
              onChange={(e) => {
                const value = e.target.value;
                setFilters((prev) => {
                  const next = { ...prev };
                  if (value) next[filter.key] = value;
                  else delete next[filter.key];
                  return next;
                });
                setPage(1);
              }}
            >
              <option value="">All {filter.label.toLowerCase()}</option>
              {filter.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          ))}

          <Button variant="outline" size="icon" onClick={() => void load()} aria-label="Refresh">
            <RotateCw className={loading ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />
          </Button>

          {compact && canWrite && (
            <Button size="sm" onClick={() => setCreating(true)}>
              <Plus className="h-3.5 w-3.5" />
              Add
            </Button>
          )}
        </div>

        {/* Phones get cards; the table needs more width than they have. */}
        <div className="md:hidden">
          {loading ? (
            <CardSkeleton count={compact ? 3 : 5} />
          ) : loadError ? (
            <p className="px-3 py-12 text-center text-sm text-muted-foreground">{loadError}</p>
          ) : rows.length === 0 ? (
            <p className="px-3 py-12 text-center text-sm text-muted-foreground">
              {debouncedSearch || Object.keys(filters).length
                ? 'No records match those filters.'
                : `No ${resource.title.toLowerCase()} yet.`}
            </p>
          ) : (
            <RecordCards
              resource={resource}
              rows={rows}
              canWrite={canWrite}
              canDelete={canDelete}
              detailHref={detailHref}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          )}
        </div>

        <div className="hidden md:block">
        <TableShell>
          <thead>
            <tr>
              {resource.columns.map((column) => (
                <Th
                  key={column.key}
                  align={column.align}
                  sortKey={column.sortable ? column.key : undefined}
                  activeSort={sort}
                  activeOrder={order}
                  onSort={toggleSort}
                  className={column.secondary ? 'hidden md:table-cell' : undefined}
                >
                  {column.label}
                </Th>
              ))}
              {actionCols > 0 && <Th align="right" className="w-[90px]">Actions</Th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <SkeletonRows rows={compact ? 3 : 6} cols={totalCols} />
            ) : loadError ? (
              <EmptyRow colSpan={totalCols} message={loadError} />
            ) : rows.length === 0 ? (
              <EmptyRow
                colSpan={totalCols}
                message={
                  debouncedSearch || Object.keys(filters).length
                    ? 'No records match those filters.'
                    : `No ${resource.title.toLowerCase()} yet.`
                }
              />
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => canWrite && setEditing(row)}
                  className={canWrite ? 'cursor-pointer transition-colors hover:bg-muted/50' : undefined}
                >
                  {resource.columns.map((column) => (
                    <Td
                      key={column.key}
                      align={column.align}
                      className={column.secondary ? 'hidden md:table-cell' : undefined}
                    >
                      <Cell row={row} column={column} />
                    </Td>
                  ))}
                  {actionCols > 0 && (
                    <Td align="right">
                      <div className="flex items-center justify-end gap-1">
                        {detailHref && (
                          <Link
                            href={detailHref(row)}
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Open ${resource.singular}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        {canWrite && (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit ${resource.singular}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditing(row);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {canDelete && (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${resource.singular}`}
                            className="hover:bg-danger-soft hover:text-danger"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleting(row);
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </Td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </TableShell>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-2.5 text-xs text-muted-foreground">
          <span>
            {meta.total === 0
              ? 'No records'
              : `${(meta.page - 1) * meta.pageSize + 1}–${Math.min(meta.page * meta.pageSize, meta.total)} of ${meta.total}`}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              disabled={meta.page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span className="px-1">
              Page {meta.page} / {meta.totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              disabled={meta.page >= meta.totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </Card>

      <Modal
        open={creating}
        onOpenChange={(next) => !next && setCreating(false)}
        title={`New ${resource.singular}`}
        description="Fields marked * are required."
      >
        <RecordForm
          fields={formFields}
          record={null}
          submitLabel="Create"
          onCancel={() => setCreating(false)}
          onSubmit={handleCreate}
        />
      </Modal>

      <Modal
        open={Boolean(editing)}
        onOpenChange={(next) => !next && setEditing(null)}
        title={`Edit ${resource.singular}`}
        description={editing ? String(editing.name ?? editing.title ?? editing.email ?? editing.id) : undefined}
      >
        {editing && (
          <RecordForm
            fields={formFields}
            record={editing}
            submitLabel="Save changes"
            onCancel={() => setEditing(null)}
            onSubmit={handleUpdate}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete this ${resource.singular}?`}
        message={`"${deleting?.name ?? deleting?.title ?? deleting?.email ?? deleting?.description ?? deleting?.id}" will be removed permanently. Records that belong to it are removed too.`}
        loading={deletePending}
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
