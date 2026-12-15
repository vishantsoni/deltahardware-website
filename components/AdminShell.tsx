'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Store,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_IMAGES } from '@/lib/hardware-data';
import { useDeltaHardware } from '@/components/DeltaHardwareProvider';
import { AdminAuthGate } from '@/components/AdminAuthGate';
import { HardwareImage } from '@/components/HardwareImage';

export type AdminNavSection = 'overview' | 'products' | 'quotes-builder' | 'dealers';

interface AdminShellProps {
  activeSection: AdminNavSection;
  onSelectOverviewSection?: (section: 'all' | 'products' | 'quotes') => void;
  activeOverviewView?: 'all' | 'products' | 'quotes';
  title: string;
  backHref?: string;
  backLabel?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export function AdminShell({
  activeSection,
  onSelectOverviewSection,
  activeOverviewView = 'all',
  title,
  backHref,
  backLabel = 'Back',
  headerRight,
  children,
}: AdminShellProps) {
  const { adminToken, adminUser, logoutAdmin } = useDeltaHardware();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  if (!adminToken) {
    return <AdminAuthGate />;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Persistent Admin Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 bg-light-inverse-surface text-light-inverse-on-surface p-gutter-lg justify-between min-h-screen">
        <div className="flex flex-col gap-gutter-xl">
          <Link href="/" className="flex items-center gap-gutter-sm">
            <div className="relative w-9 h-9 rounded-sm overflow-hidden shrink-0">
              <HardwareImage
                src={BRAND_IMAGES.logoMark}
                alt="DELTAHARDWARE logo"
                fill
                sizes="36px"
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
          </Link>

          <nav aria-label="Admin navigation" className="flex flex-col gap-gutter-xs">
            {onSelectOverviewSection ? (
              <>
                <button
                  type="button"
                  aria-pressed={activeOverviewView === 'all'}
                  onClick={() => onSelectOverviewSection('all')}
                  className={`flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-md font-label text-label-lg text-left transition-colors ${
                    activeOverviewView === 'all'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-inverse-on-surface hover:bg-light-on-surface-variant'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Overview</span>
                </button>
                <button
                  type="button"
                  aria-pressed={activeOverviewView === 'products'}
                  onClick={() => onSelectOverviewSection('products')}
                  className={`flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-md font-label text-label-lg text-left transition-colors ${
                    activeOverviewView === 'products'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-inverse-on-surface hover:bg-light-on-surface-variant'
                  }`}
                >
                  <Package className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Products</span>
                </button>
                <button
                  type="button"
                  aria-pressed={activeOverviewView === 'quotes'}
                  onClick={() => onSelectOverviewSection('quotes')}
                  className={`flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-md font-label text-label-lg text-left transition-colors ${
                    activeOverviewView === 'quotes'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-inverse-on-surface hover:bg-light-on-surface-variant'
                  }`}
                >
                  <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Quote Requests</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/admin"
                  className={`flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-md font-label text-label-lg transition-colors ${
                    activeSection === 'overview'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-inverse-on-surface hover:bg-light-on-surface-variant'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Overview</span>
                </Link>
                <Link
                  href="/admin#products-section"
                  className={`flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-md font-label text-label-lg transition-colors ${
                    activeSection === 'products'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-inverse-on-surface hover:bg-light-on-surface-variant'
                  }`}
                >
                  <Package className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Products</span>
                </Link>
              </>
            )}

            <Link
              href="/admin/quotes"
              aria-current={activeSection === 'quotes-builder' ? 'page' : undefined}
              className={`flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-md font-label text-label-lg transition-colors ${
                activeSection === 'quotes-builder'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-inverse-on-surface hover:bg-light-on-surface-variant'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Quote Builder</span>
            </Link>

            <Link
              href="/admin/dealers"
              aria-current={activeSection === 'dealers' ? 'page' : undefined}
              className={`flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-md font-label text-label-lg transition-colors ${
                activeSection === 'dealers'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-inverse-on-surface hover:bg-light-on-surface-variant'
              }`}
            >
              <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Dealers</span>
            </Link>
          </nav>
        </div>

        <div className="pt-gutter-md border-t border-light-on-surface-variant flex flex-col gap-gutter-sm">
          {adminUser && (
            <div className="flex flex-col pb-gutter-xs border-b border-light-on-surface-variant/60">
              <span className="font-label text-label-sm text-light-inverse-on-surface truncate">
                {adminUser.name}
              </span>
              <span className="font-mono text-mono-sm text-light-inverse-on-surface/75 truncate">
                {adminUser.email}
              </span>
            </div>
          )}
          <Link
            href="/"
            className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-inverse-on-surface hover:text-light-inverse-primary transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>View Live Website</span>
          </Link>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-inverse-primary hover:text-light-inverse-on-surface transition-colors text-left"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div id="top" className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-gutter-md md:px-gutter-xl h-16 md:h-20 flex items-center justify-between gap-gutter-sm md:gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            {backHref && (
              <Link
                href={backHref}
                className="shrink-0 inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant hover:text-light-primary transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{backLabel}</span>
              </Link>
            )}
            <h1 className="font-headline text-title-md md:text-headline-md text-light-on-surface truncate">
              {title}
            </h1>
          </div>

          {headerRight && (
            <div className="flex items-center gap-gutter-xs md:gap-gutter-sm shrink-0">
              {headerRight}
            </div>
          )}
        </header>

        <main className="flex-1 p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-xl max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Admin Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-admin-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-light-inverse-surface/60"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 rounded-l-xl bg-light-inverse-surface text-light-inverse-on-surface max-w-xs w-full h-full flex flex-col shadow-2xl"
            >
              <header className="flex items-center justify-between p-gutter-lg border-b border-light-on-surface-variant">
                <h2 id="mobile-admin-title" className="font-headline text-title-lg">
                  DELTA ADMIN
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-on-surface-variant text-light-inverse-on-surface"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </header>
              <nav className="p-gutter-lg flex flex-col gap-gutter-sm">
                <Link
                  href="/admin"
                  onClick={() => {
                    onSelectOverviewSection?.('all');
                    setMobileMenuOpen(false);
                  }}
                  className="py-2 font-label text-label-lg border-b border-light-on-surface-variant"
                >
                  Overview
                </Link>
                <Link
                  href="/admin#products-section"
                  onClick={() => {
                    onSelectOverviewSection?.('products');
                    setMobileMenuOpen(false);
                  }}
                  className="py-2 font-label text-label-lg border-b border-light-on-surface-variant"
                >
                  Products
                </Link>
                <Link
                  href="/admin/quotes"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 font-label text-label-lg border-b border-light-on-surface-variant"
                >
                  Quote Builder
                </Link>
                <Link
                  href="/admin/dealers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 font-label text-label-lg border-b border-light-on-surface-variant"
                >
                  Dealers
                </Link>
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 font-label text-label-lg border-b border-light-on-surface-variant"
                >
                  View Live Website
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logoutAdmin();
                  }}
                  className="py-2 font-label text-label-lg text-light-inverse-primary text-left inline-flex items-center gap-gutter-xs"
                >
                  <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </nav>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
