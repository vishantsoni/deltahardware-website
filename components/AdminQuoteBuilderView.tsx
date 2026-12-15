'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Save, Send, Trash2 } from 'lucide-react';
import { formatINR, QuoteLineItem } from '@/lib/hardware-data';
import { useDeltaHardware } from '@/components/DeltaHardwareProvider';
import { AdminShell } from '@/components/AdminShell';
import { HardwareImage } from '@/components/HardwareImage';

interface AdminQuoteBuilderViewProps {
  initialQuoteId?: string;
}

interface QuoteDraft {
  lineItems: QuoteLineItem[];
  notes: string;
}

export function AdminQuoteBuilderView({ initialQuoteId }: AdminQuoteBuilderViewProps) {
  const { quotes, products, adminLoading, updateQuoteDetails } = useDeltaHardware();

  const [selectedQuoteId, setSelectedQuoteId] = useState<string>(
    initialQuoteId || 'DH-904'
  );
  const [drafts, setDrafts] = useState<Record<string, QuoteDraft>>({});
  const [sentQuoteId, setSentQuoteId] = useState<string | null>(null);
  const [savedQuoteId, setSavedQuoteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [skuToAdd, setSkuToAdd] = useState<string>(products[0]?.sku ?? 'DH-M90');

  const activeQuote = useMemo(() => {
    if (quotes.length === 0) return null;
    return (
      quotes.find((q) => q.id.toUpperCase() === selectedQuoteId.toUpperCase()) ??
      quotes[0]
    );
  }, [quotes, selectedQuoteId]);

  const activeDraft = activeQuote ? drafts[activeQuote.id] : undefined;
  const lineItems = useMemo(
    () => activeDraft?.lineItems ?? activeQuote?.lineItems ?? [],
    [activeDraft, activeQuote]
  );
  const notes = activeDraft?.notes ?? activeQuote?.notes ?? '';
  const hasUnsavedChanges = Boolean(activeDraft);

  const subtotal = useMemo(
    () => lineItems.reduce((sum, item) => sum + item.qty * item.unitRate, 0),
    [lineItems]
  );
  const gst = subtotal * 0.18;
  const grandTotal = subtotal + gst;

  if (!activeQuote) {
    return (
      <AdminShell
        activeSection="quotes-builder"
        title="Quote Builder"
        backHref="/admin"
        backLabel="Back"
      >
        <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl text-center">
          <p className="font-body text-body-lg text-light-on-surface-variant">
            {adminLoading
              ? 'Loading quote requests...'
              : 'No quote requests available yet.'}
          </p>
        </div>
      </AdminShell>
    );
  }

  const updateLocalDraft = (next: QuoteDraft) => {
    setError(null);
    setSavedQuoteId(null);
    setDrafts((prev) => ({
      ...prev,
      [activeQuote.id]: next,
    }));
  };

  const clearLocalDraft = (quoteId: string) => {
    setDrafts((prev) => {
      const copy = { ...prev };
      delete copy[quoteId];
      return copy;
    });
  };

  const handleQtyChange = (index: number, nextQty: number) => {
    const safeQty = Math.max(1, Number.isFinite(nextQty) ? nextQty : 1);
    const updated = lineItems.map((item, idx) =>
      idx === index ? { ...item, qty: safeQty } : item
    );
    updateLocalDraft({ lineItems: updated, notes });
  };

  const handleRateChange = (index: number, nextRate: number) => {
    const safeRate = Math.max(1, Number.isFinite(nextRate) ? nextRate : 1);
    const updated = lineItems.map((item, idx) =>
      idx === index ? { ...item, unitRate: safeRate } : item
    );
    updateLocalDraft({ lineItems: updated, notes });
  };

  const handleRemoveLine = (index: number) => {
    const updated = lineItems.filter((_, idx) => idx !== index);
    updateLocalDraft({ lineItems: updated, notes });
  };

  const handleAddLineItem = () => {
    const prod = products.find((p) => p.sku === skuToAdd) ?? products[0];
    if (!prod) return;
    const updated: QuoteLineItem[] = [
      ...lineItems,
      {
        sku: prod.sku,
        name: prod.name,
        specLabel: `${prod.sku} · ${prod.sizes[0] ?? 'Standard'}`,
        finish: prod.defaultFinish,
        qty: 10,
        unitRate: prod.unitRateInr,
        image: prod.image,
      },
    ];
    updateLocalDraft({ lineItems: updated, notes });
  };

  const handleNotesChange = (nextNotes: string) => {
    updateLocalDraft({ lineItems, notes: nextNotes });
  };

  const handleSaveDraft = async () => {
    setError(null);
    setSaving(true);
    try {
      await updateQuoteDetails(activeQuote.id, { notes, lineItems });
      clearLocalDraft(activeQuote.id);
      setSavedQuoteId(activeQuote.id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save quote changes.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSendOfficialQuote = async () => {
    setError(null);
    setSaving(true);
    try {
      await updateQuoteDetails(activeQuote.id, {
        status: 'Quoted',
        notes,
        lineItems,
      });
      clearLocalDraft(activeQuote.id);
      setSentQuoteId(activeQuote.id);
      setSavedQuoteId(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to send official quote.'
      );
    } finally {
      setSaving(false);
    }
  };

  const quoteSentBanner = sentQuoteId === activeQuote.id;
  const quoteSavedBanner = savedQuoteId === activeQuote.id;

  const statusBadgeText =
    activeQuote.status === 'Pending'
      ? 'PENDING REVIEW'
      : activeQuote.status.toUpperCase();

  const statusBadgeClasses =
    activeQuote.status === 'Pending'
      ? 'bg-light-error-container text-light-on-error-container'
      : 'bg-light-secondary-container text-light-on-secondary-container';

  return (
    <AdminShell
      activeSection="quotes-builder"
      title={`Quote #${activeQuote.id}`}
      backHref="/admin"
      backLabel="Back"
      headerRight={
        <>
          <select
            aria-label="Select quote request"
            value={activeQuote.id}
            onChange={(e) => {
              setSelectedQuoteId(e.target.value);
              setSentQuoteId(null);
              setSavedQuoteId(null);
              setError(null);
            }}
            className="hidden md:block rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-1.5 font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
          >
            {quotes.map((q) => (
              <option key={q.id} value={q.id}>
                #{q.id} · {q.customerName}
              </option>
            ))}
          </select>
          <span
            className={`hidden sm:inline-flex px-gutter-md py-1.5 rounded-full font-mono text-mono-sm whitespace-nowrap ${statusBadgeClasses}`}
          >
            {statusBadgeText}
          </span>
          {hasUnsavedChanges && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveDraft()}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition-colors whitespace-nowrap disabled:opacity-60"
            >
              <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Save Draft</span>
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSendOfficialQuote()}
            className="inline-flex items-center gap-gutter-xs px-gutter-md md:px-gutter-lg py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 transition-transform whitespace-nowrap disabled:opacity-60"
          >
            <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Send Quote'}</span>
          </button>
        </>
      }
    >
      {error && (
        <div
          role="alert"
          className="rounded-lg bg-light-error-container text-light-on-error-container px-gutter-lg py-gutter-md font-body text-body-md"
        >
          {error}
        </div>
      )}

      {/* Customer & Project Info Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            CUSTOMER / FIRM
          </span>
          <p className="font-headline text-title-lg text-light-on-surface">
            {activeQuote.customerName}
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {activeQuote.contactName} · {activeQuote.contactInfo}
          </p>
        </div>

        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            ACCOUNT TIER
          </span>
          <p className="font-headline text-title-lg text-light-secondary">
            {activeQuote.tierDetail}
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {activeQuote.gstin ? `GSTIN: ${activeQuote.gstin}` : 'Standard Tax Invoice'}
          </p>
        </div>

        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            DELIVERY TARGET
          </span>
          <p className="font-headline text-title-lg text-light-on-surface">
            {activeQuote.deliveryTarget}
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {activeQuote.deliveryEta}
          </p>
        </div>
      </section>

      {/* Line Items Pricing Table */}
      <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden flex flex-col">
        <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Itemized Quote Pricing
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Adjust unit prices or quantities below; GST (18%) and totals recalculate live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs">
            <select
              aria-label="Add hardware SKU to quote"
              value={skuToAdd}
              onChange={(e) => setSkuToAdd(e.target.value)}
              className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-1.5 font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
            >
              {products.map((p) => (
                <option key={p.sku} value={p.sku}>
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddLineItem}
              className="inline-flex items-center gap-1 px-gutter-md py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Line</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant">
                <th className="py-3 px-gutter-lg font-medium">Hardware Model</th>
                <th className="py-3 px-gutter-md font-medium">Finish</th>
                <th className="py-3 px-gutter-md font-medium">Qty</th>
                <th className="py-3 px-gutter-md font-medium">Unit Rate (INR)</th>
                <th className="py-3 px-gutter-lg font-medium text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-body-md">
              {lineItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 px-gutter-lg text-center text-light-on-surface-variant"
                  >
                    No line items yet. Select a hardware SKU above to add to this quote.
                  </td>
                </tr>
              ) : (
                lineItems.map((item, idx) => {
                  const lineTotal = item.qty * item.unitRate;
                  return (
                    <tr key={`${item.sku}-${idx}`}>
                      <td className="py-4 px-gutter-lg">
                        <div className="flex items-center gap-gutter-sm">
                          <div className="relative w-10 h-10 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container shrink-0">
                            <HardwareImage
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-label text-label-lg text-light-on-surface">
                              {item.name}
                            </p>
                            <p className="font-mono text-mono-sm text-light-on-surface-variant">
                              {item.specLabel}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-gutter-md font-mono text-mono-sm text-light-on-surface whitespace-nowrap">
                        {item.finish}
                      </td>
                      <td className="py-4 px-gutter-md">
                        <input
                          type="number"
                          min={1}
                          aria-label={`Quantity for ${item.name}`}
                          value={item.qty}
                          onChange={(e) => handleQtyChange(idx, parseInt(e.target.value, 10))}
                          className="w-20 rounded-md border border-light-outline-variant px-2.5 py-1.5 font-mono text-mono-sm tabular-nums bg-light-surface-container-lowest focus:outline-none focus:border-light-primary"
                        />
                      </td>
                      <td className="py-4 px-gutter-md">
                        <input
                          type="number"
                          min={1}
                          aria-label={`Unit rate for ${item.name}`}
                          value={item.unitRate}
                          onChange={(e) => handleRateChange(idx, parseInt(e.target.value, 10))}
                          className="w-24 rounded-md border border-light-outline-variant px-2.5 py-1.5 font-mono text-mono-sm tabular-nums bg-light-surface-container-lowest focus:outline-none focus:border-light-primary"
                        />
                      </td>
                      <td className="py-4 px-gutter-lg text-right font-mono text-title-md text-light-on-surface tabular-nums whitespace-nowrap">
                        <div className="inline-flex items-center gap-gutter-sm">
                          <span>{formatINR(lineTotal)}</span>
                          {lineItems.length > 1 && (
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => handleRemoveLine(idx)}
                              className="p-1.5 rounded-full text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container transition-colors"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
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

        {/* Totals & Dispatch Notes */}
        <div className="p-gutter-lg bg-light-surface-container-low border-t border-light-outline-variant grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-7 flex flex-col gap-gutter-xs">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface">
                Dispatch &amp; Packaging Notes
              </span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => handleNotesChange(e.target.value)}
                className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            {quoteSentBanner && (
              <p className="font-label text-label-lg text-light-secondary mt-2" role="status">
                Official quote saved and sent to {activeQuote.customerName} ({activeQuote.contactInfo}).
              </p>
            )}
            {quoteSavedBanner && !quoteSentBanner && (
              <p className="font-label text-label-sm text-light-secondary mt-2" role="status">
                Draft changes saved for Quote #{activeQuote.id}.
              </p>
            )}
          </div>

          <div className="lg:col-span-5 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex justify-between text-body-md text-light-on-surface-variant">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums text-light-on-surface">
                {formatINR(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-body-md text-light-on-surface-variant">
              <span>GST (18%)</span>
              <span className="font-mono tabular-nums text-light-on-surface">
                {formatINR(gst)}
              </span>
            </div>
            <div className="pt-gutter-sm border-t border-light-outline-variant flex justify-between items-baseline">
              <span className="font-headline text-title-lg text-light-on-surface">Grand Total</span>
              <span className="font-headline text-headline-md text-light-primary tabular-nums">
                {formatINR(grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </section>
    </AdminShell>
  );
}
