export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api').replace(/\/$/, '');

const ACCESS_KEY = 'admin.accessToken';
const REFRESH_KEY = 'admin.refreshToken';

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  role: 'ADMIN' | 'EDITOR' | 'VIEWER';
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly details?: string[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ---------------------------------------------------------------------------
// Token storage
//
// Tokens live in localStorage and travel in the Authorization header. httpOnly
// cookies would be stronger, but Vercel -> Render is cross-site, so they would
// need SameSite=None and break on plain http during local development. For an
// internal tool behind email OTP this is the pragmatic trade-off.
// ---------------------------------------------------------------------------

export const tokens = {
  get access() {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(ACCESS_KEY);
  },
  get refresh() {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(REFRESH_KEY);
  },
  set(accessToken: string, refreshToken: string) {
    window.localStorage.setItem(ACCESS_KEY, accessToken);
    window.localStorage.setItem(REFRESH_KEY, refreshToken);
  },
  clear() {
    window.localStorage.removeItem(ACCESS_KEY);
    window.localStorage.removeItem(REFRESH_KEY);
  },
};

/** Called when refreshing fails, so the provider can bounce to /login. */
let onSessionExpired: (() => void) | null = null;
export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

// Concurrent 401s must share one refresh call, not fire N of them.
let refreshInFlight: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  const refreshToken = tokens.refresh;
  if (!refreshToken) return false;

  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const res = await fetch(`${API_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        if (!res.ok) return false;
        const json = await res.json();
        tokens.set(json.accessToken, json.refreshToken);
        return true;
      } catch {
        return false;
      } finally {
        refreshInFlight = null;
      }
    })();
  }
  return refreshInFlight;
}

async function toApiError(res: Response): Promise<ApiError> {
  let message = res.statusText || 'Request failed';
  let details: string[] | undefined;
  try {
    const body = await res.json();
    if (Array.isArray(body?.message)) {
      details = body.message;
      message = body.message[0] ?? message;
    } else if (typeof body?.message === 'string') {
      message = body.message;
    }
  } catch {
    /* non-JSON error body */
  }
  return new ApiError(message, res.status, details);
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  query?: Record<string, string | number | undefined | null>;
  /** Skips the Authorization header and the refresh dance. */
  anonymous?: boolean;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const url = new URL(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  }

  const send = async (): Promise<Response> => {
    const headers: Record<string, string> = {};
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';
    if (!options.anonymous) {
      const access = tokens.access;
      if (access) headers.Authorization = `Bearer ${access}`;
    }
    return fetch(url.toString(), {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: 'no-store',
    });
  };

  let res: Response;
  try {
    res = await send();
  } catch {
    throw new ApiError(`Cannot reach the API at ${API_URL}. Is the backend running?`, 0);
  }

  if (res.status === 401 && !options.anonymous) {
    if (await refreshSession()) {
      res = await send();
    } else {
      tokens.clear();
      onSessionExpired?.();
      throw new ApiError('Your session has expired. Please sign in again.', 401);
    }
  }

  if (!res.ok) throw await toApiError(res);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// Endpoint helpers
// ---------------------------------------------------------------------------

export const api = {
  authConfig: () => request<{ openSignup: boolean }>('/auth/config', { anonymous: true }),

  // `devCode` is present whenever MAIL_DRIVER=console, i.e. nothing sends email.
  requestOtp: (email: string) =>
    request<{ ok: true; expiresInMinutes: number; devCode?: string }>('/auth/request-otp', {
      method: 'POST',
      body: { email },
      anonymous: true,
    }),

  verifyOtp: (email: string, code: string) =>
    request<{ accessToken: string; refreshToken: string; user: SessionUser }>('/auth/verify-otp', {
      method: 'POST',
      body: { email, code },
      anonymous: true,
    }),

  me: () => request<SessionUser>('/auth/me'),

  logout: () =>
    request<{ ok: true }>('/auth/logout', {
      method: 'POST',
      body: { refreshToken: tokens.refresh ?? undefined },
      anonymous: true,
    }),

  list: <T>(endpoint: string, query: Record<string, string | number | undefined | null>) =>
    request<Paginated<T>>(`/${endpoint}`, { query }),

  get: <T>(endpoint: string, id: string) => request<T>(`/${endpoint}/${id}`),

  create: <T>(endpoint: string, body: unknown) => request<T>(`/${endpoint}`, { method: 'POST', body }),

  update: <T>(endpoint: string, id: string, body: unknown) =>
    request<T>(`/${endpoint}/${id}`, { method: 'PATCH', body }),

  remove: (endpoint: string, id: string) => request<{ id: string }>(`/${endpoint}/${id}`, { method: 'DELETE' }),

  investmentOptions: () =>
    request<{ id: string; name: string; currency: string; status: string }[]>('/investments/options'),

  assetOptions: () => request<{ id: string; name: string; investmentId: string }[]>('/assets/options'),

  dashboard: () => request<DashboardSummary>('/dashboard/summary'),
};

export interface DashboardSummary {
  kpis: {
    investmentCount: number;
    activeInvestmentCount: number;
    assetCount: number;
    committedAmount: number;
    investedAmount: number;
    portfolioValuation: number;
    portfolioCostBasis: number;
    distributionsPaid: number;
    distributionsPending: number;
    totalInflow: number;
    totalOutflow: number;
    netCashflow: number;
    filingsDueSoon: number;
    filingsOpen: number;
  };
  cashflow: { month: string; inflow: number; outflow: number; net: number }[];
  assetsByType: { type: string; valuation: number }[];
  recentTransactions: Array<Record<string, any>>;
  upcomingFilings: Array<Record<string, any>>;
}
