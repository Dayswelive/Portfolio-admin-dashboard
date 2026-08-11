import { humanizeEnum } from './format';

export type ColumnKind =
  | 'text'
  | 'money'
  | 'number'
  | 'percent'
  | 'date'
  | 'badge'
  | 'relation'
  | 'url'
  | 'boolean';

export interface ColumnDef {
  key: string;
  label: string;
  kind?: ColumnKind;
  /** Field on the row holding the ISO currency code for `money` columns. */
  currencyKey?: string;
  /** For `relation`: dot path to the label, e.g. 'investment.name'. */
  path?: string;
  align?: 'left' | 'right';
  sortable?: boolean;
  /** Hidden below md so narrow screens stay readable. */
  secondary?: boolean;
}

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'money'
  | 'number'
  | 'percent'
  | 'date'
  | 'select'
  | 'reference'
  | 'checkbox'
  | 'email'
  | 'url';

export interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  options?: { value: string; label: string }[];
  /** For `reference`: which options endpoint to read. */
  refSource?: 'investments' | 'assets';
  /** For `reference`: narrows options by matching this field's current value. */
  dependsOn?: string;
  hint?: string;
  placeholder?: string;
  defaultValue?: string | number | boolean;
  /** Grid width inside the form. */
  span?: 1 | 2;
}

export interface FilterDef {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}

export interface ResourceDef {
  key: string;
  endpoint: string;
  title: string;
  subtitle: string;
  singular: string;
  searchPlaceholder: string;
  columns: ColumnDef[];
  fields: FieldDef[];
  filters?: FilterDef[];
  defaultSort?: string;
  defaultOrder?: 'asc' | 'desc';
}

/** Turns enum members into <option>s with readable labels. */
const opts = (...values: string[]) => values.map((value) => ({ value, label: humanizeEnum(value) }));

const CURRENCIES = ['USD', 'EUR', 'GBP', 'PEN', 'BRL', 'COP', 'MXN', 'CHF'];
const currencyField: FieldDef = {
  key: 'currency',
  label: 'Currency',
  kind: 'select',
  required: true,
  defaultValue: 'USD',
  options: CURRENCIES.map((c) => ({ value: c, label: c })),
};

const INVESTMENT_STATUS = ['PROSPECT', 'ACTIVE', 'EXITED', 'WRITTEN_OFF'];
const INVESTMENT_VEHICLE = ['DIRECT', 'FUND', 'SPV', 'JOINT_VENTURE', 'OTHER'];
const ASSET_TYPE = ['EQUITY', 'DEBT', 'REAL_ESTATE', 'NATURAL_CAPITAL', 'CARBON_CREDIT', 'CASH', 'OTHER'];
const ASSET_STATUS = ['HELD', 'PENDING', 'DISPOSED', 'IMPAIRED'];
const TX_TYPE = ['CAPITAL_CALL', 'CONTRIBUTION', 'INCOME', 'EXPENSE', 'MANAGEMENT_FEE', 'TAX', 'TRANSFER', 'OTHER'];
const TX_DIRECTION = ['INFLOW', 'OUTFLOW'];
const TX_STATUS = ['PENDING', 'CLEARED', 'RECONCILED', 'VOID'];
const DIST_TYPE = ['DIVIDEND', 'INTEREST', 'RETURN_OF_CAPITAL', 'CAPITAL_GAIN', 'OTHER'];
const DIST_STATUS = ['DECLARED', 'APPROVED', 'PAID', 'CANCELLED'];
const FILING_KIND = ['TAX_RETURN', 'REGULATORY', 'ANNUAL_REPORT', 'KYC', 'AUDIT', 'OTHER'];
const FILING_STATUS = ['NOT_STARTED', 'IN_PROGRESS', 'SUBMITTED', 'ACCEPTED', 'REJECTED'];
const ROLES = ['ADMIN', 'EDITOR', 'VIEWER'];

