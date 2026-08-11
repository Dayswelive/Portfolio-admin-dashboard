'use client';

import { useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, setSessionExpiredHandler, tokens, type SessionUser } from './api';

interface AuthContextValue {
  user: SessionUser | null;
  status: 'loading' | 'authenticated' | 'anonymous';
  canWrite: boolean;
  canDelete: boolean;
  signIn: (accessToken: string, refreshToken: string, user: SessionUser) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [status, setStatus] = useState<AuthContextValue['status']>('loading');

  // Rehydrate from the stored token on first mount.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!tokens.access) {
        setStatus('anonymous');
        return;
      }
      try {
        const me = await api.me();
        if (!cancelled) {
          setUser(me);
          setStatus('authenticated');
        }
      } catch {
        if (!cancelled) {
          tokens.clear();
          setStatus('anonymous');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      setStatus('anonymous');
      router.replace('/login');
    });
  }, [router]);

  const signIn = useCallback(
    (accessToken: string, refreshToken: string, nextUser: SessionUser) => {
      tokens.set(accessToken, refreshToken);
      setUser(nextUser);
      setStatus('authenticated');
    },
    [],
  );

  const signOut = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      /* revoking server-side is best-effort; the local clear is what matters */
    }
    tokens.clear();
    setUser(null);
    setStatus('anonymous');
    router.replace('/login');
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      canWrite: user?.role === 'ADMIN' || user?.role === 'EDITOR',
      canDelete: user?.role === 'ADMIN',
      signIn,
      signOut,
    }),
    [user, status, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
