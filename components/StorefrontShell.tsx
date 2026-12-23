'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, Mail, Menu, Phone, X } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig, useScroll, useSpring } from 'motion/react';
import {
  BRAND_IMAGES,
  buildEmailHref,
  buildPhoneHref,
} from '@/lib/hardware-data';
import { useDeltaHardware } from '@/components/DeltaHardwareProvider';
import { HardwareImage } from '@/components/HardwareImage';

interface StorefrontShellProps {
  activePage?: 'home' | 'products' | 'catalogue' | 'about';
  children: React.ReactNode;
}

export function StorefrontShell({
  activePage = 'home',
  children,
}: StorefrontShellProps) {
  const {
    contactSettings,
    trayItems,
    isQuoteModalOpen,
    openQuoteModal,
    closeQuoteModal,
    removeFromTray,
    submitTrayQuote,
  } = useDeltaHardware();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [nameOrFirm, setNameOrFirm] = useState('');
  const [contact, setContact] = useState('');
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [submittedQuoteId, setSubmittedQuoteId] = useState<string | null>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isQuoteModalOpen) closeQuoteModal();
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isQuoteModalOpen, mobileMenuOpen, closeQuoteModal]);

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameOrFirm.trim() || !contact.trim()) return;
    setQuoteError(null);
    setSubmittingQuote(true);
    try {
      const refId = await submitTrayQuote(nameOrFirm, contact);
      setSubmittedQuoteId(refId);
      setNameOrFirm('');
      setContact('');
    } catch (err) {
      setQuoteError(
        err instanceof Error ? err.message : 'Unable to submit quote request.'
      );
    } finally {
      setSubmittingQuote(false);
    }
  };

  const handleCloseQuoteModal = () => {
    setSubmittedQuoteId(null);
    setQuoteError(null);
    closeQuoteModal();
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen flex flex-col">
      {/* Sticky Architectural Header */}
      <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-md border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-gutter-md">
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-gutter-sm group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-md min-w-0 shrink"
          >
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-sm overflow-hidden transition-transform duration-150 group-hover:scale-105">
              <HardwareImage
                src={BRAND_IMAGES.logoMark}
                alt="DELTAHARDWARE logo"
                fill
                sizes="40px"
                className="object-contain"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-title-md sm:text-title-lg tracking-tight text-light-on-surface whitespace-nowrap truncate">
                DELTAHARDWARE
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant hidden sm:inline whitespace-nowrap">
                LOCKS · WINDOW STAYS · HINGES
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-gutter-lg lg:gap-gutter-xl"
          >
            <Link
              href="/products"
              className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
                activePage === 'products'
                  ? 'text-light-primary'
                  : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              All Products
            </Link>
            <Link
              href="/catalogue"
              className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
                activePage === 'catalogue'
                  ? 'text-light-primary'
                  : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              Catalogue
            </Link>
            <Link
              href="/#exports"
              className="font-label text-label-lg text-light-on-surface hover:text-light-primary whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              Global Exports
            </Link>
            <Link
              href="/about"
              className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
                activePage === 'about'
                  ? 'text-light-primary'
                  : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              About Us
            </Link>
            <Link
              href="/#quote-desk"
              className="font-label text-label-lg text-light-on-surface hover:text-light-primary whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              Request Quote
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={openQuoteModal}
              aria-label={`Open quote tray (${trayItems.length} items)`}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-gutter-sm px-3 sm:px-gutter-md md:px-gutter-lg py-2 sm:py-2.5 min-h-[40px] rounded-full bg-light-primary text-light-on-primary font-label text-label-sm sm:text-label-lg transition-transform duration-150 hover:bg-light-primary-container active:scale-95 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Quote Tray</span>
              <motion.span
                key={trayItems.length}
                initial={{ scale: 0.72 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-surface-container-lowest text-light-primary font-mono text-mono-sm tabular-nums"
              >
                {trayItems.length}
              </motion.span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-150"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
        {/* Subtle Scroll Progress Hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress }}
          className="h-[2px] w-full bg-light-primary origin-left"
        />
      </header>

      <main id="top" className="flex-1">
        {children}
      </main>

      {/* Shared Footer */}
      <footer className="bg-light-inverse-surface text-light-inverse-on-surface py-gutter-xl border-t border-light-on-surface-variant/40">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <div className="relative w-8 h-8 rounded-sm overflow-hidden bg-light-surface-container-lowest p-0.5 shrink-0">
                <HardwareImage
                  src={BRAND_IMAGES.logoMark}
                  alt="DELTAHARDWARE logo"
                  fill
                  sizes="32px"
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-md">DELTAHARDWARE</span>
                <span className="font-mono text-mono-sm text-light-inverse-primary">
                  MADE IN INDIA · GLOBAL EXPORTS
                </span>
              </div>
            </div>

            <div className="w-full md:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-gutter-lg gap-y-3 text-body-md">
              <Link href="/products" className="hover:text-light-inverse-primary transition-colors py-1">
                All Products
              </Link>
              <Link href="/catalogue" className="hover:text-light-inverse-primary transition-colors py-1">
                Catalogue
              </Link>
              <Link href="/#exports" className="hover:text-light-inverse-primary transition-colors py-1">
                Global Exports
              </Link>
              <Link href="/about" className="hover:text-light-inverse-primary transition-colors py-1">
                Finish Lab
              </Link>
              <Link href="/admin" className="hover:text-light-inverse-primary transition-colors py-1">
                Admin Console
              </Link>
            </div>
          </div>

          <div className="pt-gutter-md border-t border-light-on-surface-variant/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-x-gutter-lg gap-y-2 text-body-md">
              <a
                href={buildEmailHref(contactSettings.email)}
                className="inline-flex items-center gap-2 text-light-inverse-on-surface/90 hover:text-light-inverse-primary transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0 text-light-inverse-primary" aria-hidden="true" />
                <span>{contactSettings.email}</span>
              </a>
              <a
                href={buildPhoneHref(contactSettings.phone)}
                className="inline-flex items-center gap-2 text-light-inverse-on-surface/90 hover:text-light-inverse-primary transition-colors"
              >
                <Phone className="w-4 h-4 shrink-0 text-light-inverse-primary" aria-hidden="true" />
                <span className="tabular-nums">{contactSettings.phone}</span>
              </a>
            </div>
            <p className="font-mono text-mono-sm text-light-inverse-on-surface/90">
              Designed by <span className="text-light-inverse-primary">GTS — Ganesh Tech Solution</span>
            </p>
          </div>
          <p className="font-body text-body-md text-light-inverse-on-surface/75 -mt-gutter-sm">
            Architectural Locks, Window Stays &amp; Hinges · Exporting Worldwide from India
          </p>
        </div>
      </footer>

      {/* Quote Tray Modal */}
      <AnimatePresence>
        {isQuoteModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quote-modal-title"
            aria-describedby="quote-modal-desc"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={handleCloseQuoteModal}
              className="fixed inset-0 bg-light-inverse-surface/60"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant max-w-lg w-full max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl"
            >
              <header className="flex items-start justify-between gap-gutter-md p-gutter-md sm:p-gutter-lg border-b border-light-outline-variant shrink-0">
                <div>
                  <h2 id="quote-modal-title" className="font-headline text-title-lg text-light-on-surface">
                    Your Quote Tray
                  </h2>
                  <p id="quote-modal-desc" className="text-body-md text-light-on-surface-variant mt-1">
                    Review selected hardware items and send for pricing.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCloseQuoteModal}
                  aria-label="Close dialog"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </header>

              <div className="p-gutter-lg flex flex-col gap-gutter-md max-h-[60vh] overflow-y-auto">
                <div className="flex flex-col gap-gutter-sm">
                  {trayItems.length === 0 ? (
                    <p className="text-body-md text-light-on-surface-variant">
                      Your quote tray is empty. Add locks or window stays from the catalogue.
                    </p>
                  ) : (
                    trayItems.map((item, idx) => (
                      <div
                        key={`${item.sku}-${item.finish}-${idx}`}
                        className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant"
                      >
                        <div>
                          <p className="font-label text-label-lg text-light-on-surface">{item.name}</p>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            {item.sku} · {item.finish} · Qty: {item.qty}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromTray(idx)}
                          aria-label={`Remove ${item.name}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-light-surface-container-high text-light-on-surface transition-colors"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <form
                  id="modal-quote-form"
                  onSubmit={handleModalSubmit}
                  className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant"
                >
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Your Name / Firm
                    </span>
                    <input
                      required
                      type="text"
                      value={nameOrFirm}
                      onChange={(e) => setNameOrFirm(e.target.value)}
                      placeholder="Enter your name or company"
                      className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Email or WhatsApp Number
                    </span>
                    <input
                      required
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="orders@firm.in or +91 98XXX XXXXX"
                      className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                  {quoteError && (
                    <p
                      className="font-body text-body-md text-light-on-error-container bg-light-error-container rounded-md px-gutter-md py-2"
                      role="alert"
                    >
                      {quoteError}
                    </p>
                  )}
                  {submittedQuoteId && (
                    <p className="font-label text-label-lg text-light-secondary" role="status">
                      Quote request sent! Reference #{submittedQuoteId}.
                    </p>
                  )}
                </form>
              </div>

              <footer className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-gutter-sm px-gutter-md sm:px-gutter-lg py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant shrink-0">
                <button
                  type="button"
                  onClick={handleCloseQuoteModal}
                  className="w-full sm:w-auto px-gutter-lg py-2.5 min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors"
                >
                  Close
                </button>
                <button
                  type="submit"
                  form="modal-quote-form"
                  disabled={submittingQuote}
                  className="w-full sm:w-auto px-gutter-lg py-2.5 min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors disabled:opacity-60"
                >
                  {submittingQuote ? 'Sending...' : 'Send Quote Request'}
                </button>
              </footer>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-drawer-title"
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
              className="relative z-10 rounded-l-xl bg-light-surface-container-lowest text-light-on-surface border-l border-light-outline-variant max-w-xs w-[85vw] h-full flex flex-col justify-between shadow-2xl overflow-y-auto"
            >
              <div>
                <header className="flex items-center justify-between p-gutter-md sm:p-gutter-lg border-b border-light-outline-variant">
                  <h2 id="mobile-drawer-title" className="font-headline text-title-lg">
                    DELTAHARDWARE
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </header>
                <nav aria-label="Mobile" className="p-gutter-md sm:p-gutter-lg flex flex-col gap-1">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`font-label text-label-lg min-h-[48px] flex items-center border-b border-light-outline-variant ${
                      activePage === 'home' ? 'text-light-primary' : 'text-light-on-surface'
                    }`}
                  >
                    Home
                  </Link>
                  <Link
                    href="/products"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`font-label text-label-lg min-h-[48px] flex items-center border-b border-light-outline-variant ${
                      activePage === 'products' ? 'text-light-primary' : 'text-light-on-surface'
                    }`}
                  >
                    All Products
                  </Link>
                  <Link
                    href="/catalogue"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`font-label text-label-lg min-h-[48px] flex items-center border-b border-light-outline-variant ${
                      activePage === 'catalogue' ? 'text-light-primary' : 'text-light-on-surface'
                    }`}
                  >
                    Catalogue
                  </Link>
                  <Link
                    href="/#exports"
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-label text-label-lg text-light-on-surface min-h-[48px] flex items-center border-b border-light-outline-variant"
                  >
                    Global Exports
                  </Link>
                  <Link
                    href="/about"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`font-label text-label-lg min-h-[48px] flex items-center border-b border-light-outline-variant ${
                      activePage === 'about' ? 'text-light-primary' : 'text-light-on-surface'
                    }`}
                  >
                    About Us
                  </Link>
                  <Link
                    href="/#quote-desk"
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-label text-label-lg text-light-on-surface min-h-[48px] flex items-center"
                  >
                    Request Quote
                  </Link>
                </nav>
              </div>
              <div className="p-gutter-md sm:p-gutter-lg border-t border-light-outline-variant bg-light-surface-container-low">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openQuoteModal();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-3 min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
                >
                  <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Open Quote Tray ({trayItems.length})</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}
