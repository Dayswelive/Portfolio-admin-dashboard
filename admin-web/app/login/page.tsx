'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, KeyRound, Mail, ShieldCheck } from 'lucide-react';
import { api, API_URL, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { FormField, Input } from '@/components/ui/field';

export default function LoginPage() {
  const router = useRouter();
  const { status, signIn } = useAuth();

  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [openSignup, setOpenSignup] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  // The only place that navigates away. It fires after the auth state has
  // actually committed, so the (app) layout never mounts while the context still
  // reads "anonymous" - doing both in verify() raced and bounced back to /login.
  useEffect(() => {
    if (status === 'authenticated') router.replace('/dashboard');
  }, [status, router]);

  // Decides which footer note to show. Failure is silent - the note is optional.
  useEffect(() => {
    api
      .authConfig()
      .then((c) => setOpenSignup(c.openSignup))
      .catch(() => setOpenSignup(null));
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (step === 'code') codeRef.current?.focus();
  }, [step]);

  async function sendCode(event?: React.FormEvent) {
    event?.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api.requestOtp(email.trim().toLowerCase());
      setStep('code');
      setCooldown(30);
      setNotice(`Code sent. It expires in ${res.expiresInMinutes} minutes.`);
      // Local dev only: the API hands the code back so you do not have to read
      // it out of the backend terminal. Never set against a real mail driver.
      setDevCode(res.devCode ?? null);
      if (res.devCode) setCode(res.devCode);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send the code.');
    } finally {
      setBusy(false);
    }
  }

  async function verify(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api.verifyOtp(email.trim().toLowerCase(), code.trim());
      // Navigation is handled by the effect above once `status` commits.
      signIn(res.accessToken, res.refreshToken, res.user);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not verify the code.');
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h1 className="text-lg font-semibold tracking-tight">Portfolio Admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {step === 'email'
              ? 'Enter your email to get a one-time sign-in code.'
              : `One-time code for ${email}.`}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
          {step === 'email' ? (
            <form onSubmit={sendCode} className="space-y-4">
              <FormField label="Work email" htmlFor="email" required>
                <div className="relative">
                  <Mail className="absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    autoFocus
                    required
                    className="pl-8"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </FormField>

              {error && <p className="text-xs text-danger">{error}</p>}

              <Button type="submit" className="w-full" loading={busy} disabled={!email.trim()}>
                Send code
              </Button>
            </form>
          ) : (
            <form onSubmit={verify} className="space-y-4">
              <FormField label="6-digit code" htmlFor="code" required>
                <div className="relative">
                  <KeyRound className="absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="code"
                    ref={codeRef}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    className="pl-8 text-center text-lg tracking-[0.4em]"
                    placeholder="······"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
              </FormField>

              {devCode && (
                <div className="rounded-md border border-warning/30 bg-warning-soft px-3 py-2 text-xs text-warning">
                  Email is disabled on this test dashboard, so your code is shown here:{' '}
                  <span className="font-mono text-sm font-bold tracking-wider">{devCode}</span> — already
                  filled in below, just click Verify.
                </div>
              )}

              {notice && !error && !devCode && <p className="text-xs text-muted-foreground">{notice}</p>}
              {error && <p className="text-xs text-danger">{error}</p>}

              <Button type="submit" className="w-full" loading={busy} disabled={code.length < 4}>
                Verify and sign in
              </Button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep('email');
                    setCode('');
                    setError(null);
                    setDevCode(null);
                  }}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="h-3 w-3" />
                  Change email
                </button>
                <button
                  type="button"
                  disabled={cooldown > 0 || busy}
                  onClick={() => void sendCode()}
                  className="text-primary hover:underline disabled:text-muted-foreground disabled:no-underline"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-foreground">
          {openSignup === true
            ? 'Open access — any email address can sign in.'
            : openSignup === false
              ? 'Access is invite-only. If your address is not registered, no code is sent.'
              : null}
          <br />
          API: <span className="font-mono">{API_URL}</span>
        </p>
      </div>
    </div>
  );
}