export const investmentsResource: ResourceDef = {
  key: 'investments',
  endpoint: 'investments',
  title: 'Investments',
  subtitle: 'Every vehicle you hold, and the capital committed to each.',
  singular: 'investment',
  searchPlaceholder: 'Search name, jurisdiction, notes…',
  defaultSort: 'createdAt',
  defaultOrder: 'desc',
  columns: [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'vehicle', label: 'Vehicle', kind: 'badge', sortable: true },
    { key: 'status', label: 'Status', kind: 'badge', sortable: true },
    { key: 'committedAmount', label: 'Committed', kind: 'money', currencyKey: 'currency', align: 'right', sortable: true },
    { key: 'investedAmount', label: 'Invested', kind: 'money', currencyKey: 'currency', align: 'right', sortable: true },
    { key: 'ownershipPct', label: 'Ownership', kind: 'percent', align: 'right', secondary: true },
    { key: 'jurisdiction', label: 'Jurisdiction', secondary: true },
    { key: 'inceptionDate', label: 'Inception', kind: 'date', sortable: true, secondary: true },
  ],
  filters: [
    { key: 'status', label: 'Status', options: opts(...INVESTMENT_STATUS) },
    { key: 'vehicle', label: 'Vehicle', options: opts(...INVESTMENT_VEHICLE) },
  ],
  fields: [
    { key: 'name', label: 'Name', kind: 'text', required: true, span: 2 },
    { key: 'vehicle', label: 'Vehicle', kind: 'select', required: true, options: opts(...INVESTMENT_VEHICLE), defaultValue: 'DIRECT' },
    { key: 'status', label: 'Status', kind: 'select', required: true, options: opts(...INVESTMENT_STATUS), defaultValue: 'ACTIVE' },
    currencyField,
    { key: 'ownershipPct', label: 'Ownership %', kind: 'percent', placeholder: '0.00', hint: '0–100' },
    { key: 'committedAmount', label: 'Committed amount', kind: 'money', required: true, defaultValue: 0 },
    { key: 'investedAmount', label: 'Invested amount', kind: 'money', required: true, defaultValue: 0 },
    { key: 'jurisdiction', label: 'Jurisdiction', kind: 'text', placeholder: 'e.g. Peru' },
    { key: 'inceptionDate', label: 'Inception date', kind: 'date' },
    { key: 'exitDate', label: 'Exit date', kind: 'date' },
    { key: 'notes', label: 'Notes', kind: 'textarea', span: 2 },
  ],
};

export const assetsResource: ResourceDef = {
  key: 'assets',
  endpoint: 'assets',
  title: 'Assets',
  subtitle: 'What each investment actually holds, and what it is worth.',
  singular: 'asset',
  searchPlaceholder: 'Search name, identifier, location…',
  columns: [
    { key: 'name', label: 'Asset', sortable: true },
    { key: 'investment', label: 'Investment', kind: 'relation', path: 'investment.name' },
    { key: 'type', label: 'Type', kind: 'badge', sortable: true },
    { key: 'status', label: 'Status', kind: 'badge', sortable: true },
    { key: 'quantity', label: 'Quantity', kind: 'number', align: 'right', secondary: true },
    { key: 'costBasis', label: 'Cost basis', kind: 'money', currencyKey: 'currency', align: 'right', sortable: true, secondary: true },
    { key: 'valuation', label: 'Valuation', kind: 'money', currencyKey: 'currency', align: 'right', sortable: true },
    { key: 'valuationDate', label: 'Valued', kind: 'date', sortable: true, secondary: true },
  ],
  filters: [
    { key: 'type', label: 'Type', options: opts(...ASSET_TYPE) },
    { key: 'status', label: 'Status', options: opts(...ASSET_STATUS) },
  ],
  fields: [
    { key: 'investmentId', label: 'Investment', kind: 'reference', refSource: 'investments', required: true, span: 2 },
    { key: 'name', label: 'Asset name', kind: 'text', required: true, span: 2 },
    { key: 'type', label: 'Type', kind: 'select', required: true, options: opts(...ASSET_TYPE), defaultValue: 'EQUITY' },
    { key: 'status', label: 'Status', kind: 'select', required: true, options: opts(...ASSET_STATUS), defaultValue: 'HELD' },
    currencyField,
    { key: 'quantity', label: 'Quantity', kind: 'number', hint: 'Units, hectares, credits…' },
    { key: 'costBasis', label: 'Cost basis', kind: 'money', required: true, defaultValue: 0 },
    { key: 'valuation', label: 'Current valuation', kind: 'money', required: true, defaultValue: 0 },
    { key: 'valuationDate', label: 'Valuation date', kind: 'date' },
    { key: 'identifier', label: 'Identifier', kind: 'text', placeholder: 'ISIN, registry ref…' },
    { key: 'location', label: 'Location', kind: 'text', span: 2 },
    { key: 'notes', label: 'Notes', kind: 'textarea', span: 2 },
  ],
};

