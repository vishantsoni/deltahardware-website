'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { BRAND_IMAGES } from '@/lib/hardware-data';
import { useDeltaHardware } from '@/components/DeltaHardwareProvider';
import { HardwareImage } from '@/components/HardwareImage';

export function AdminAuthGate() {
  const {
    adminAuthStatus,
    checkAdminAuthStatus,
    setupFirstAdmin,
    loginAdmin,
  } = useDeltaHardware();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const verifyStatus = async () => {
      try {
        await checkAdminAuthStatus();
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to check administrator status.'
          );
        }
      }
    };
    void verifyStatus();
    return () => {
      active = false;
    };
  }, [checkAdminAuthStatus]);

  const isFirstRunSetup =
    adminAuthStatus.checked &&
    adminAuthStatus.authMode === 'account' &&
    adminAuthStatus.setupRequired;

  const isPasscodeMode =
    adminAuthStatus.checked && adminAuthStatus.authMode === 'passcode';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isFirstRunSetup) {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (isFirstRunSetup) {
        await setupFirstAdmin({ name, email, password });
      } else if (isPasscodeMode) {
        await loginAdmin({ password });
      } else {
        await loginAdmin({ email, password });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to authenticate right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-surface-container-low flex flex-col items-center justify-center p-gutter-md md:p-gutter-xl">
      <div className="w-full max-w-md bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden shadow-sm">
        <div className="bg-light-inverse-surface text-light-inverse-on-surface p-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <div className="relative w-10 h-10 rounded-sm overflow-hidden bg-light-surface-container-lowest p-0.5 shrink-0">
              <HardwareImage
                src={BRAND_IMAGES.logoMark}
                alt="DELTAHARDWARE logo"
                fill
                sizes="40px"
                className="object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-light-inverse-on-surface">
                DELTAHARDWARE
              </span>
              <span className="font-mono text-mono-sm text-light-inverse-primary">
                ADMIN CONSOLE
              </span>
            </div>
          </div>
          <Lock
            className="w-5 h-5 text-light-inverse-primary shrink-0"
            aria-hidden="true"
          />
        </div>

        <div className="p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
          {!adminAuthStatus.checked ? (
            <div className="py-8 text-center flex flex-col items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                VERIFYING ADMIN ACCESS...
              </span>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-gutter-xs">
                <div className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-light-secondary">
                  {isFirstRunSetup ? (
                    <>
                      <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>INITIAL ADMINISTRATOR SETUP</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>PROTECTED OPERATIONS ACCESS</span>
                    </>
                  )}
                </div>
                <h1 className="font-headline text-headline-md text-light-on-surface">
                  {isFirstRunSetup
                    ? 'Create Admin Account'
                    : 'Administrator Sign In'}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {isFirstRunSetup
                    ? 'Register the primary administrator account to manage hardware SKUs, customer quotes, and B2B dealers.'
                    : isPasscodeMode
                    ? 'Enter your administrator passcode to open the operations console.'
                    : 'Sign in with your administrator email and password to manage operations.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
                {isFirstRunSetup && (
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Full Name
                    </span>
                    <input
                      required
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Vishant Sharma"
                      className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2.5 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                )}

                {!isPasscodeMode && (
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Admin Email
                    </span>
                    <input
                      required
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@deltahardware.in"
                      className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2.5 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                )}

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">
                    {isPasscodeMode ? 'Admin Passcode' : 'Password'}
                  </span>
                  <input
                    required
                    type="password"
                    minLength={isFirstRunSetup ? 8 : 1}
                    autoComplete={
                      isFirstRunSetup ? 'new-password' : 'current-password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      isFirstRunSetup
                        ? 'Minimum 8 characters'
                        : isPasscodeMode
                        ? 'Enter admin passcode'
                        : 'Enter password'
                    }
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2.5 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                {isFirstRunSetup && (
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Confirm Password
                    </span>
                    <input
                      required
                      type="password"
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2.5 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                )}

                {error && (
                  <p
                    role="alert"
                    className="rounded-md bg-light-error-container text-light-on-error-container px-gutter-md py-2.5 font-body text-body-md"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 transition-transform disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <span>
                    {submitting
                      ? isFirstRunSetup
                        ? 'Creating Account...'
                        : 'Signing In...'
                      : isFirstRunSetup
                      ? 'Create Admin & Continue'
                      : 'Sign In to Console'}
                  </span>
                </button>
              </form>
            </>
          )}

          <div className="pt-gutter-md border-t border-light-outline-variant flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Return to Storefront</span>
            </Link>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              DELTAHARDWARE
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
