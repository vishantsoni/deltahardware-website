'use client';

import React, { useMemo, useState } from 'react';
import { Globe, Plus, Save, Send, Trash2 } from 'lucide-react';
import {
  CURRENCY_OPTIONS,
  formatCurrencyAmount,
  formatINR,
  QuoteCurrencyCode,
  QuoteLineItem,
} from '@/lib/hardware-data';
import { useDeltaHardware } from '@/components/DeltaHardwareProvider';
import { AdminShell } from '@/components/AdminShell';
import { HardwareImage } from '@/components/HardwareImage';

interface AdminQuoteBuilderViewProps {
  initialQuoteId?: string;
}

interface QuoteDraft {
  lineItems: QuoteLineItem[];
  notes: string;
  currency: QuoteCurrencyCode;
  exchangeRate: number;
  taxRate: number;
}

const CURRENCY_CODES: QuoteCurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP', 'AED'];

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
  const currency: QuoteCurrencyCode =
    activeDraft?.currency ?? activeQuote?.currency ?? 'INR';
  const exchangeRate: number =
    activeDraft?.exchangeRate ??
    activeQuote?.exchangeRate ??
    CURRENCY_OPTIONS[currency].defaultInrPerUnit;
  const taxRate: number =
    activeDraft?.taxRate ?? activeQuote?.taxRate ?? (currency === 'INR' ? 18 : 0);
  const hasUnsavedChanges = Boolean(activeDraft);

  const subtotalInr = useMemo(
    () => lineItems.reduce((sum, item) => sum + item.qty * item.unitRate, 0),
    [lineItems]
  );
  const taxAmountInr = subtotalInr * (taxRate / 100);
  const grandTotalInr = subtotalInr + taxAmountInr;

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

  const updateLocalDraft = (patch: Partial<QuoteDraft>) => {
    setError(null);
    setSavedQuoteId(null);
    setDrafts((prev) => ({
      ...prev,
      [activeQuote.id]: {
        lineItems,
        notes,
        currency,
        exchangeRate,
        taxRate,
        ...patch,
      },
    }));
  };

  const clearLocalDraft = (quoteId: string) => {
    setDrafts((prev) => {
      const copy = { ...prev };
      delete copy[quoteId];
      return copy;
    });
  };

  const handleCurrencyChange = (nextCurrency: QuoteCurrencyCode) => {
    const cfg = CURRENCY_OPTIONS[nextCurrency];
    const nextTax =
      nextCurrency === 'INR' && taxRate === 0
        ? 18
        : nextCurrency !== 'INR' && taxRate === 18
        ? 0
        : taxRate;
    updateLocalDraft({
      currency: nextCurrency,
      exchangeRate: cfg.defaultInrPerUnit,
      taxRate: nextTax,
    });
  };

  const handleExchangeRateChange = (rawVal: string) => {
    const parsed = Number.parseFloat(rawVal);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    updateLocalDraft({ exchangeRate: parsed });
  };

  const handleTaxRateChange = (rawVal: string) => {
    const parsed = Number.parseFloat(rawVal);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 50) return;
    updateLocalDraft({ taxRate: parsed });
  };

  const handleQtyChange = (index: number, nextQty: number) => {
    const safeQty = Math.max(1, Number.isFinite(nextQty) ? nextQty : 1);
    const updated = lineItems.map((item, idx) =>
      idx === index ? { ...item, qty: safeQty } : item
    );
    updateLocalDraft({ lineItems: updated });
  };

  const handleRateChange = (index: number, nextRate: number) => {
    const safeRate = Math.max(1, Number.isFinite(nextRate) ? nextRate : 1);
    const updated = lineItems.map((item, idx) =>
      idx === index ? { ...item, unitRate: safeRate } : item
    );
    updateLocalDraft({ lineItems: updated });
  };

  const handleRemoveLine = (index: number) => {
    const updated = lineItems.filter((_, idx) => idx !== index);
    updateLocalDraft({ lineItems: updated });
  };

  const handleAddLineItem = () => {
    const prod = products.find((p) => p.sku === skuToAdd) ?? products[0];
    if (!prod) return;
    const firstAttr = prod.attributes[0];
    const updated: QuoteLineItem[] = [
      ...lineItems,
      {
        sku: prod.sku,
        name: prod.name,
        specLabel: `${prod.sku} · ${prod.sizes[0] ?? 'Standard'}`,
        finish: firstAttr?.attributeValue ?? prod.defaultFinish,
        qty: 10,
        unitRate: prod.unitRateInr + (firstAttr?.priceDeltaInr ?? 0),
        image: firstAttr?.variantImage ?? prod.image,
      },
    ];
    updateLocalDraft({ lineItems: updated });
  };

  const handleNotesChange = (nextNotes: string) => {
    updateLocalDraft({ notes: nextNotes });
  };

  const handleSaveDraft = async () => {
    setError(null);
    setSaving(true);
    try {
      await updateQuoteDetails(activeQuote.id, {
        notes,
        lineItems,
        currency,
        exchangeRate,
        taxRate,
      });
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
        currency,
        exchangeRate,
        taxRate,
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
      : activeQuote.status === 'Dispatched'
      ? 'COMPLETED'
      : activeQuote.status.toUpperCase();

  const statusBadgeClasses =
    activeQuote.status === 'Pending'
      ? 'bg-light-error-container text-light-on-error-container'
      : 'bg-light-secondary-container text-light-on-secondary-container';

  const activeCurrencyCfg = CURRENCY_OPTIONS[currency];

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
            {activeQuote.gstin ? `GSTIN: ${activeQuote.gstin}` : 'Export / Wholesale Invoice'}
          </p>
        </div>

        <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            QUOTATION CURRENCY
          </span>
          <p className="font-headline text-title-lg text-light-primary">
            {activeCurrencyCfg.code} ({activeCurrencyCfg.symbol.trim()})
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {currency === 'INR'
              ? `Domestic INR · ${taxRate}% GST`
              : `1 ${currency} = ₹${exchangeRate} · ${taxRate}% Tax`}
          </p>
        </div>
      </section>

      {/* Line Items Pricing Table */}
      <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden flex flex-col">
        <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Itemized Quote Pricing
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Switch between INR, USD, EUR, GBP, or AED — exchange conversion and tax recalculate live.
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

        {/* Multi-Currency & Export Tax Control Bar */}
        <div className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-b border-light-outline-variant flex flex-wrap items-end gap-gutter-md">
          <label className="flex flex-col gap-1 min-w-[220px]">
            <span className="font-mono text-mono-sm text-light-on-surface-variant inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
              <span>QUOTE CURRENCY</span>
            </span>
            <select
              aria-label="Select quote currency"
              value={currency}
              onChange={(e) =>
                handleCurrencyChange(e.target.value as QuoteCurrencyCode)
              }
              className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 font-label text-label-sm text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              {CURRENCY_CODES.map((code) => (
                <option key={code} value={code}>
                  {CURRENCY_OPTIONS[code].label}
                </option>
              ))}
            </select>
          </label>

          {currency !== 'INR' && (
            <label className="flex flex-col gap-1">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                EXCHANGE RATE (1 {currency} = INR)
              </span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  ₹
                </span>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  aria-label={`INR per 1 ${currency}`}
                  value={exchangeRate}
                  onChange={(e) => handleExchangeRateChange(e.target.value)}
                  className="w-28 rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-2.5 py-1.5 font-mono text-mono-sm tabular-nums text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </div>
            </label>
          )}

          <label className="flex flex-col gap-1 min-w-[210px]">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              TAX / EXPORT DUTY MODE
            </span>
            <select
              aria-label="Select tax rate"
              value={String(taxRate)}
              onChange={(e) => handleTaxRateChange(e.target.value)}
              className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 font-label text-label-sm text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="0">0% Export (Zero-Rated LUT)</option>
              <option value="5">5% Reduced Tax</option>
              <option value="12">12% GST</option>
              <option value="18">18% Domestic GST (India)</option>
            </select>
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant font-mono text-mono-sm text-light-on-surface-variant">
                <th className="py-3 px-gutter-lg font-medium">Hardware Model</th>
                <th className="py-3 px-gutter-md font-medium">Variant / Finish</th>
                <th className="py-3 px-gutter-md font-medium">Qty</th>
                <th className="py-3 px-gutter-md font-medium">
                  Unit Rate {currency === 'INR' ? '(INR)' : `(INR Base → ${currency})`}
                </th>
                <th className="py-3 px-gutter-lg font-medium text-right">
                  Line Total ({currency})
                </th>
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
                  const lineTotalInr = item.qty * item.unitRate;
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
                        <div className="flex flex-col gap-0.5">
                          <input
                            type="number"
                            min={1}
                            aria-label={`Base INR unit rate for ${item.name}`}
                            value={item.unitRate}
                            onChange={(e) =>
                              handleRateChange(idx, parseInt(e.target.value, 10))
                            }
                            className="w-24 rounded-md border border-light-outline-variant px-2.5 py-1.5 font-mono text-mono-sm tabular-nums bg-light-surface-container-lowest focus:outline-none focus:border-light-primary"
                          />
                          {currency !== 'INR' && (
                            <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                              ≈ {formatCurrencyAmount(item.unitRate, currency, exchangeRate)} / unit
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-gutter-lg text-right font-mono text-title-md text-light-on-surface tabular-nums whitespace-nowrap">
                        <div className="inline-flex items-center gap-gutter-sm">
                          <span>
                            {formatCurrencyAmount(lineTotalInr, currency, exchangeRate)}
                          </span>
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

        {/* Totals & Quotation Notes */}
        <div className="p-gutter-lg bg-light-surface-container-low border-t border-light-outline-variant grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-7 flex flex-col gap-gutter-xs">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface">
                Quotation &amp; Specification Notes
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
                Official {currency} quote saved and sent to {activeQuote.customerName} ({activeQuote.contactInfo}).
              </p>
            )}
            {quoteSavedBanner && !quoteSentBanner && (
              <p className="font-label text-label-sm text-light-secondary mt-2" role="status">
                Draft changes ({currency}) saved for Quote #{activeQuote.id}.
              </p>
            )}
          </div>

          <div className="lg:col-span-5 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex justify-between text-body-md text-light-on-surface-variant">
              <span>Subtotal ({currency})</span>
              <span className="font-mono tabular-nums text-light-on-surface">
                {formatCurrencyAmount(subtotalInr, currency, exchangeRate)}
              </span>
            </div>
            <div className="flex justify-between text-body-md text-light-on-surface-variant">
              <span>
                {taxRate === 0
                  ? 'Export Tax (0% Zero-Rated)'
                  : `GST / Tax (${taxRate}%)`}
              </span>
              <span className="font-mono tabular-nums text-light-on-surface">
                {formatCurrencyAmount(taxAmountInr, currency, exchangeRate)}
              </span>
            </div>
            <div className="pt-gutter-sm border-t border-light-outline-variant flex justify-between items-baseline">
              <span className="font-headline text-title-lg text-light-on-surface">
                Grand Total ({currency})
              </span>
              <span className="font-headline text-headline-md text-light-primary tabular-nums">
                {formatCurrencyAmount(grandTotalInr, currency, exchangeRate)}
              </span>
            </div>
            {currency !== 'INR' && (
              <div className="flex justify-between text-mono-sm font-mono text-light-on-surface-variant pt-1">
                <span>Base INR Equivalent</span>
                <span className="tabular-nums">{formatINR(grandTotalInr)}</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </AdminShell>
  );
}