export const transactionsResource: ResourceDef = {
  key: 'transactions',
  endpoint: 'transactions',
  title: 'Finances',
  subtitle: 'Every cash movement in and out, per investment.',
  singular: 'transaction',
  searchPlaceholder: 'Search description, counterparty, reference…',
  defaultSort: 'occurredAt',
  defaultOrder: 'desc',
  columns: [
    { key: 'occurredAt', label: 'Date', kind: 'date', sortable: true },
    { key: 'description', label: 'Description' },
    { key: 'investment', label: 'Investment', kind: 'relation', path: 'investment.name', secondary: true },
    { key: 'type', label: 'Type', kind: 'badge', sortable: true, secondary: true },
    { key: 'direction', label: 'Flow', kind: 'badge', sortable: true },
    { key: 'status', label: 'Status', kind: 'badge', sortable: true, secondary: true },
    { key: 'amount', label: 'Amount', kind: 'money', currencyKey: 'currency', align: 'right', sortable: true },
  ],
  filters: [
    { key: 'direction', label: 'Flow', options: opts(...TX_DIRECTION) },
    { key: 'type', label: 'Type', options: opts(...TX_TYPE) },
    { key: 'status', label: 'Status', options: opts(...TX_STATUS) },
  ],
  fields: [
    { key: 'occurredAt', label: 'Date', kind: 'date', required: true },
    { key: 'amount', label: 'Amount', kind: 'money', required: true, hint: 'Always positive — the flow sets the sign' },
    { key: 'direction', label: 'Flow', kind: 'select', required: true, options: opts(...TX_DIRECTION), defaultValue: 'OUTFLOW' },
    { key: 'type', label: 'Type', kind: 'select', required: true, options: opts(...TX_TYPE), defaultValue: 'OTHER' },
    { key: 'status', label: 'Status', kind: 'select', required: true, options: opts(...TX_STATUS), defaultValue: 'CLEARED' },
    currencyField,
    { key: 'investmentId', label: 'Investment', kind: 'reference', refSource: 'investments', hint: 'Optional — leave blank for fund-level costs' },
    { key: 'assetId', label: 'Asset', kind: 'reference', refSource: 'assets', dependsOn: 'investmentId', hint: 'Filtered by the chosen investment' },
    { key: 'description', label: 'Description', kind: 'text', span: 2 },
    { key: 'counterparty', label: 'Counterparty', kind: 'text' },
    { key: 'category', label: 'Category', kind: 'text', placeholder: 'e.g. Fees' },
    { key: 'reference', label: 'Reference', kind: 'text', span: 2, placeholder: 'Wire / invoice number' },
  ],
};

export const distributionsResource: ResourceDef = {
  key: 'distributions',
  endpoint: 'distributions',
  title: 'Distributions',
  subtitle: 'Declared, approved and paid returns to holders.',
  singular: 'distribution',
  searchPlaceholder: 'Search recipient, period, reference…',
  columns: [
    { key: 'investment', label: 'Investment', kind: 'relation', path: 'investment.name' },
    { key: 'type', label: 'Type', kind: 'badge', sortable: true },
    { key: 'periodLabel', label: 'Period', secondary: true },
    { key: 'status', label: 'Status', kind: 'badge', sortable: true },
    { key: 'grossAmount', label: 'Gross', kind: 'money', currencyKey: 'currency', align: 'right', sortable: true },
    { key: 'withholdingTax', label: 'Withheld', kind: 'money', currencyKey: 'currency', align: 'right', secondary: true },
    { key: 'netAmount', label: 'Net', kind: 'money', currencyKey: 'currency', align: 'right', sortable: true },
    { key: 'paidAt', label: 'Paid', kind: 'date', sortable: true, secondary: true },
  ],
  filters: [
    { key: 'status', label: 'Status', options: opts(...DIST_STATUS) },
    { key: 'type', label: 'Type', options: opts(...DIST_TYPE) },
  ],
  fields: [
    { key: 'investmentId', label: 'Investment', kind: 'reference', refSource: 'investments', required: true, span: 2 },
    { key: 'type', label: 'Type', kind: 'select', required: true, options: opts(...DIST_TYPE), defaultValue: 'DIVIDEND' },
    { key: 'status', label: 'Status', kind: 'select', required: true, options: opts(...DIST_STATUS), defaultValue: 'DECLARED' },
    currencyField,
    { key: 'periodLabel', label: 'Period', kind: 'text', placeholder: 'e.g. FY25 H1' },
    { key: 'grossAmount', label: 'Gross amount', kind: 'money', required: true },
    // Required in the form because the column is NOT NULL: a cleared input must
    // not send null. Same reasoning for every other money field with a default.
    { key: 'withholdingTax', label: 'Withholding tax', kind: 'money', required: true, defaultValue: 0 },
    { key: 'netAmount', label: 'Net amount', kind: 'money', hint: 'Leave blank to compute gross − withholding', span: 2 },
    { key: 'recipient', label: 'Recipient', kind: 'text', span: 2 },
    { key: 'declaredAt', label: 'Declared on', kind: 'date' },
    { key: 'paidAt', label: 'Paid on', kind: 'date' },
    { key: 'reference', label: 'Reference', kind: 'text', span: 2 },
    { key: 'notes', label: 'Notes', kind: 'textarea', span: 2 },
  ],
};

