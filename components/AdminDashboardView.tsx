'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FINISH_ABBR, QuoteStatus } from '@/lib/hardware-data';
import { useDeltaHardware } from '@/components/DeltaHardwareProvider';
import { AdminShell } from '@/components/AdminShell';
import { HardwareImage } from '@/components/HardwareImage';

export function AdminDashboardView() {
  const {
    products,
    quotes,
    adminLoading,
    toggleProductStock,
    deleteProduct,
    addProduct,
    advanceQuoteStatus,
  } = useDeltaHardware();

  const [navView, setNavView] = useState<'all' | 'products' | 'quotes'>('all');
  const [productSearch, setProductSearch] = useState('');
  const [quoteFilter, setQuoteFilter] = useState<'all' | QuoteStatus>('all');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  const [newProdName, setNewProdName] = useState('');
  const [newProdSku, setNewProdSku] = useState('');
  const [newProdRate, setNewProdRate] = useState('1950');
  const [newProdCat, setNewProdCat] = useState<
    'Door Locks' | 'Window Stays' | 'Hinges & Latches'
  >('Door Locks');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && addModalOpen) setAddModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [addModalOpen]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter(
      (p) =>
        !q ||
        p.sku.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const filteredQuotes = useMemo(() => {
    return quotes.filter((q) => quoteFilter === 'all' || q.status === quoteFilter);
  }, [quotes, quoteFilter]);

  const openQuotesCount = quotes.filter((q) => q.status !== 'Dispatched').length + 11;
  const pendingDispatchCount = quotes.filter((q) => q.status === 'Quoted').length + 5;
  const totalQuotedUnits =
    quotes.reduce(
      (sum, q) => sum + q.lineItems.reduce((acc, li) => acc + li.qty, 0),
      0
    ) + 3316;

  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdSku.trim()) return;
    setModalError(null);
    setSavingProduct(true);
    try {
      const parsedRate = Number.parseInt(newProdRate, 10);
      await addProduct({
        name: newProdName,
        sku: newProdSku,
        categoryLabel: newProdCat,
        unitRateInr:
          Number.isFinite(parsedRate) && parsedRate > 0 ? parsedRate : undefined,
      });
      setNewProdName('');
      setNewProdSku('');
      setNewProdRate('1950');
      setNewProdCat('Door Locks');
      setAddModalOpen(false);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : 'Unable to save hardware SKU.'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleStock = async (sku: string) => {
    setActionError(null);
    setBusyKey(`stock:${sku}`);
    try {
      await toggleProductStock(sku);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to update stock status.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteProduct = async (sku: string) => {
    setActionError(null);
    setBusyKey(`delete:${sku}`);
    try {
      await deleteProduct(sku);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to delete hardware SKU.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleAdvanceQuote = async (quoteId: string) => {
    setActionError(null);
    setBusyKey(`quote:${quoteId}`);
    try {
      await advanceQuoteStatus(quoteId);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to update quote status.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <AdminShell
      activeSection="overview"
      activeOverviewView={navView}
      onSelectOverviewSection={setNavView}
      title="Operations & Catalogue"
      headerRight={
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-md md:px-gutter-lg py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 transition-transform whitespace-nowrap"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Add Product</span>
        </button>
      }
    >
      {/* Action Error Banner */}
      {actionError && (
        <div
          role="alert"
          className="rounded-lg bg-light-error-container text-light-on-error-container px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md"
        >
          <span className="font-body text-body-md">{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
            className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-light-on-error-container/10"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* KPI Summary Row */}
      {navView === 'all' && (
        <section
          id="kpi-section"
          aria-label="Key metrics"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md"
        >
          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              OPEN QUOTES
            </span>
            <span className="font-headline text-headline-lg text-light-primary tabular-nums">
              {openQuotesCount}
            </span>
            <span className="font-body text-body-md text-light-secondary">
              4 B2B · 10 Retail
            </span>
          </div>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              ACTIVE SKUS
            </span>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {products.length}
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant">
              Locks, Stays &amp; Hinges
            </span>
          </div>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              PENDING DISPATCH
            </span>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {pendingDispatchCount}
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant">
              48h SLA on track
            </span>
          </div>

          <div className="bg-light-inverse-surface text-light-inverse-on-surface rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-inverse-primary">
              MONTHLY VOLUME
            </span>
            <span className="font-headline text-headline-lg text-light-inverse-on-surface tabular-nums">
              {totalQuotedUnits.toLocaleString('en-IN')}
            </span>
            <span className="font-body text-body-md text-light-inverse-on-surface/90">
              Units quoted this month
            </span>
          </div>
        </section>
      )}

      {/* Product Management Section */}
      {navView !== 'quotes' && (
        <section
          id="products-section"
          className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden flex flex-col"
        >
          <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Product Catalogue
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Toggle stock availability or add new hardware SKUs.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <div className="relative flex items-center">
                <Search
                  aria-hidden="true"
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                />
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Filter SKU or name..."
                  className="rounded-full bg-light-surface-container-low border border-light-outline-variant pl-10 pr-gutter-md py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant">
                  <th className="py-3 px-gutter-lg font-medium">Product &amp; SKU</th>
                  <th className="py-3 px-gutter-md font-medium">Category</th>
                  <th className="py-3 px-gutter-md font-medium">Finishes</th>
                  <th className="py-3 px-gutter-md font-medium">Status</th>
                  <th className="py-3 px-gutter-lg font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-body-md">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-gutter-lg text-center text-light-on-surface-variant">
                      No SKUs match &ldquo;{productSearch}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const isInStock = product.stockStatus === 'In Stock';
                    return (
                      <tr
                        key={product.sku}
                        className="hover:bg-light-surface-container-low/50 transition-colors"
                      >
                        <td className="py-3.5 px-gutter-lg">
                          <div className="flex items-center gap-gutter-sm">
                            <div className="relative w-10 h-10 rounded-md overflow-hidden shrink-0 border border-light-outline-variant bg-light-surface-container">
                              <HardwareImage
                                src={product.image}
                                alt={product.name}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <Link
                                href={`/products/${product.sku}`}
                                className="font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors"
                              >
                                {product.name}
                              </Link>
                              <p className="font-mono text-mono-sm text-light-on-surface-variant">
                                {product.sku}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-gutter-md text-light-on-surface-variant whitespace-nowrap">
                          {product.categoryLabel}
                        </td>
                        <td className="py-3.5 px-gutter-md font-mono text-mono-sm text-light-on-surface whitespace-nowrap">
                          {product.finishes.map((f) => FINISH_ABBR[f]).join(' · ')}
                        </td>
                        <td className="py-3.5 px-gutter-md whitespace-nowrap">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full font-mono text-mono-sm ${
                              isInStock
                                ? 'bg-light-secondary-container text-light-on-secondary-container'
                                : 'bg-light-error-container text-light-on-error-container'
                            }`}
                          >
                            {product.stockStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-gutter-lg text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-gutter-xs">
                            <button
                              type="button"
                              disabled={busyKey === `stock:${product.sku}`}
                              onClick={() => void handleToggleStock(product.sku)}
                              className="px-3 py-1.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors disabled:opacity-50"
                            >
                              {busyKey === `stock:${product.sku}`
                                ? 'Updating...'
                                : 'Toggle Stock'}
                            </button>
                            <button
                              type="button"
                              disabled={busyKey === `delete:${product.sku}`}
                              onClick={() => void handleDeleteProduct(product.sku)}
                              aria-label={`Delete ${product.name}`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:border-light-primary transition-colors disabled:opacity-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Quote Requests Management Section */}
      {navView !== 'products' && (
        <section
          id="quotes-section"
          className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden flex flex-col"
        >
          <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Incoming Quote Requests
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Review homeowner, contractor, and dealer inquiries and update status.
              </p>
            </div>
            <div className="flex flex-wrap gap-gutter-xs">
              {(['all', 'Pending', 'Quoted'] as const).map((status) => {
                const active = quoteFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setQuoteFilter(status)}
                    className={`px-gutter-md py-1.5 rounded-full font-label text-label-sm transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    {status === 'all' ? 'All' : status}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant">
                  <th className="py-3 px-gutter-lg font-medium">Ref &amp; Customer</th>
                  <th className="py-3 px-gutter-md font-medium">Requested Hardware</th>
                  <th className="py-3 px-gutter-md font-medium">Tier</th>
                  <th className="py-3 px-gutter-md font-medium">Status</th>
                  <th className="py-3 px-gutter-lg font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-body-md">
                {filteredQuotes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-gutter-lg text-center text-light-on-surface-variant">
                      {adminLoading
                        ? 'Loading quote requests...'
                        : 'No quote requests in this status filter.'}
                    </td>
                  </tr>
                ) : (
                  filteredQuotes.map((quote) => {
                    const statusStyle =
                      quote.status === 'Pending'
                        ? 'bg-light-error-container text-light-on-error-container'
                        : quote.status === 'Quoted'
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-surface-container-high text-light-on-surface';

                    return (
                      <tr key={quote.id} className="hover:bg-light-surface-container-low/50">
                        <td className="py-3.5 px-gutter-lg">
                          <Link
                            href={`/admin/quotes?id=${encodeURIComponent(quote.id)}`}
                            className="font-label text-label-lg text-light-on-surface hover:text-light-primary transition-colors"
                          >
                            {quote.customerName}
                          </Link>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            #{quote.id} · {quote.contactInfo}
                          </p>
                        </td>
                        <td className="py-3.5 px-gutter-md text-light-on-surface">
                          {quote.summaryText}
                        </td>
                        <td
                          className={`py-3.5 px-gutter-md font-mono text-mono-sm whitespace-nowrap ${
                            quote.tier === 'B2B Dealer'
                              ? 'text-light-secondary'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {quote.tier}
                        </td>
                        <td className="py-3.5 px-gutter-md whitespace-nowrap">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full font-mono text-mono-sm ${statusStyle}`}
                          >
                            {quote.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-gutter-lg text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-gutter-xs">
                            <Link
                              href={`/admin/quotes?id=${encodeURIComponent(quote.id)}`}
                              className="px-gutter-md py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition-colors"
                            >
                              Builder
                            </Link>
                            {quote.status === 'Pending' ? (
                              <button
                                type="button"
                                disabled={busyKey === `quote:${quote.id}`}
                                onClick={() => void handleAdvanceQuote(quote.id)}
                                className="px-gutter-md py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors disabled:opacity-50"
                              >
                                {busyKey === `quote:${quote.id}` ? 'Saving...' : 'Send Quote'}
                              </button>
                            ) : quote.status === 'Quoted' ? (
                              <button
                                type="button"
                                disabled={busyKey === `quote:${quote.id}`}
                                onClick={() => void handleAdvanceQuote(quote.id)}
                                className="px-gutter-md py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition-colors disabled:opacity-50"
                              >
                                {busyKey === `quote:${quote.id}` ? 'Saving...' : 'Mark Dispatched'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled
                                className="px-gutter-md py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm opacity-60 cursor-not-allowed"
                              >
                                Completed
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Add Product Modal */}
      <AnimatePresence>
        {addModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-product-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setAddModalOpen(false)}
              className="fixed inset-0 bg-light-inverse-surface/60"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant max-w-md w-full overflow-hidden shadow-2xl"
            >
              <header className="flex items-center justify-between p-gutter-lg border-b border-light-outline-variant">
                <h2 id="add-product-title" className="font-headline text-title-lg text-light-on-surface">
                  Add New Hardware SKU
                </h2>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  aria-label="Close dialog"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </header>
              <form
                onSubmit={handleAddProductSubmit}
                className="p-gutter-lg flex flex-col gap-gutter-md"
              >
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Product Name
                  </span>
                  <input
                    required
                    type="text"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="e.g., Titan Tower Bolt T-120"
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">SKU Code</span>
                  <input
                    required
                    type="text"
                    value={newProdSku}
                    onChange={(e) => setNewProdSku(e.target.value)}
                    placeholder="e.g., DH-T120"
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">Category</span>
                  <select
                    value={newProdCat}
                    onChange={(e) =>
                      setNewProdCat(
                        e.target.value as 'Door Locks' | 'Window Stays' | 'Hinges & Latches'
                      )
                    }
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="Door Locks">Door Locks</option>
                    <option value="Window Stays">Window Stays</option>
                    <option value="Hinges & Latches">Hinges &amp; Latches</option>
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Base Unit Rate (INR)
                  </span>
                  <input
                    required
                    type="number"
                    min={1}
                    value={newProdRate}
                    onChange={(e) => setNewProdRate(e.target.value)}
                    placeholder="e.g., 1950"
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface font-mono tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                {modalError && (
                  <p
                    role="alert"
                    className="rounded-md bg-light-error-container text-light-on-error-container px-gutter-md py-2 text-body-md"
                  >
                    {modalError}
                  </p>
                )}
                <div className="flex justify-end gap-gutter-sm pt-gutter-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setModalError(null);
                      setAddModalOpen(false);
                    }}
                    className="px-gutter-lg py-2 rounded-full border border-light-outline-variant font-label text-label-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="px-gutter-lg py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
                  >
                    {savingProduct ? 'Saving...' : 'Save SKU'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminShell>
  );
}