export const filingsResource: ResourceDef = {
  key: 'filings',
  endpoint: 'filings',
  title: 'Filings',
  subtitle: 'Tax, regulatory and audit obligations with their deadlines.',
  singular: 'filing',
  searchPlaceholder: 'Search title, authority, reference…',
  defaultSort: 'dueDate',
  defaultOrder: 'asc',
  columns: [
    { key: 'title', label: 'Filing', sortable: true },
    { key: 'investment', label: 'Investment', kind: 'relation', path: 'investment.name' },
    { key: 'kind', label: 'Kind', kind: 'badge', sortable: true },
    { key: 'status', label: 'Status', kind: 'badge', sortable: true },
    { key: 'authority', label: 'Authority', secondary: true },
    { key: 'dueDate', label: 'Due', kind: 'date', sortable: true },
    { key: 'filedAt', label: 'Filed', kind: 'date', sortable: true, secondary: true },
    { key: 'documentUrl', label: 'Doc', kind: 'url', secondary: true },
  ],
  filters: [
    { key: 'status', label: 'Status', options: opts(...FILING_STATUS) },
    { key: 'kind', label: 'Kind', options: opts(...FILING_KIND) },
  ],
  fields: [
    { key: 'investmentId', label: 'Investment', kind: 'reference', refSource: 'investments', required: true, span: 2 },
    { key: 'title', label: 'Title', kind: 'text', required: true, span: 2 },
    { key: 'kind', label: 'Kind', kind: 'select', required: true, options: opts(...FILING_KIND), defaultValue: 'REGULATORY' },
    { key: 'status', label: 'Status', kind: 'select', required: true, options: opts(...FILING_STATUS), defaultValue: 'NOT_STARTED' },
    { key: 'authority', label: 'Authority', kind: 'text', placeholder: 'e.g. SUNAT' },
    { key: 'jurisdiction', label: 'Jurisdiction', kind: 'text' },
    { key: 'periodStart', label: 'Period start', kind: 'date' },
    { key: 'periodEnd', label: 'Period end', kind: 'date' },
    { key: 'dueDate', label: 'Due date', kind: 'date' },
    { key: 'filedAt', label: 'Filed on', kind: 'date' },
    { key: 'reference', label: 'Reference', kind: 'text' },
    { key: 'documentUrl', label: 'Document URL', kind: 'url', placeholder: 'https://…' },
    { key: 'notes', label: 'Notes', kind: 'textarea', span: 2 },
  ],
};

export const usersResource: ResourceDef = {
  key: 'users',
  endpoint: 'users',
  title: 'Users',
  subtitle: 'Who can sign in, and what they are allowed to change.',
  singular: 'user',
  searchPlaceholder: 'Search email or name…',
  columns: [
    { key: 'email', label: 'Email', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'role', label: 'Role', kind: 'badge', sortable: true },
    { key: 'isActive', label: 'Active', kind: 'boolean' },
    { key: 'lastLogin', label: 'Last login', kind: 'date', sortable: true, secondary: true },
    { key: 'createdAt', label: 'Added', kind: 'date', sortable: true, secondary: true },
  ],
  filters: [{ key: 'role', label: 'Role', options: opts(...ROLES) }],
  fields: [
    { key: 'email', label: 'Email', kind: 'email', required: true, span: 2 },
    { key: 'name', label: 'Name', kind: 'text', span: 2 },
    {
      key: 'role',
      label: 'Role',
      kind: 'select',
      required: true,
      options: opts(...ROLES),
      defaultValue: 'VIEWER',
      hint: 'Viewer reads only. Editor can create and edit. Admin can also delete and manage users.',
      span: 2,
    },
    { key: 'isActive', label: 'Account is active', kind: 'checkbox', defaultValue: true, span: 2 },
  ],
};

export const RESOURCES: Record<string, ResourceDef> = {
  investments: investmentsResource,
  assets: assetsResource,
  transactions: transactionsResource,
  distributions: distributionsResource,
  filings: filingsResource,
  users: usersResource,
};
